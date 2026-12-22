import math
from uuid import UUID

from pydantic import BaseModel, Field, field_validator

from app.core.validators import validate_non_blank


class ServiceOut(BaseModel):
    id: UUID
    name: str
    description: str
    starting_price_usd: float | None = None
    related_case_study_slug: str | None = None
    active: bool
    sort_order: int = 0


class ServiceCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=200)
    description: str = Field(..., min_length=1, max_length=2000)
    starting_price_usd: float | None = Field(None, ge=0)
    related_case_study_slug: str | None = Field(None, max_length=200)
    active: bool = True
    sort_order: int = Field(0, ge=0, le=10000)

    @field_validator("name", "description")
    @classmethod
    def check_not_blank(cls, value: str, info):
        return validate_non_blank(value, info.field_name)

    @field_validator("starting_price_usd")
    @classmethod
    def check_finite_price(cls, value: float | None):
        if value is not None and not math.isfinite(value):
            raise ValueError("starting_price_usd must be a finite number")
        return value


class ServiceUpdate(BaseModel):
    name: str | None = Field(None, min_length=1, max_length=200)
    description: str | None = Field(None, min_length=1, max_length=2000)
    starting_price_usd: float | None = Field(None, ge=0)
    related_case_study_slug: str | None = Field(None, max_length=200)
    active: bool | None = None
    sort_order: int | None = Field(None, ge=0, le=10000)

    @field_validator("name", "description")
    @classmethod
    def check_optional_not_blank(cls, value: str | None, info):
        if value is None:
            return None
        return validate_non_blank(value, info.field_name)

    @field_validator("starting_price_usd")
    @classmethod
    def check_optional_finite_price(cls, value: float | None):
        if value is not None and not math.isfinite(value):
            raise ValueError("starting_price_usd must be a finite number")
        return value
