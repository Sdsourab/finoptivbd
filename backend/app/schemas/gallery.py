from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, Field, field_validator

from app.core.validators import validate_safe_url


class GalleryItemOut(BaseModel):
    id: UUID
    image_url: str
    caption: str | None = None
    related_article_slug: str | None = None
    sort_order: int = 0
    created_at: datetime


class GalleryItemCreate(BaseModel):
    image_url: str = Field(..., min_length=1, max_length=2000)
    caption: str | None = Field(None, max_length=500)
    related_article_slug: str | None = Field(None, max_length=200)
    sort_order: int = Field(0, ge=0, le=10000)

    @field_validator("image_url")
    @classmethod
    def check_image_url(cls, value: str):
        validated = validate_safe_url(value, allow_relative=True)
        if not validated:
            raise ValueError("image_url is required")
        return validated


class GalleryItemUpdate(BaseModel):
    image_url: str | None = Field(None, min_length=1, max_length=2000)
    caption: str | None = Field(None, max_length=500)
    related_article_slug: str | None = Field(None, max_length=200)
    sort_order: int | None = Field(None, ge=0, le=10000)

    @field_validator("image_url")
    @classmethod
    def check_optional_image_url(cls, value: str | None):
        if value is None:
            return None
        validated = validate_safe_url(value, allow_relative=True)
        if not validated:
            raise ValueError("image_url cannot be blank")
        return validated