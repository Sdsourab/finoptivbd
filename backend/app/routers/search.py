from fastapi import APIRouter, Depends, Query, Response
from supabase import Client

from app.db.helpers import attach_cache_headers, batch_attach_stats
from app.db.supabase_client import get_supabase
from app.schemas.article import ArticleOut

router = APIRouter(tags=["search"])


def _escape_like(term: str) -> str:
    """Escape Postgres LIKE/ILIKE metacharacters so user input matches literally."""
    return term.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")


@router.get("/search", response_model=list[ArticleOut])
def search(
    response: Response,
    q: str = Query(..., min_length=2, max_length=120, description="search text"),
    supabase: Client = Depends(get_supabase),
):
    """Fuzzy keyword search (Postgres pg_trgm) over published articles."""
    cleaned = q.strip()
    if len(cleaned) < 2:
        attach_cache_headers(response)
        return []
    result = supabase.rpc("search_articles", {"search_query": _escape_like(cleaned)}).execute()
    attach_cache_headers(response)
    return batch_attach_stats(supabase, result.data)
