from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, Field, HttpUrl, field_validator, model_validator

from app.core.validators import validate_non_blank, validate_safe_url, validate_slug


class ArticleStatOut(BaseModel):
    id: UUID
    label: str
    value: str
    sort_order: int = 0


class ArticleStatInput(BaseModel):
    label: str = Field(..., min_length=1, max_length=80)
    value: str = Field(..., min_length=1, max_length=40)
    sort_order: int = Field(0, ge=0, le=1000)

    @field_validator("label", "value")
    @classmethod
    def check_not_blank(cls, value: str, info):
        return validate_non_blank(value, info.field_name)


class ArticleStatsReplace(BaseModel):
    stats: list[ArticleStatInput] = Field(default_factory=list, max_length=12)


class ArticleBase(BaseModel):
    content_type: Literal["case_study", "blog_post"] = "case_study"
    title: str
    slug: str
    excerpt: str
    cover_image_url: str | None = None
    category_id: UUID | None = None
    methodology_id: UUID | None = None

    # case-study fields
    problem: str | None = None
    data_description: str | None = None
    method: str | None = None
    result: str | None = None
    business_implication: str | None = None
    colab_url: str | None = None
    dataset_available: bool = False
    notebook_available: bool = False
    deterministic: bool = False

    # blog fields
    body_markdown: str | None = None
    reading_time_minutes: int | None = None

    # external pointer & optional GitHub repo for live star counts
    external_url: str | None = None
    github_url: str | None = None

    status: Literal["draft", "published"] = "draft"


class ArticleCreate(ArticleBase):
    title: str = Field(..., min_length=1, max_length=240)
    slug: str = Field(..., min_length=1, max_length=200)
    excerpt: str = Field(..., min_length=1, max_length=1000)
    reading_time_minutes: int | None = Field(None, ge=1, le=600)
    colab_url: HttpUrl | None = None
    external_url: HttpUrl | None = None
    github_url: str | None = Field(None, max_length=300)

    @field_validator("github_url")
    @classmethod
    def check_github_url(cls, value: str | None):
        if value is None or not value.strip():
            return None
        cleaned = value.strip()
        if not cleaned.lower().startswith("https://github.com/"):
            raise ValueError("github_url must start with https://github.com/")
        return cleaned

    @field_validator("title", "excerpt")
    @classmethod
    def check_non_blank_text(cls, value: str, info):
        return validate_non_blank(value, info.field_name)

    @field_validator("slug")
    @classmethod
    def check_slug(cls, value: str):
        return validate_slug(value)

    @field_validator("cover_image_url")
    @classmethod
    def check_cover_image(cls, value: str | None):
        return validate_safe_url(value, allow_relative=True)

    @model_validator(mode="after")
    def check_required_fields_for_type(self):
        if self.external_url:
            return self
        if self.content_type == "case_study" and self.status == "published":
            if not (self.business_implication and self.business_implication.strip()):
                raise ValueError("business_implication is required to publish a case study")
        if self.content_type == "blog_post" and self.status == "published":
            if not (self.body_markdown and self.body_markdown.strip()):
                raise ValueError("body_markdown is required to publish a blog post")
        return self


class ArticleUpdate(BaseModel):
    """Partial update model; publish requirements are validated against merged state."""

    content_type: Literal["case_study", "blog_post"] | None = None
    title: str | None = Field(None, min_length=1, max_length=240)
    slug: str | None = Field(None, min_length=1, max_length=200)
    excerpt: str | None = Field(None, min_length=1, max_length=1000)
    cover_image_url: str | None = None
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
    reading_time_minutes: int | None = Field(None, ge=1, le=600)
    external_url: HttpUrl | None = None
    github_url: str | None = Field(None, max_length=300)
    status: Literal["draft", "published"] | None = None

    @field_validator("github_url")
    @classmethod
    def check_optional_github_url(cls, value: str | None):
        if value is None or not value.strip():
            return None
        cleaned = value.strip()
        if not cleaned.lower().startswith("https://github.com/"):
            raise ValueError("github_url must start with https://github.com/")
        return cleaned

    @field_validator("title", "excerpt")
    @classmethod
    def check_optional_non_blank(cls, value: str | None, info):
        if value is None:
            return None
        return validate_non_blank(value, info.field_name)

    @field_validator("slug")
    @classmethod
    def check_optional_slug(cls, value: str | None):
        if value is None:
            return None
        return validate_slug(value)

    @field_validator("cover_image_url")
    @classmethod
    def check_optional_cover_image(cls, value: str | None):
        return validate_safe_url(value, allow_relative=True)


class ArticleOut(ArticleBase):
    """Output model omits write-only validators so legacy rows stay readable."""

    id: UUID
    published_at: datetime | None = None
    created_at: datetime
    updated_at: datetime
    stats: list[ArticleStatOut] = []