from fastapi import APIRouter
from database.connection import raw_news_collection
from services.news_collector import fetch_and_store_news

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