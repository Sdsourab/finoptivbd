from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, EmailStr, Field, field_validator

from app.core.validators import validate_non_blank

InquiryType = Literal["project", "feedback", "question", "other"]
MessageStatus = Literal["new", "read", "replied"]


class ContactMessageCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    email: EmailStr = Field(..., max_length=254)
    inquiry_type: InquiryType = "project"
    subject: str = Field(..., min_length=1, max_length=200)
    message: str = Field(..., min_length=5, max_length=3000)
    page_context: str | None = Field(None, max_length=240)
    timeline: str | None = Field(None, max_length=120)
    # Hidden honeypot field — legitimate users never populate this.
    website: str = Field("", max_length=200)

    @field_validator("name", "subject", "message")
    @classmethod
    def check_not_blank(cls, value: str, info):
        return validate_non_blank(value, info.field_name)


class ContactMessageOut(BaseModel):
    id: UUID
    name: str
    email: str
    inquiry_type: InquiryType
    subject: str
    message: str
    page_context: str | None = None
    timeline: str | None = None
    status: MessageStatus
    created_at: datetime


class ContactMessageStatusUpdate(BaseModel):
    status: MessageStatus


class ContactSubmitResponse(BaseModel):
    id: str | None = None
    received: bool = True
    stored: bool
    emailed: bool
    note: str | None = None
