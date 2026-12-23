from datetime import datetime
import re
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, Field, field_validator

from app.core.validators import validate_non_blank

ReactionType = Literal["star", "like", "love", "insightful", "rocket"]
ModerationStatus = Literal["approved", "pending", "hidden"]

_URL_RE = re.compile(r"https?://", re.IGNORECASE)


def _check_max_links(value: str, max_links: int = 2) -> str:
    if len(_URL_RE.findall(value)) > max_links:
        raise ValueError(f"Please keep links to {max_links} or fewer.")
    return value


class ReactionToggleRequest(BaseModel):
    article_id: UUID | None = None
    reaction: ReactionType
    visitor_id: str = Field(..., min_length=8, max_length=128)


class ReactionToggleResponse(BaseModel):
    active: bool
    reaction: ReactionType
    counts: dict[str, int]
    viewer_reactions: list[str]


class EngagementSummaryOut(BaseModel):
    counts: dict[str, int]
    viewer_reactions: list[str]
    comment_count: int
    review_count: int
    avg_rating: float | None = None


class CommentCreate(BaseModel):
    article_id: UUID | None = None
    parent_id: UUID | None = None
    author_name: str = Field(..., min_length=1, max_length=80)
    author_role: str | None = Field(None, max_length=80)
    body: str = Field(..., min_length=2, max_length=1500)
    website: str = Field("", max_length=200)  # honeypot

    @field_validator("author_name", "body")
    @classmethod
    def check_required_text(cls, value: str, info):
        cleaned = validate_non_blank(value, info.field_name)
        if info.field_name == "body":
            return _check_max_links(cleaned)
        return cleaned

    @field_validator("author_role")
    @classmethod
    def clean_role(cls, value: str | None):
        if value is None:
            return None
        cleaned = value.strip()
        return cleaned or None


class CommentOut(BaseModel):
    id: UUID
    article_id: UUID | None = None
    parent_id: UUID | None = None
    author_name: str
    author_role: str | None = None
    body: str
    status: ModerationStatus = "approved"
    created_at: datetime


class ReviewCreate(BaseModel):
    article_id: UUID | None = None
    reviewer_name: str = Field(..., min_length=1, max_length=80)
    reviewer_role: str | None = Field(None, max_length=100)
    rating: int = Field(..., ge=1, le=5)
    body: str = Field(..., min_length=5, max_length=1200)
    website: str = Field("", max_length=200)  # honeypot

    @field_validator("reviewer_name", "body")
    @classmethod
    def check_required_text(cls, value: str, info):
        cleaned = validate_non_blank(value, info.field_name)
        if info.field_name == "body":
            return _check_max_links(cleaned)
        return cleaned

    @field_validator("reviewer_role")
    @classmethod
    def clean_role(cls, value: str | None):
        if value is None:
            return None
        cleaned = value.strip()
        return cleaned or None


class ReviewOut(BaseModel):
    id: UUID
    article_id: UUID | None = None
    reviewer_name: str
    reviewer_role: str | None = None
    rating: int
    body: str
    status: ModerationStatus = "approved"
    created_at: datetime


class ReviewsListOut(BaseModel):
    items: list[ReviewOut]
    count: int
    avg_rating: float | None = None


class ModerationUpdate(BaseModel):
    status: ModerationStatus


class GitHubStarsOut(BaseModel):
    repo: str
    stars: int | None = None
    url: str
