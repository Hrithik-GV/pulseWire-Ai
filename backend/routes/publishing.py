from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException
from database.connection import articles_collection, publish_logs_collection
from services.publishing import publish_to_telegram, publish_to_discord

router = APIRouter(prefix="/api/publish", tags=["Publishing"])


@router.post("/{workflow_id}")
def approve_and_publish(workflow_id: str):
    """Approves a generated article and publishes it to Telegram and Discord."""
    article = articles_collection.find_one({"workflow_id": workflow_id})
    if not article:
        raise HTTPException(status_code=404, detail="Article not found for this workflow_id")

    if article.get("published"):
        raise HTTPException(status_code=400, detail="Article has already been published")

    source_url = article["source_urls"][0] if article.get("source_urls") else ""

    tg_result = publish_to_telegram(article["telegram_post"])
    discord_result = publish_to_discord(
        article["discord_post"],
        headline=article["headline"],
        source_url=source_url,
    )

    log_entry = {
        "workflow_id": workflow_id,
        "headline": article["headline"],
        "telegram": tg_result,
        "discord": discord_result,
        "published_at": datetime.now(timezone.utc).isoformat(),
    }
    publish_logs_collection.insert_one(log_entry)

    articles_collection.update_one(
        {"workflow_id": workflow_id},
        {
            "$set": {
                "approval_status": "approved",
                "published": True,
                "published_at": log_entry["published_at"],
            }
        },
    )

    return {
        "message": "Publishing workflow executed",
        "results": {"telegram": tg_result, "discord": discord_result},
    }


@router.get("/logs")
def get_publish_logs():
    """Returns publishing history for the dashboard."""
    logs = list(publish_logs_collection.find({}, {"_id": 0}).sort("published_at", -1).limit(20))
    return {"logs": logs}