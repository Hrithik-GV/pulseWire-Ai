from crewai import Agent, Task, Crew, Process
from services.llm_service import run_with_gemini_fallback
from models.workflow_models import NewsroomOutput


def _execute_newsroom_with_llm(article: dict, llm) -> dict:

    # 1. Planner Agent
    planner = Agent(
        role="Newsroom Managing Editor",
        goal="Analyze incoming news triggers and define clear editorial angles and verification priorities.",
        backstory="You manage an autonomous digital newsroom, turning raw triggers into structured assignments.",
        llm=llm,
        verbose=True,
        allow_delegation=False,
    )

    # 2. Research Agent
    researcher = Agent(
        role="Senior News Research Analyst",
        goal="Extract core facts, entities, timeline details, and exact source URLs.",
        backstory="You synthesize raw news reports into factual briefs without inventing details or altering links.",
        llm=llm,
        verbose=True,
        allow_delegation=False,
    )

    # 3. Fact-Checking Agent
    fact_checker = Agent(
        role="Editorial Fact-Checker",
        goal="Audit claims for consistency, identify unverified statements, and flag missing evidence.",
        backstory="You never assume an LLM claim is truth; you separate confirmed facts from unverified claims.",
        llm=llm,
        verbose=True,
        allow_delegation=False,
    )

    # 4. Writer Agent
    writer = Agent(
        role="Senior News Journalist",
        goal="Write a balanced, well-structured news article grounded strictly in verified research.",
        backstory="You write clear, objective journalism and explicitly note when details remain unconfirmed.",
        llm=llm,
        verbose=True,
        allow_delegation=False,
    )

    # 5. Social Media Agent
    social_editor = Agent(
        role="Social Media Distribution Editor",
        goal="Package the verified article and social posts into the final structured newsroom output.",
        backstory="You adapt journalism into concise, engaging posts tailored for Telegram and Discord.",
        llm=llm,
        verbose=True,
        allow_delegation=False,
    )

    # --- Define Sequential Tasks ---
    plan_task = Task(
        description=(
            f"Create an editorial brief for this news trigger:\n"
            f"Title: {article.get('title')}\nSource: {article.get('source')}\n"
            f"URL: {article.get('link')}\nSummary: {article.get('summary')}"
        ),
        expected_output="A short editorial plan listing the main angle and 3 key questions to answer.",
        agent=planner,
    )

    research_task = Task(
        description=(
            f"Compile a factual research brief based on the editorial plan. "
            f"Preserve the exact source URL: {article.get('link')} and date: {article.get('published')}."
        ),
        expected_output="Structured bullet points of core facts, entities, and exact source attribution.",
        agent=researcher,
        context=[plan_task],
    )

    fact_check_task = Task(
        description=(
            "Review the research brief. Separate single-source claims from established facts, "
            "and list any missing evidence or uncertainties."
        ),
        expected_output="A verification assessment categorizing confirmed facts vs. unverified claims.",
        agent=fact_checker,
        context=[research_task],
    )

    write_task = Task(
        description=(
            "Write a complete, structured news article using only the verified research and fact-check notes. "
            "Include a headline, summary, and full Markdown article body."
        ),
        expected_output="A publication-ready news article with headline, summary, and Markdown body.",
        agent=writer,
        context=[research_task, fact_check_task],
    )

    package_task = Task(
        description=(
            "Create platform-specific posts for Telegram and Discord based on the article, "
            "and assemble all final fields (headline, summary, article_body, verification_status, "
            "verification_notes, source_urls, telegram_post, discord_post)."
        ),
        expected_output="Complete structured newsroom output matching the NewsroomOutput schema.",
        agent=social_editor,
        context=[fact_check_task, write_task],
        output_pydantic=NewsroomOutput,
    )

    crew = Crew(
        agents=[planner, researcher, fact_checker, writer, social_editor],
        tasks=[plan_task, research_task, fact_check_task, write_task, package_task],
        process=Process.sequential,
        verbose=True,
    )

    result = crew.kickoff()
    return result.pydantic.model_dump()


def run_newsroom_workflow(article: dict) -> dict:
    return run_with_gemini_fallback(
        lambda llm: _execute_newsroom_with_llm(article, llm)
    )