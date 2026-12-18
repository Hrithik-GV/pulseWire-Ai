from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException
from database.connection import raw_news_collection, research_collection
from services.news_collector import fetch_and_store_news
from services.llm_service import is_transient_gemini_error
from agents.research import run_research_agent

router = APIRouter(prefix="/api/news", tags=["News"])

@router.post("/fetch")
def trigger_news_fetch():
    """Fetches latest RSS news and stores unique articles in MongoDB."""
    result = fetch_and_store_news()
    return {
        "message": "News collection completed",
        "details": result,
    }


@router.get("/")
def get_all_news(limit: int = 20):
    """Returns stored news articles sorted by most recently collected."""
    articles = list(
        raw_news_collection.find({}, {"_id": 0})
        .sort("collected_at", -1)
        .limit(limit)
    )
    return {"count": len(articles), "articles": articles}


@router.post("/research")
def research_latest_article():
    """Picks one 'collected' article from MongoDB, runs the Research Agent, and saves the report."""
    article = raw_news_collection.find_one({"status": "collected"})
    if not article:
        raise HTTPException(status_code=404, detail="No unprocessed articles found. Run /fetch first.")

    try:
        report_text = run_research_agent(article)
    except Exception as exc:
        if is_transient_gemini_error(exc):
            raise HTTPException(
                status_code=503,
                detail="Gemini models are temporarily experiencing high demand. Please retry shortly.",
            ) from exc
        raise

    report_doc = {
        "article_title": article["title"],
        "source_url": article["link"],
        "source_name": article["source"],
        "research_brief": report_text,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }

    research_collection.insert_one(report_doc)
    raw_news_collection.update_one({"_id": article["_id"]}, {"$set": {"status": "researched"}})

    return {
        "message": "Research completed",
        "article_title": article["title"],
        "research_brief": report_text,
    }