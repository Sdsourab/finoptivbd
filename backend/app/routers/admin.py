from collections import defaultdict
from datetime import datetime, timedelta, timezone
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from supabase import Client

from app.core.security import get_current_admin
from app.core.validators import handle_postgrest_error
from app.db.helpers import batch_attach_stats
from app.db.supabase_client import get_supabase
from app.schemas.analytics import (
    AnalyticsSummaryOut,
    DailyPointOut,
    SessionJourneyOut,
    TopClickOut,
    TopPageOut,
    TopSourceOut,
)
from app.schemas.article import (
    ArticleCreate,
    ArticleOut,
    ArticleStatsReplace,
    ArticleUpdate,
)
from app.schemas.contact import ContactMessageOut, ContactMessageStatusUpdate
from app.schemas.engagement import CommentOut, ModerationUpdate, ReviewOut
from app.schemas.gallery import GalleryItemCreate, GalleryItemOut, GalleryItemUpdate
from app.schemas.pipeline import PipelineRunCreate, PipelineRunOut
from app.schemas.prediction import PredictionCreate, PredictionOut, PredictionResolve
from app.schemas.service import ServiceCreate, ServiceOut, ServiceUpdate

router = APIRouter(
    prefix="/admin",
    tags=["admin"],
    dependencies=[Depends(get_current_admin)],
)


def _utc_now_iso() -> str:
    """Return an ISO-8601 UTC timestamp accepted by PostgREST."""
    return datetime.now(timezone.utc).isoformat()


# ---- Articles ----

@router.get("/articles", response_model=list[ArticleOut])
def admin_list_articles(supabase: Client = Depends(get_supabase)):
    result = supabase.table("articles").select("*").order("updated_at", desc=True).execute()
    return batch_attach_stats(supabase, result.data)


@router.get("/articles/{article_id}", response_model=ArticleOut)
def admin_get_article(article_id: UUID, supabase: Client = Depends(get_supabase)):
    result = supabase.table("articles").select("*").eq("id", str(article_id)).limit(1).execute()
    if not result.data:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Article not found")
    return batch_attach_stats(supabase, result.data)[0]


@router.post("/articles", response_model=ArticleOut, status_code=status.HTTP_201_CREATED)
def create_article(payload: ArticleCreate, supabase: Client = Depends(get_supabase)):
    data = payload.model_dump(mode="json", exclude_none=True)
    if data.get("status") == "published":
        data["published_at"] = _utc_now_iso()
    try:
        result = supabase.table("articles").insert(data).execute()
    except Exception as exc:
        raise handle_postgrest_error(
            exc,
            conflict_detail="An article with this slug already exists.",
        ) from exc
    return {**result.data[0], "stats": []}


@router.put("/articles/{article_id}", response_model=ArticleOut)
def update_article(article_id: UUID, payload: ArticleUpdate, supabase: Client = Depends(get_supabase)):
    existing = supabase.table("articles").select("*").eq("id", str(article_id)).limit(1).execute()
    if not existing.data:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Article not found")

    current = existing.data[0]
    updates = payload.model_dump(mode="json", exclude_unset=True)
    if not updates:
        return batch_attach_stats(supabase, [current])[0]

    merged = {**current, **updates}
    if merged.get("status") == "published" and not merged.get("external_url"):
        if merged.get("content_type") == "case_study" and not (
            str(merged.get("business_implication") or "").strip()
        ):
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="business_implication is required to publish a case study",
            )
        if merged.get("content_type") == "blog_post" and not (
            str(merged.get("body_markdown") or "").strip()
        ):
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="body_markdown is required to publish a blog post",
            )

    if merged.get("status") == "published" and current.get("status") != "published":
        updates["published_at"] = _utc_now_iso()

    try:
        result = supabase.table("articles").update(updates).eq("id", str(article_id)).execute()
    except Exception as exc:
        raise handle_postgrest_error(
            exc,
            conflict_detail="An article with this slug already exists.",
        ) from exc
    if not result.data:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Article not found")
    return batch_attach_stats(supabase, result.data)[0]


