import os
import httpx
from dotenv import load_dotenv

load_dotenv()

TELEGRAM_BOT_TOKEN = os.getenv("TELEGRAM_BOT_TOKEN")
TELEGRAM_CHAT_ID = os.getenv("TELEGRAM_CHAT_ID")
DISCORD_WEBHOOK_URL = os.getenv("DISCORD_WEBHOOK_URL")


def publish_to_telegram(message_text: str) -> dict:
    if not TELEGRAM_BOT_TOKEN or not TELEGRAM_CHAT_ID:
        return {"status": "skipped", "reason": "Telegram credentials not configured"}

    url = f"https://api.telegram.org/bot{TELEGRAM_BOT_TOKEN}/sendMessage"
    payload = {
        "chat_id": TELEGRAM_CHAT_ID,
        "text": message_text[:4096],  # Telegram 4096-character limit
    }

    response = httpx.post(url, json=payload, timeout=10.0)
    if response.status_code == 200:
        return {"status": "published", "message_id": response.json().get("result", {}).get("message_id")}
    return {"status": "failed", "error": response.text}


def publish_to_discord(message_text: str, headline: str = "", source_url: str = "") -> dict:
    if not DISCORD_WEBHOOK_URL:
        return {"status": "skipped", "reason": "Discord webhook URL not configured"}

    payload = {
        "username": "PulseWire AI Newsroom",
        "content": message_text[:2000],  # Discord 2000-character limit
    }
    if headline and source_url:
        payload["embeds"] = [{"title": headline, "url": source_url}]

    response = httpx.post(DISCORD_WEBHOOK_URL, json=payload, timeout=10.0)
    if response.status_code in (200, 204):
        return {"status": "published"}
    return {"status": "failed", "error": response.text}