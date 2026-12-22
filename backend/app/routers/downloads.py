from collections import defaultdict, deque
import time
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Request, status
from pydantic import BaseModel, EmailStr, Field
from supabase import Client

from app.core.validators import handle_postgrest_error
from app.db.supabase_client import get_supabase

router = APIRouter(tags=["downloads"])

# Best-effort per-instance sliding window limit for public requests.
_RATE_WINDOW_SECONDS = 600
_RATE_MAX_REQUESTS = 5
_request_log: dict[str, deque[float]] = defaultdict(deque)


class DownloadRequestCreate(BaseModel):
    article_id: UUID | None = None
    requester_email: EmailStr = Field(..., max_length=254)


def _client_ip(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for", "")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


def _enforce_rate_limit(key: str) -> None:
    now = time.monotonic()
    cutoff = now - _RATE_WINDOW_SECONDS
    if len(_request_log) > 1000:
        stale = [k for k, v in _request_log.items() if not v or v[-1] < cutoff]
        for k in stale:
            _request_log.pop(k, None)
    bucket = _request_log[key]
    while bucket and bucket[0] < cutoff:
        bucket.popleft()
    if len(bucket) >= _RATE_MAX_REQUESTS:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many requests. Please wait a few minutes before trying again.",
        )
    bucket.append(now)


@router.post("/download-requests", status_code=status.HTTP_201_CREATED)
def create_download_request(
    payload: DownloadRequestCreate,
    request: Request,
    supabase: Client = Depends(get_supabase),
):
    """Gated dataset/notebook download request."""
    _enforce_rate_limit(_client_ip(request))

    if payload.article_id is not None:
        article = (
            supabase.table("articles")
            .select("id")
            .eq("id", str(payload.article_id))
            .eq("status", "published")
            .limit(1)
            .execute()
        )
        if not article.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Published article not found.",
            )

    data = payload.model_dump(mode="json", exclude_none=True)
    try:
        result = supabase.table("download_requests").insert(data).execute()
    except Exception as exc:
        raise handle_postgrest_error(exc) from exc
    return {"id": result.data[0]["id"], "received": True}
