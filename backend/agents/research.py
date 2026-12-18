from crewai import Agent, Task, Crew
from services.llm_service import run_with_gemini_fallback


def _execute_research_with_llm(article: dict, llm) -> str:
    researcher = Agent(
        role="Senior News Research Analyst",
        goal="Analyze raw news items and produce a clear, source-backed research brief.",
        backstory=(
            "You are a meticulous investigative journalist. You extract core facts, "
            "key entities, timeline details, and open questions from news reports "
            "without inventing facts or altering source URLs."
        ),
        llm=llm,
        verbose=True,
        allow_delegation=False,
    )

    research_task = Task(
        description=(
            f"Analyze the following collected news item and create a structured research brief:\n"
            f"- Headline: {article.get('title')}\n"
            f"- Source: {article.get('source')}\n"
            f"- Published Date: {article.get('published')}\n"
            f"- Source URL: {article.get('link')}\n"
            f"- Summary: {article.get('summary')}\n\n"
            "Identify: (1) Core Event Summary, (2) Key Entities Involved, "
            "(3) Claims Requiring Further Verification, and (4) Exact Source Attribution."
        ),
        expected_output=(
            "A well-structured Markdown research report containing Core Facts, "
            "Key Entities, Verification Checklist, and the exact Source URL."
        ),
        agent=researcher,
    )

    crew = Crew(
        agents=[researcher],
        tasks=[research_task],
        verbose=True,
    )

    result = crew.kickoff()
    return str(result)


def run_research_agent(article: dict) -> str:
    return run_with_gemini_fallback(
        lambda llm: _execute_research_with_llm(article, llm)
    )