@router.put("/articles/{article_id}/stats", response_model=ArticleOut)
def replace_article_stats(
    article_id: UUID,
    payload: ArticleStatsReplace,
    supabase: Client = Depends(get_supabase),
):
    existing = supabase.table("articles").select("*").eq("id", str(article_id)).limit(1).execute()
    if not existing.data:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Article not found")
    try:
        supabase.table("article_stats").delete().eq("article_id", str(article_id)).execute()
        if payload.stats:
            rows = [
                {
                    "article_id": str(article_id),
                    "label": s.label,
                    "value": s.value,
                    "sort_order": s.sort_order if s.sort_order else idx,
                }
                for idx, s in enumerate(payload.stats)
            ]
            supabase.table("article_stats").insert(rows).execute()
    except Exception as exc:
        raise handle_postgrest_error(exc) from exc
    return batch_attach_stats(supabase, existing.data)[0]


@router.delete("/articles/{article_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_article(article_id: UUID, supabase: Client = Depends(get_supabase)):
    try:
        supabase.table("articles").delete().eq("id", str(article_id)).execute()
    except Exception as exc:
        raise handle_postgrest_error(exc) from exc
    return None


# ---- Pipeline ----

@router.post("/pipeline-runs", response_model=PipelineRunOut, status_code=status.HTTP_201_CREATED)
def log_pipeline_run(payload: PipelineRunCreate, supabase: Client = Depends(get_supabase)):
    data = payload.model_dump(mode="json", exclude_none=True)
    try:
        result = supabase.table("pipeline_runs").insert(data).execute()
    except Exception as exc:
        raise handle_postgrest_error(exc) from exc
    return result.data[0]


# ---- Predictions ----

@router.get("/predictions", response_model=list[PredictionOut])
def admin_list_predictions(supabase: Client = Depends(get_supabase)):
    result = supabase.table("predictions").select("*").order("predicted_at", desc=True).execute()
    return result.data


@router.post("/predictions", response_model=PredictionOut, status_code=status.HTTP_201_CREATED)
def create_prediction(payload: PredictionCreate, supabase: Client = Depends(get_supabase)):
    data = payload.model_dump(mode="json", exclude_none=True)
    try:
        result = supabase.table("predictions").insert(data).execute()
    except Exception as exc:
        raise handle_postgrest_error(exc) from exc
    return result.data[0]


@router.put("/predictions/{prediction_id}/resolve", response_model=PredictionOut)
def resolve_prediction(
    prediction_id: UUID,
    payload: PredictionResolve,
    supabase: Client = Depends(get_supabase),
):
    existing = supabase.table("predictions").select("id").eq("id", str(prediction_id)).limit(1).execute()
    if not existing.data:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Prediction not found")

    data = {
        "actual_value": payload.actual_value,
        "error_pct": payload.error_pct,
        "resolved_at": _utc_now_iso(),
    }
    try:
        result = supabase.table("predictions").update(data).eq("id", str(prediction_id)).execute()
    except Exception as exc:
        raise handle_postgrest_error(exc) from exc
    return result.data[0]


@router.delete("/predictions/{prediction_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_prediction(prediction_id: UUID, supabase: Client = Depends(get_supabase)):
    try:
        supabase.table("predictions").delete().eq("id", str(prediction_id)).execute()
    except Exception as exc:
        raise handle_postgrest_error(exc) from exc
    return None


# ---- Services ----

@router.get("/services", response_model=list[ServiceOut])
def admin_list_services(supabase: Client = Depends(get_supabase)):
    result = supabase.table("services").select("*").order("sort_order").execute()
    return result.data


@router.post("/services", response_model=ServiceOut, status_code=status.HTTP_201_CREATED)
def create_service(payload: ServiceCreate, supabase: Client = Depends(get_supabase)):
    data = payload.model_dump(mode="json", exclude_none=True)
    try:
        result = supabase.table("services").insert(data).execute()
    except Exception as exc:
        raise handle_postgrest_error(
            exc,
            conflict_detail="A service with this name already exists.",
        ) from exc
    return result.data[0]


@router.put("/services/{service_id}", response_model=ServiceOut)
def update_service(service_id: UUID, payload: ServiceUpdate, supabase: Client = Depends(get_supabase)):
    existing = supabase.table("services").select("*").eq("id", str(service_id)).limit(1).execute()
    if not existing.data:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Service not found")
    updates = payload.model_dump(mode="json", exclude_unset=True)
    if not updates:
        return existing.data[0]
    try:
        result = supabase.table("services").update(updates).eq("id", str(service_id)).execute()
    except Exception as exc:
        raise handle_postgrest_error(
            exc,
            conflict_detail="A service with this name already exists.",
        ) from exc
    return result.data[0]


@router.delete("/services/{service_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_service(service_id: UUID, supabase: Client = Depends(get_supabase)):
    try:
        supabase.table("services").delete().eq("id", str(service_id)).execute()
    except Exception as exc:
        raise handle_postgrest_error(exc) from exc
    return None


# ---- Gallery ----

@router.get("/gallery", response_model=list[GalleryItemOut])
def admin_list_gallery(supabase: Client = Depends(get_supabase)):
    result = supabase.table("gallery_items").select("*").order("sort_order").execute()
    return result.data


@router.post("/gallery", response_model=GalleryItemOut, status_code=status.HTTP_201_CREATED)
def create_gallery_item(payload: GalleryItemCreate, supabase: Client = Depends(get_supabase)):
    data = payload.model_dump(mode="json", exclude_none=True)
    try:
        result = supabase.table("gallery_items").insert(data).execute()
    except Exception as exc:
        raise handle_postgrest_error(exc) from exc
    return result.data[0]


@router.put("/gallery/{item_id}", response_model=GalleryItemOut)
def update_gallery_item(item_id: UUID, payload: GalleryItemUpdate, supabase: Client = Depends(get_supabase)):
    existing = supabase.table("gallery_items").select("*").eq("id", str(item_id)).limit(1).execute()
    if not existing.data:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Gallery item not found")
    updates = payload.model_dump(mode="json", exclude_unset=True)
    if not updates:
        return existing.data[0]
    try:
        result = supabase.table("gallery_items").update(updates).eq("id", str(item_id)).execute()
    except Exception as exc:
        raise handle_postgrest_error(exc) from exc
    return result.data[0]


@router.delete("/gallery/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_gallery_item(item_id: UUID, supabase: Client = Depends(get_supabase)):
    try:
        supabase.table("gallery_items").delete().eq("id", str(item_id)).execute()
    except Exception as exc:
        raise handle_postgrest_error(exc) from exc
    return None


# ---- Contact Messages Inbox ----

@router.get("/messages", response_model=list[ContactMessageOut])
def admin_list_messages(supabase: Client = Depends(get_supabase)):
    try:
        result = (
            supabase.table("contact_messages")
            .select("*")
            .order("created_at", desc=True)
            .limit(100)
            .execute()
        )
    except Exception as exc:
        raise handle_postgrest_error(exc) from exc
    return result.data


@router.patch("/messages/{message_id}", response_model=ContactMessageOut)
def admin_update_message_status(
    message_id: UUID,
    payload: ContactMessageStatusUpdate,
    supabase: Client = Depends(get_supabase),
):
    existing = supabase.table("contact_messages").select("id").eq("id", str(message_id)).limit(1).execute()
    if not existing.data:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Message not found")
    try:
        result = (
            supabase.table("contact_messages")
            .update({"status": payload.status})
            .eq("id", str(message_id))
            .execute()
        )
    except Exception as exc:
        raise handle_postgrest_error(exc) from exc
    return result.data[0]


@router.delete("/messages/{message_id}", status_code=status.HTTP_204_NO_CONTENT)
def admin_delete_message(message_id: UUID, supabase: Client = Depends(get_supabase)):
    try:
        supabase.table("contact_messages").delete().eq("id", str(message_id)).execute()
    except Exception as exc:
        raise handle_postgrest_error(exc) from exc
    return None


# ---- Community Moderation (Comments & Reviews) ----

@router.get("/comments", response_model=list[CommentOut])
def admin_list_comments(supabase: Client = Depends(get_supabase)):
    try:
        result = (
            supabase.table("project_comments")
            .select("*")
            .order("created_at", desc=True)
            .limit(200)
            .execute()
        )
    except Exception as exc:
        raise handle_postgrest_error(exc) from exc
    return result.data or []


@router.patch("/comments/{comment_id}", response_model=CommentOut)
def admin_moderate_comment(
    comment_id: UUID,
    payload: ModerationUpdate,
    supabase: Client = Depends(get_supabase),
):
    existing = supabase.table("project_comments").select("id").eq("id", str(comment_id)).limit(1).execute()
    if not existing.data:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Comment not found")
    try:
        result = (
            supabase.table("project_comments")
            .update({"status": payload.status})
            .eq("id", str(comment_id))
            .execute()
        )
    except Exception as exc:
        raise handle_postgrest_error(exc) from exc
    return result.data[0]


@router.delete("/comments/{comment_id}", status_code=status.HTTP_204_NO_CONTENT)
def admin_delete_comment(comment_id: UUID, supabase: Client = Depends(get_supabase)):
    try:
        supabase.table("project_comments").delete().eq("id", str(comment_id)).execute()
    except Exception as exc:
        raise handle_postgrest_error(exc) from exc
    return None


@router.get("/reviews", response_model=list[ReviewOut])
def admin_list_reviews(supabase: Client = Depends(get_supabase)):
    try:
        result = (
            supabase.table("project_reviews")
            .select("*")
            .order("created_at", desc=True)
            .limit(200)
            .execute()
        )
    except Exception as exc:
        raise handle_postgrest_error(exc) from exc
    return result.data or []


@router.patch("/reviews/{review_id}", response_model=ReviewOut)
def admin_moderate_review(
    review_id: UUID,
    payload: ModerationUpdate,
    supabase: Client = Depends(get_supabase),
):
    existing = supabase.table("project_reviews").select("id").eq("id", str(review_id)).limit(1).execute()
    if not existing.data:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Review not found")
    try:
        result = (
            supabase.table("project_reviews")
            .update({"status": payload.status})
            .eq("id", str(review_id))
            .execute()
        )
    except Exception as exc:
        raise handle_postgrest_error(exc) from exc
    return result.data[0]


@router.delete("/reviews/{review_id}", status_code=status.HTTP_204_NO_CONTENT)
def admin_delete_review(review_id: UUID, supabase: Client = Depends(get_supabase)):
    try:
        supabase.table("project_reviews").delete().eq("id", str(review_id)).execute()
    except Exception as exc:
        raise handle_postgrest_error(exc) from exc
    return None


# ---- First-Party Analytics Dashboard ----

@router.get("/analytics/summary", response_model=AnalyticsSummaryOut)
def admin_analytics_summary(
    days: int = Query(30, ge=1, le=365),
    supabase: Client = Depends(get_supabase),
):
    since_iso = (datetime.now(timezone.utc) - timedelta(days=days)).isoformat()
    try:
        rows = (
            supabase.table("analytics_events")
            .select("*")
            .gte("created_at", since_iso)
            .order("created_at", desc=True)
            .limit(5000)
            .execute()
            .data
            or []
        )
    except Exception as exc:
        raise handle_postgrest_error(exc) from exc

    page_views = 0
    total_clicks = 0
    all_sessions: set[str] = set()
    durations: list[int] = []
    scrolls: list[int] = []

    pages: dict[str, dict] = defaultdict(
        lambda: {"title": None, "views": 0, "sessions": set(), "durations": [], "scrolls": []}
    )
    sources: dict[str, dict] = defaultdict(lambda: {"sessions": set(), "views": 0, "clicks": 0})
    clicks_map: dict[str, int] = defaultdict(int)
    daily: dict[str, dict] = defaultdict(lambda: {"views": 0, "sessions": set()})
    sessions_map: dict[str, dict] = {}

    for row in rows:
        sid = row.get("session_id") or ""
        etype = row.get("event_type")
        path = row.get("path") or "/"
        created_at = str(row.get("created_at") or "")
        day_key = created_at[:10] if len(created_at) >= 10 else ""
        ref_tag = row.get("ref_tag")
        ref_host = row.get("referrer_host") or "direct"
        source_key = f"ref:{ref_tag}" if ref_tag else ref_host

        if sid:
            all_sessions.add(sid)
            s_entry = sessions_map.get(sid)
            if s_entry is None:
                s_entry = {
                    "session_id": sid,
                    "started_at": created_at,
                    "ref_tag": ref_tag,
                    "referrer_host": ref_host if ref_host != "internal" else None,
                    "country": row.get("country"),
                    "device_type": row.get("device_type"),
                    "total_seconds": 0,
                    "pages": [],
                    "clicks": [],
                }
                sessions_map[sid] = s_entry
            else:
                if created_at and created_at < s_entry["started_at"]:
                    s_entry["started_at"] = created_at
                if ref_tag and not s_entry["ref_tag"]:
                    s_entry["ref_tag"] = ref_tag
                if ref_host and ref_host not in ("direct", "internal") and not s_entry["referrer_host"]:
                    s_entry["referrer_host"] = ref_host
                if row.get("country") and not s_entry["country"]:
                    s_entry["country"] = row.get("country")
                if row.get("device_type") and not s_entry["device_type"]:
                    s_entry["device_type"] = row.get("device_type")

        if etype == "page_view":
            page_views += 1
            p_entry = pages[path]
            p_entry["views"] += 1
            if row.get("page_title") and not p_entry["title"]:
                p_entry["title"] = row.get("page_title")
            if sid:
                p_entry["sessions"].add(sid)
                if path not in sessions_map[sid]["pages"]:
                    sessions_map[sid]["pages"].append(path)
            if ref_host != "internal" or ref_tag:
                sources[source_key]["views"] += 1
                if sid:
                    sources[source_key]["sessions"].add(sid)
            if day_key:
                daily[day_key]["views"] += 1
                if sid:
                    daily[day_key]["sessions"].add(sid)
        elif etype == "engagement":
            dur = row.get("duration_seconds")
            scr = row.get("scroll_pct")
            if isinstance(dur, int) and dur > 0:
                durations.append(dur)
                pages[path]["durations"].append(dur)
                if sid:
                    sessions_map[sid]["total_seconds"] += dur
            if isinstance(scr, int) and scr >= 0:
                scrolls.append(scr)
                pages[path]["scrolls"].append(scr)
        elif etype == "click":
            total_clicks += 1
            label = row.get("target_label") or "Unknown button"
            clicks_map[label] += 1
            if sid and label not in sessions_map[sid]["clicks"]:
                sessions_map[sid]["clicks"].append(label)
            if ref_host != "internal" or ref_tag:
                sources[source_key]["clicks"] += 1
                if sid:
                    sources[source_key]["sessions"].add(sid)

    top_pages = sorted(
        [
            TopPageOut(
                path=p,
                page_title=meta["title"],
                views=meta["views"],
                unique_sessions=len(meta["sessions"]),
                avg_duration_seconds=int(sum(meta["durations"]) / len(meta["durations"])) if meta["durations"] else 0,
                avg_scroll_pct=int(sum(meta["scrolls"]) / len(meta["scrolls"])) if meta["scrolls"] else 0,
            )
            for p, meta in pages.items()
            if meta["views"] > 0 or meta["durations"]
        ],
        key=lambda x: (x.views, x.avg_duration_seconds),
        reverse=True,
    )[:15]

    top_sources = sorted(
        [
            TopSourceOut(
                source=src,
                sessions=len(meta["sessions"]),
                views=meta["views"],
                clicks=meta["clicks"],
            )
            for src, meta in sources.items()
        ],
        key=lambda x: (x.sessions, x.views),
        reverse=True,
    )[:12]

    top_clicks = sorted(
        [TopClickOut(label=k, count=v) for k, v in clicks_map.items()],
        key=lambda x: x.count,
        reverse=True,
    )[:15]

    daily_views = sorted(
        [
            DailyPointOut(date=d, views=meta["views"], sessions=len(meta["sessions"]))
            for d, meta in daily.items()
        ],
        key=lambda x: x.date,
    )[-30:]

    recent_sessions = sorted(
        [
            SessionJourneyOut(
                session_id=meta["session_id"][:10],
                started_at=meta["started_at"],
                ref_tag=meta["ref_tag"],
                referrer_host=meta["referrer_host"],
                country=meta["country"],
                device_type=meta["device_type"],
                total_seconds=meta["total_seconds"],
                pages=list(reversed(meta["pages"]))[:8],
                clicks=meta["clicks"][:8],
            )
            for meta in sessions_map.values()
            if meta["pages"]
        ],
        key=lambda x: x.started_at,
        reverse=True,
    )[:25]

    return AnalyticsSummaryOut(
        days=days,
        total_views=page_views,
        unique_sessions=len(all_sessions),
        avg_duration_seconds=int(sum(durations) / len(durations)) if durations else 0,
        avg_scroll_pct=int(sum(scrolls) / len(scrolls)) if scrolls else 0,
        total_clicks=total_clicks,
        top_pages=top_pages,
        top_sources=top_sources,
        top_clicks=top_clicks,
        daily_views=daily_views,
        recent_sessions=recent_sessions,
    )


@router.delete("/analytics/cleanup")
def admin_cleanup_analytics(
    older_than_days: int = Query(90, ge=7, le=730),
    supabase: Client = Depends(get_supabase),
):
    cutoff_iso = (datetime.now(timezone.utc) - timedelta(days=older_than_days)).isoformat()
    try:
        res = supabase.table("analytics_events").delete().lt("created_at", cutoff_iso).execute()
    except Exception as exc:
        raise handle_postgrest_error(exc) from exc
    return {"deleted": len(res.data or []), "cutoff": cutoff_iso}
