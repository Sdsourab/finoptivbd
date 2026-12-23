from collections import defaultdict, deque
import html
import logging
import time

from fastapi import APIRouter, Depends, HTTPException, Request, status
import httpx
from supabase import Client

from app.core.config import settings
from app.db.supabase_client import get_supabase
from app.schemas.contact import ContactMessageCreate, ContactSubmitResponse

logger = logging.getLogger(__name__)
router = APIRouter(tags=["contact"])

_RATE_WINDOW_SECONDS = 600
_RATE_MAX_REQUESTS = 5
_request_log: dict[str, deque[float]] = defaultdict(deque)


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
            detail="Too many messages sent recently. Please wait a few minutes and try again.",
        )
    bucket.append(now)


def _send_via_resend(payload: ContactMessageCreate) -> bool:
    if not settings.resend_api_key or not settings.owner_email:
        return False

    text_lines = [
        f"New {payload.inquiry_type} message from Finoptiv",
        f"From: {payload.name} <{payload.email}>",
        f"Subject: {payload.subject}",
    ]
    if payload.timeline:
        text_lines.append(f"Timeline / Budget: {payload.timeline}")
    if payload.page_context:
        text_lines.append(f"Page / Project: {payload.page_context}")
    text_lines.extend(["", payload.message])

    html_body = (
        f"<h2>New Finoptiv {html.escape(payload.inquiry_type)} message</h2>"
        f"<p><strong>From:</strong> {html.escape(payload.name)} &lt;{html.escape(str(payload.email))}&gt;</p>"
        f"<p><strong>Subject:</strong> {html.escape(payload.subject)}</p>"
        + (f"<p><strong>Timeline / Budget:</strong> {html.escape(payload.timeline)}</p>" if payload.timeline else "")
        + (f"<p><strong>Page / Project:</strong> {html.escape(payload.page_context)}</p>" if payload.page_context else "")
        + f"<hr><pre style='white-space:pre-wrap;font-family:sans-serif'>{html.escape(payload.message)}</pre>"
    )

    try:
        response = httpx.post(
            "https://api.resend.com/emails",
            headers={"Authorization": f"Bearer {settings.resend_api_key}"},
            json={
                "from": settings.resend_from_email,
                "to": [settings.owner_email],
                "reply_to": str(payload.email),
                "subject": f"[Finoptiv] {payload.subject}",
                "text": "\n".join(text_lines),
                "html": html_body,
            },
            timeout=10.0,
        )
        if 200 <= response.status_code < 300:
            return True
        logger.warning("Resend email delivery returned HTTP %s", response.status_code)
        return False
    except Exception as exc:
        logger.warning("Resend email delivery failed: %s", type(exc).__name__)
        return False


def _send_via_formsubmit(payload: ContactMessageCreate) -> tuple[bool, bool]:
    """Return (delivered, needs_activation)."""
    if not settings.owner_email:
        return False, False

    try:
        response = httpx.post(
            f"https://formsubmit.co/ajax/{settings.owner_email}",
            headers={
                "Accept": "application/json",
                "Content-Type": "application/json",
                "Origin": settings.site_url,
                "Referer": f"{settings.site_url}/",
            },
            json={
                "_subject": f"[Finoptiv {payload.inquiry_type.title()}] {payload.subject}",
                "_replyto": str(payload.email),
                "_template": "table",
                "_captcha": "false",
                "name": payload.name,
                "email": str(payload.email),
                "type": payload.inquiry_type,
                "timeline": payload.timeline or "Not specified",
                "project_context": payload.page_context or "General website",
                "message": payload.message,
            },
            timeout=10.0,
        )
        if response.status_code >= 400:
            logger.warning("FormSubmit returned HTTP %s", response.status_code)
            return False, False
        body = response.json()
        success = body.get("success") in (True, "true")
        msg = str(body.get("message", "")).lower()
        needs_activation = "activat" in msg
        return success, needs_activation
    except Exception as exc:
        logger.warning("FormSubmit email forwarding failed: %s", type(exc).__name__)
        return False, False


@router.post("/contact", response_model=ContactSubmitResponse, status_code=status.HTTP_201_CREATED)
def submit_contact_message(
    payload: ContactMessageCreate,
    request: Request,
    supabase: Client = Depends(get_supabase),
):
    """Accept custom email inquiries and project feedback reliably."""
    # Silently drop automated spam bots filling the hidden honeypot input.
    if payload.website.strip():
        return ContactSubmitResponse(id=None, received=True, stored=False, emailed=False)

    _enforce_rate_limit(_client_ip(request))

    stored = False
    saved_id: str | None = None
    record = {
        "name": payload.name,
        "email": str(payload.email),
        "inquiry_type": payload.inquiry_type,
        "subject": payload.subject,
        "message": payload.message,
        "page_context": payload.page_context.strip() if payload.page_context else None,
        "timeline": payload.timeline.strip() if payload.timeline else None,
        "status": "new",
    }
    try:
        res = supabase.table("contact_messages").insert(record).execute()
        if res.data:
            stored = True
            saved_id = str(res.data[0].get("id"))
    except Exception as exc:
        logger.warning("contact_messages DB insert skipped/failed: %s", type(exc).__name__)

    emailed = _send_via_resend(payload)
    needs_activation = False
    if not emailed:
        emailed, needs_activation = _send_via_formsubmit(payload)

    if not stored and not emailed:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=(
                "We couldn't deliver your message automatically right now. "
                f"Please send directly to {settings.owner_email} using the button below."
            ),
        )

    note = None
    if stored and not emailed and needs_activation:
        note = "Saved to the Finoptiv inbox. Direct email alerts will activate after the owner confirms the first email."
    elif stored and not emailed:
        note = "Saved directly to Sourav's Finoptiv inbox."

    return ContactSubmitResponse(
        id=saved_id,
        received=True,
        stored=stored,
        emailed=emailed,
        note=note,
    )
