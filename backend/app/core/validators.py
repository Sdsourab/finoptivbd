import logging
import re
from urllib.parse import urlparse

from fastapi import HTTPException, status

logger = logging.getLogger(__name__)

_SLUG_RE = re.compile(r"^[\w-]+$", re.UNICODE)


def validate_safe_url(value: str | None, *, allow_relative: bool = False) -> str | None:
    """Allow only http(s) URLs (and optionally safe single-slash relative paths)."""
    if value is None:
        return None
    cleaned = value.strip()
    if not cleaned:
        return None
    if any(ch in cleaned for ch in ("\r", "\n", "\t", "\x00")):
        raise ValueError("URL contains invalid control characters")
    if allow_relative and cleaned.startswith("/") and not cleaned.startswith("//"):
        return cleaned
    parsed = urlparse(cleaned)
    if parsed.scheme not in ("http", "https") or not parsed.netloc:
        raise ValueError("URL must start with http:// or https://")
    return cleaned


def validate_non_blank(value: str, field_name: str) -> str:
    cleaned = value.strip()
    if not cleaned:
        raise ValueError(f"{field_name} cannot be blank")
    return cleaned


def validate_slug(value: str) -> str:
    cleaned = value.strip()
    if not cleaned:
        raise ValueError("slug cannot be blank")
    if len(cleaned) > 200:
        raise ValueError("slug must be 200 characters or fewer")
    if not _SLUG_RE.match(cleaned) or ".." in cleaned:
        raise ValueError("slug may only contain letters, numbers, hyphens, and underscores")
    return cleaned


def handle_postgrest_error(
    exc: Exception,
    *,
    conflict_detail: str = "A record with that value already exists.",
) -> HTTPException:
    """Translate common Postgres/PostgREST error codes into safe HTTP errors."""
    code = getattr(exc, "code", None)
    if code == "23505":
        return HTTPException(status_code=status.HTTP_409_CONFLICT, detail=conflict_detail)
    if code in ("23503", "22P02"):
        return HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid reference or identifier value.",
        )
    if code == "23514":
        return HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Payload violates a database constraint.",
        )
    logger.exception("Database operation failed")
    return HTTPException(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        detail="Database request failed. Please try again shortly.",
    )
