from pydantic import BaseModel, Field
from typing import List


class NewsroomOutput(BaseModel):
    headline: str = Field(..., description="Compelling, accurate news headline")
    summary: str = Field(..., description="2-3 sentence executive summary of the story")
    article_body: str = Field(..., description="Full structured news article in Markdown")
    verification_status: str = Field(
        ..., description="Verified, Partially Verified, or Needs Further Verification"
    )
    verification_notes: List[str] = Field(
        ..., description="Key fact-check findings, agreements, or uncertainties"
    )
    source_urls: List[str] = Field(
        ..., description="Exact source URLs preserved verbatim from the input"
    )
    telegram_post: str = Field(..., description="Formatted concise update for Telegram")
    discord_post: str = Field(..., description="Formatted rich update for Discord")