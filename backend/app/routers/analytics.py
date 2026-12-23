from collections import defaultdict, deque
import json
import logging
import time
from urllib.parse import urlparse

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from pydantic import ValidationError
from supabase import Client

from app.db.supabase_client import get_supabase
from app.schemas.analytics import AnalyticsEventIn

logger = logging.getLogger(__name__)
router = APIRouter(tags=["analytics"])

_RATE_WINDOWS: dict[str, deque[float]] = defaultdict(deque)
_BOT_TOKENS = ("bot", "crawler", "spider", "headless", "lighthouse", "pingdom", "uptime")


def _client_ip(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for", "")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


def _allow_event(key: str) -> bool:
    now = time.monotonic()
    cutoff = now - 60.0
    if len(_RATE_WINDOWS) > 3000:
        stale = [k for k, v in _RATE_WINDOWS.items() if not v or v[-1] < cutoff]
        for k in stale:
            _RATE_WINDOWS.pop(k, None)
    bucket = _RATE_WINDOWS[key]
    while bucket and bucket[0] < cutoff:
        bucket.popleft()
    if len(bucket) >= 120:
        return False
    bucket.append(now)
    return True


def _extract_referrer_host(raw: str | None) -> str:
    if not raw:
        return "direct"
    try:
        parsed = urlparse(raw)
        host = (parsed.hostname or "").lower().removeprefix("www.")
        if not host:
            return "direct"
        if "finoptivbd.vercel.app" in host or host in ("localhost", "127.0.0.1"):
            return "internal"
        return host[:120]
    except Exception:
        return "direct"


@router.post("/analytics/event", status_code=status.HTTP_204_NO_CONTENT)
async def ingest_analytics_event(
    request: Request,
    supabase: Client = Depends(get_supabase),
):
    """Lightweight cookie-less event ingestion (supports fetch JSON and sendBeacon text/plain)."""
    ua = (request.headers.get("user-agent") or "").lower()
    if any(tok in ua for tok in _BOT_TOKENS):
        return Response(status_code=status.HTTP_204_NO_CONTENT)

    if not _allow_event(_client_ip(request)):
        return Response(status_code=status.HTTP_204_NO_CONTENT)

    raw_body = await request.body()
    if not raw_body or len(raw_body) > 4096:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid event payload")

    try:
        data = json.loads(raw_body.decode("utf-8"))
        event = AnalyticsEventIn.model_validate(data)
    except (UnicodeDecodeError, json.JSONDecodeError, ValidationError) as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Invalid analytics event") from exc

    # Never pollute public analytics with admin panel navigation.
    if event.path.startswith("/admin") or event.path.startswith("/api/"):
        return Response(status_code=status.HTTP_204_NO_CONTENT)

    country = (request.headers.get("x-vercel-ip-country") or "").strip().upper()[:16] or None
    referrer_host = _extract_referrer_host(event.referrer)

    row = {
        "session_id": event.session_id,
        "event_type": event.event_type,
        "path": event.path,
        "page_title": event.page_title,
        "article_id": str(event.article_id) if event.article_id else None,
        "referrer_host": referrer_host,
        "ref_tag": event.ref_tag,
        "utm_campaign": event.utm_campaign,
        "device_type": event.device_type,
        "country": country,
        "duration_seconds": event.duration_seconds,
        "scroll_pct": event.scroll_pct,
        "target_label": event.target_label,
    }
    try:
        supabase.table("analytics_events").insert(row).execute()
    except Exception as exc:
        # Analytics failures should never break user experience.
        logger.warning("analytics_events insert failed: %s", type(exc).__name__)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
