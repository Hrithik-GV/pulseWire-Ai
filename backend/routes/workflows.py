import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, BackgroundTasks, HTTPException
from database.connection import raw_news_collection, workflows_collection, articles_collection
from workflows.news_workflow import run_newsroom_workflow

router = APIRouter(prefix="/api/workflows", tags=["Workflows"])


def execute_pipeline_background(workflow_id: str, article: dict):
    try:
        workflows_collection.update_one(
            {"workflow_id": workflow_id},
            {"$set": {"status": "running", "updated_at": datetime.now(timezone.utc).isoformat()}},
        )

        output_data = run_newsroom_workflow(article)

        article_doc = {
            "workflow_id": workflow_id,
            "raw_news_link": article["link"],
            "approval_status": "pending_review",  # Human-in-the-loop safeguard
            "published": False,
            "created_at": datetime.now(timezone.utc).isoformat(),
            **output_data,
        }
        articles_collection.insert_one(article_doc)

        raw_news_collection.update_one({"_id": article["_id"]}, {"$set": {"status": "processed"}})
        workflows_collection.update_one(
            {"workflow_id": workflow_id},
            {"$set": {"status": "completed", "updated_at": datetime.now(timezone.utc).isoformat()}},
        )

    except Exception as e:
        workflows_collection.update_one(
            {"workflow_id": workflow_id},
            {
                "$set": {
                    "status": "failed",
                    "error": str(e),
                    "updated_at": datetime.now(timezone.utc).isoformat(),
                }
            },
        )


@router.post("/run")
def start_newsroom_workflow(background_tasks: BackgroundTasks):
    """Triggers the 5-agent newsroom pipeline on the next unprocessed article."""
    article = raw_news_collection.find_one({"status": "collected"})
    if not article:
        raise HTTPException(status_code=404, detail="No unprocessed articles available. Run /api/news/fetch first.")

    workflow_id = str(uuid.uuid4())
    workflows_collection.insert_one({
        "workflow_id": workflow_id,
        "article_title": article["title"],
        "status": "queued",
        "created_at": datetime.now(timezone.utc).isoformat(),
    })

    background_tasks.add_task(execute_pipeline_background, workflow_id, article)
    return {"message": "Workflow started", "workflow_id": workflow_id, "article_title": article["title"]}


@router.get("/")
def list_workflows():
    """Returns workflow statuses for the dashboard."""
    items = list(workflows_collection.find({}, {"_id": 0}).sort("created_at", -1).limit(20))
    return {"workflows": items}


@router.get("/articles")
def list_generated_articles():
    """Returns all generated articles and social media drafts."""
    items = list(articles_collection.find({}, {"_id": 0}).sort("created_at", -1).limit(20))
    return {"articles": items}