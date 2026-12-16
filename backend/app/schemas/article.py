from datetime import datetime
from typing import Literal
from urllib.parse import urlparse
from uuid import UUID

from pydantic import BaseModel, HttpUrl, field_validator, model_validator

from app.core.config import settings


class ArticleStatOut(BaseModel):
    id: UUID
    label: str
    value: str
    sort_order: int = 0


class ArticleBase(BaseModel):
    content_type: Literal["case_study", "blog_post"] = "case_study"
    title: str
    slug: str
    excerpt: str
    cover_image_url: HttpUrl | None = None
    category_id: UUID | None = None
    methodology_id: UUID | None = None

    @field_validator("cover_image_url")
    @classmethod
    def validate_cover_image_url(cls, value: HttpUrl | None) -> HttpUrl | None:
        if value is None:
            return None

        parsed = urlparse(str(value))
        if parsed.scheme != "https" or not parsed.hostname:
            raise ValueError("cover_image_url must be an HTTPS URL")

        allowed_hosts = settings.image_allowed_hosts
        hostname = parsed.hostname.lower()

        if not allowed_hosts:
            raise ValueError(
                "Image host allow-list is not configured. Set SUPABASE_URL or IMAGE_ALLOWED_HOSTS."
            )

        if hostname not in allowed_hosts:
            raise ValueError("cover_image_url host is not allowed")

        supabase_host = urlparse(settings.supabase_url).hostname if settings.supabase_url else None
        if supabase_host and hostname == supabase_host.lower():
            expected_prefix = "/storage/v1/object/public/article-images/"
            if not parsed.path.startswith(expected_prefix):
                raise ValueError(
                    "Supabase cover images must come from the public article-images bucket"
                )

        return value

    # case-study fields (case_study only; leave null for blog_post)
    problem: str | None = None
    data_description: str | None = None
    method: str | None = None
    result: str | None = None
    business_implication: str | None = None
    colab_url: HttpUrl | None = None
    dataset_available: bool = False
    notebook_available: bool = False
    deterministic: bool = False

    # blog fields (blog_post only; leave null for case_study)
    body_markdown: str | None = None
    reading_time_minutes: int | None = None

    # set when this article is a pointer to content hosted elsewhere
    # (Medium, LinkedIn, a Colab notebook, GitHub, ...) rather than written
    # in full on this site
    external_url: HttpUrl | None = None

    status: Literal["draft", "published"] = "draft"

    @model_validator(mode="after")
    def check_required_fields_for_type(self):
        if self.external_url:
            return self
        if self.content_type == "case_study" and self.status == "published":
            if not self.business_implication:
                raise ValueError("business_implication is required to publish a case study")
        if self.content_type == "blog_post" and self.status == "published":
            if not self.body_markdown:
                raise ValueError("body_markdown is required to publish a blog post")
        return self


class ArticleCreate(ArticleBase):
    pass


class ArticleUpdate(BaseModel):
    """Every field optional — PUT applies a partial update."""

    content_type: Literal["case_study", "blog_post"] | None = None
    title: str | None = None
    slug: str | None = None
    excerpt: str | None = None
    cover_image_url: HttpUrl | None = None
    category_id: UUID | None = None
    methodology_id: UUID | None = None
    problem: str | None = None
    data_description: str | None = None
    method: str | None = None
    result: str | None = None
    business_implication: str | None = None
    colab_url: HttpUrl | None = None
    dataset_available: bool | None = None
    notebook_available: bool | None = None
    deterministic: bool | None = None
    body_markdown: str | None = None
    reading_time_minutes: int | None = None
    external_url: HttpUrl | None = None
    status: Literal["draft", "published"] | None = None


class ArticleOut(ArticleBase):
    id: UUID
    published_at: datetime | None = None
    created_at: datetime
    updated_at: datetime
    stats: list[ArticleStatOut] = []
