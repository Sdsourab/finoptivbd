from collections import defaultdict, deque
import hashlib
import logging
import re
import time
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
import httpx
from supabase import Client

from app.core.validators import handle_postgrest_error
from app.db.supabase_client import get_supabase
from app.schemas.engagement import (
    CommentCreate,
    CommentOut,
    EngagementSummaryOut,
    GitHubStarsOut,
    ReactionToggleRequest,
    ReactionToggleResponse,
    ReviewCreate,
    ReviewOut,
    ReviewsListOut,
)

logger = logging.getLogger(__name__)
router = APIRouter(tags=["engagement"])

ALL_REACTIONS = ("star", "like", "love", "insightful", "rocket")

_RATE_WINDOWS: dict[str, deque[float]] = defaultdict(deque)
_GITHUB_CACHE: dict[str, tuple[float, int | None]] = {}
_GITHUB_CACHE_TTL = 300.0
_REPO_RE = re.compile(r"^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$")


def _client_ip(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for", "")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


def _rate_limit(key: str, *, max_requests: int, window_seconds: int) -> None:
    now = time.monotonic()
    cutoff = now - window_seconds
    if len(_RATE_WINDOWS) > 2000:
        stale = [k for k, v in _RATE_WINDOWS.items() if not v or v[-1] < cutoff]
        for k in stale:
            _RATE_WINDOWS.pop(k, None)
    bucket = _RATE_WINDOWS[key]
    while bucket and bucket[0] < cutoff:
        bucket.popleft()
    if len(bucket) >= max_requests:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many submissions. Please wait a moment and try again.",
        )
    bucket.append(now)


def _hash_visitor(visitor_id: str) -> str:
    return hashlib.sha256(f"finoptiv-v1:{visitor_id.strip()}".encode("utf-8")).hexdigest()


def _reaction_counts_and_viewer(
    supabase: Client, article_id: str | None, visitor_hash: str | None
) -> tuple[dict[str, int], list[str]]:
    q = supabase.table("project_reactions").select("reaction,visitor_hash")
    if article_id:
        q = q.eq("article_id", article_id)
    else:
        q = q.is_("article_id", "null")
    rows = q.execute().data or []

    counts = {r: 0 for r in ALL_REACTIONS}
    viewer: list[str] = []
    for row in rows:
        name = row.get("reaction")
        if name in counts:
            counts[name] += 1
        if visitor_hash and row.get("visitor_hash") == visitor_hash and name not in viewer:
            viewer.append(name)
    return counts, viewer


def _ensure_article_exists_if_given(supabase: Client, article_id: UUID | None) -> str | None:
    if article_id is None:
        return None
    aid = str(article_id)
    res = supabase.table("articles").select("id,status").eq("id", aid).limit(1).execute()
    if not res.data or res.data[0].get("status") != "published":
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")
    return aid


@router.get("/engagement/summary", response_model=EngagementSummaryOut)
def get_engagement_summary(
    article_id: UUID | None = Query(None),
    visitor_id: str | None = Query(None, max_length=128),
    supabase: Client = Depends(get_supabase),
):
    aid = str(article_id) if article_id else None
    vhash = _hash_visitor(visitor_id) if visitor_id and len(visitor_id.strip()) >= 8 else None
    try:
        counts, viewer = _reaction_counts_and_viewer(supabase, aid, vhash)

        cq = supabase.table("project_comments").select("id").eq("status", "approved")
        cq = cq.eq("article_id", aid) if aid else cq.is_("article_id", "null")
        comments = cq.execute().data or []

        rq = supabase.table("project_reviews").select("rating").eq("status", "approved")
        rq = rq.eq("article_id", aid) if aid else rq.is_("article_id", "null")
        reviews = rq.execute().data or []
    except Exception as exc:
        raise handle_postgrest_error(exc) from exc

    ratings = [int(r["rating"]) for r in reviews if r.get("rating") is not None]
    avg = round(sum(ratings) / len(ratings), 2) if ratings else None
    return EngagementSummaryOut(
        counts=counts,
        viewer_reactions=viewer,
        comment_count=len(comments),
        review_count=len(ratings),
        avg_rating=avg,
    )


@router.post("/engagement/reactions", response_model=ReactionToggleResponse)
def toggle_reaction(
    payload: ReactionToggleRequest,
    request: Request,
    supabase: Client = Depends(get_supabase),
):
    _rate_limit(f"react:{_client_ip(request)}", max_requests=40, window_seconds=60)
    aid = _ensure_article_exists_if_given(supabase, payload.article_id)
    vhash = _hash_visitor(payload.visitor_id)

    try:
        existing_q = (
            supabase.table("project_reactions")
            .select("id")
            .eq("reaction", payload.reaction)
            .eq("visitor_hash", vhash)
        )
        existing_q = existing_q.eq("article_id", aid) if aid else existing_q.is_("article_id", "null")
        existing = existing_q.limit(1).execute().data or []

        if existing:
            supabase.table("project_reactions").delete().eq("id", existing[0]["id"]).execute()
            active = False
        else:
            supabase.table("project_reactions").insert(
                {
                    "article_id": aid,
                    "reaction": payload.reaction,
                    "visitor_hash": vhash,
                }
            ).execute()
            active = True

        counts, viewer = _reaction_counts_and_viewer(supabase, aid, vhash)
    except Exception as exc:
        raise handle_postgrest_error(exc) from exc

    return ReactionToggleResponse(
        active=active,
        reaction=payload.reaction,
        counts=counts,
        viewer_reactions=viewer,
    )


