from datetime import datetime, timezone
import feedparser
from pymongo.errors import DuplicateKeyError
from database.connection import raw_news_collection

# Default RSS feeds to test with
DEFAULT_FEEDS = [
    {"name": "BBC World", "url": "http://feeds.bbci.co.uk/news/world/rss.xml"},
    {"name": "TechCrunch", "url": "https://techcrunch.com/feed/"},
]


def fetch_and_store_news(feeds: list[dict] = DEFAULT_FEEDS) -> dict:
    inserted_count = 0
    duplicate_count = 0

    for feed_info in feeds:
        parsed_feed = feedparser.parse(feed_info["url"])

        for entry in parsed_feed.entries[:10]:  # Limit to 10 latest per feed for testing
            article_doc = {
                "title": entry.get("title", "No Title"),
                "summary": entry.get("summary", ""),
                "link": entry.get("link", ""),
                "published": entry.get("published", ""),
                "source": feed_info["name"],
                "status": "collected",  # Tracks pipeline stage (collected -> processed)
                "collected_at": datetime.now(timezone.utc).isoformat(),
            }

            if not article_doc["link"]:
                continue

            try:
                raw_news_collection.insert_one(article_doc)
                inserted_count += 1
            except DuplicateKeyError:
                duplicate_count += 1

    return {
        "inserted": inserted_count,
        "duplicates_skipped": duplicate_count,
    }