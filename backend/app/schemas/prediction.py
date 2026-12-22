import math
from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, Field, field_validator

from app.core.validators import validate_non_blank


class PredictionOut(BaseModel):
    id: UUID
    article_id: UUID | None = None
    claim: str
    predicted_value: str
    predicted_at: datetime
    actual_value: str | None = None
    resolved_at: datetime | None = None
    error_pct: float | None = None


class PredictionCreate(BaseModel):
    article_id: UUID | None = None
    claim: str = Field(..., min_length=1, max_length=500)
    predicted_value: str = Field(..., min_length=1, max_length=200)

    @field_validator("claim", "predicted_value")
    @classmethod
    def check_not_blank(cls, value: str, info):
        return validate_non_blank(value, info.field_name)


class PredictionResolve(BaseModel):
    actual_value: str = Field(..., min_length=1, max_length=200)
    error_pct: float | None = None

    @field_validator("actual_value")
    @classmethod
    def check_not_blank(cls, value: str, info):
        return validate_non_blank(value, info.field_name)

    @field_validator("error_pct")
    @classmethod
    def check_finite(cls, value: float | None):
        if value is not None and not math.isfinite(value):
            raise ValueError("error_pct must be a finite number")
        return value