@router.get("/engagement/comments", response_model=list[CommentOut])
def list_comments(
    article_id: UUID | None = Query(None),
    supabase: Client = Depends(get_supabase),
):
    aid = str(article_id) if article_id else None
    try:
        q = (
            supabase.table("project_comments")
            .select("id,article_id,parent_id,author_name,author_role,body,status,created_at")
            .eq("status", "approved")
        )
        q = q.eq("article_id", aid) if aid else q.is_("article_id", "null")
        rows = q.order("created_at", desc=False).limit(200).execute().data or []
    except Exception as exc:
        raise handle_postgrest_error(exc) from exc
    return rows


@router.post("/engagement/comments", response_model=CommentOut, status_code=status.HTTP_201_CREATED)
def create_comment(
    payload: CommentCreate,
    request: Request,
    supabase: Client = Depends(get_supabase),
):
    # Silently acknowledge bots filling the hidden honeypot input.
    if payload.website.strip():
        raise HTTPException(status_code=status.HTTP_202_ACCEPTED, detail="Received")

    _rate_limit(f"comment:{_client_ip(request)}", max_requests=6, window_seconds=600)
    aid = _ensure_article_exists_if_given(supabase, payload.article_id)

    parent_id: str | None = None
    if payload.parent_id:
        pq = supabase.table("project_comments").select("id,article_id,status").eq("id", str(payload.parent_id))
        parent_rows = pq.limit(1).execute().data or []
        if not parent_rows or parent_rows[0].get("status") != "approved":
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Parent comment not found")
        if parent_rows[0].get("article_id") != aid:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Parent comment belongs to another project")
        parent_id = str(payload.parent_id)

    try:
        res = supabase.table("project_comments").insert(
            {
                "article_id": aid,
                "parent_id": parent_id,
                "author_name": payload.author_name,
                "author_role": payload.author_role,
                "body": payload.body,
                "status": "approved",
            }
        ).execute()
    except Exception as exc:
        raise handle_postgrest_error(exc) from exc
    return res.data[0]


@router.get("/engagement/reviews", response_model=ReviewsListOut)
def list_reviews(
    article_id: UUID | None = Query(None),
    supabase: Client = Depends(get_supabase),
):
    aid = str(article_id) if article_id else None
    try:
        q = (
            supabase.table("project_reviews")
            .select("id,article_id,reviewer_name,reviewer_role,rating,body,status,created_at")
            .eq("status", "approved")
        )
        q = q.eq("article_id", aid) if aid else q.is_("article_id", "null")
        rows = q.order("created_at", desc=True).limit(100).execute().data or []
    except Exception as exc:
        raise handle_postgrest_error(exc) from exc

    ratings = [int(r["rating"]) for r in rows if r.get("rating") is not None]
    avg = round(sum(ratings) / len(ratings), 2) if ratings else None
    return ReviewsListOut(items=rows, count=len(rows), avg_rating=avg)


@router.post("/engagement/reviews", response_model=ReviewOut, status_code=status.HTTP_201_CREATED)
def create_review(
    payload: ReviewCreate,
    request: Request,
    supabase: Client = Depends(get_supabase),
):
    if payload.website.strip():
        raise HTTPException(status_code=status.HTTP_202_ACCEPTED, detail="Received")

    _rate_limit(f"review:{_client_ip(request)}", max_requests=5, window_seconds=600)
    aid = _ensure_article_exists_if_given(supabase, payload.article_id)

    try:
        res = supabase.table("project_reviews").insert(
            {
                "article_id": aid,
                "reviewer_name": payload.reviewer_name,
                "reviewer_role": payload.reviewer_role,
                "rating": payload.rating,
                "body": payload.body,
                "status": "approved",
            }
        ).execute()
    except Exception as exc:
        raise handle_postgrest_error(exc) from exc
    return res.data[0]


@router.get("/github-stars", response_model=GitHubStarsOut)
def get_github_stars(repo: str = Query(..., min_length=3, max_length=120)):
    """Return cached public GitHub star count for an owner/repo."""
    cleaned = repo.strip().removeprefix("https://github.com/").removeprefix("http://github.com/").strip("/")
    cleaned = "/".join(cleaned.split("/")[:2])
    if not _REPO_RE.match(cleaned):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid GitHub repository format.")

    now = time.monotonic()
    cached = _GITHUB_CACHE.get(cleaned)
    if cached and cached[0] > now:
        return GitHubStarsOut(repo=cleaned, stars=cached[1], url=f"https://github.com/{cleaned}")

    stars: int | None = None
    try:
        resp = httpx.get(
            f"https://api.github.com/repos/{cleaned}",
            headers={"Accept": "application/vnd.github+json", "User-Agent": "FinoptivPortfolio/1.0"},
            timeout=5.0,
        )
        if resp.status_code == 200:
            data = resp.json()
            count = data.get("stargazers_count")
            if isinstance(count, int):
                stars = count
    except Exception as exc:
        logger.warning("GitHub star fetch failed for %s: %s", cleaned, type(exc).__name__)

    _GITHUB_CACHE[cleaned] = (now + _GITHUB_CACHE_TTL, stars)
    return GitHubStarsOut(repo=cleaned, stars=stars, url=f"https://github.com/{cleaned}")
