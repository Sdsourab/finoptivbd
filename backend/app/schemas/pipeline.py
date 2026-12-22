from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, Field, field_validator

from app.core.validators import validate_non_blank


class PipelineRunOut(BaseModel):
    id: UUID
    pipeline_name: str
    last_run_at: datetime
    items_collected: int
    status: Literal["ok", "error", "running"]
    note: str | None = None


class PipelineRunCreate(BaseModel):
    pipeline_name: str = Field(..., min_length=1, max_length=120)
    items_collected: int = Field(0, ge=0)
    status: Literal["ok", "error", "running"] = "ok"
    note: str | None = Field(None, max_length=1000)

    @field_validator("pipeline_name")
    @classmethod
    def check_not_blank(cls, value: str, info):
        return validate_non_blank(value, info.field_name)
