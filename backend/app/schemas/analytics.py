from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, Field, field_validator

AnalyticsEventType = Literal["page_view", "engagement", "click"]
DeviceType = Literal["desktop", "mobile", "tablet"]


class AnalyticsEventIn(BaseModel):
    session_id: str = Field(..., min_length=8, max_length=80)
    event_type: AnalyticsEventType
    path: str = Field(..., min_length=1, max_length=300)
    page_title: str | None = Field(None, max_length=200)
    article_id: UUID | None = None
    referrer: str | None = Field(None, max_length=500)
    ref_tag: str | None = Field(None, max_length=80)
    utm_campaign: str | None = Field(None, max_length=80)
    device_type: DeviceType | None = None
    duration_seconds: int | None = Field(None, ge=0, le=7200)
    scroll_pct: int | None = Field(None, ge=0, le=100)
    target_label: str | None = Field(None, max_length=120)

    @field_validator("path")
    @classmethod
    def clean_path(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned.startswith("/"):
            cleaned = "/" + cleaned
        # Drop query strings so analytics stays normalized
        return cleaned.split("?", 1)[0][:300]

    @field_validator("page_title", "ref_tag", "utm_campaign", "target_label", "referrer")
    @classmethod
    def clean_optional(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        return cleaned or None


class TopPageOut(BaseModel):
    path: str
    page_title: str | None = None
    views: int
    unique_sessions: int
    avg_duration_seconds: int
    avg_scroll_pct: int


class TopSourceOut(BaseModel):
    source: str
    sessions: int
    views: int
    clicks: int


class TopClickOut(BaseModel):
    label: str
    count: int


class DailyPointOut(BaseModel):
    date: str
    views: int
    sessions: int


class SessionJourneyOut(BaseModel):
    session_id: str
    started_at: datetime
    ref_tag: str | None = None
    referrer_host: str | None = None
    country: str | None = None
    device_type: str | None = None
    total_seconds: int
    pages: list[str]
    clicks: list[str]


class AnalyticsSummaryOut(BaseModel):
    days: int
    total_views: int
    unique_sessions: int
    avg_duration_seconds: int
    avg_scroll_pct: int
    total_clicks: int
    top_pages: list[TopPageOut]
    top_sources: list[TopSourceOut]
    top_clicks: list[TopClickOut]
    daily_views: list[DailyPointOut]
    recent_sessions: list[SessionJourneyOut]
