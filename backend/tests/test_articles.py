"""Backend test suite using an in-memory stateful Supabase query-builder fake."""

from datetime import datetime, timedelta, timezone
import uuid

import jwt
from fastapi.testclient import TestClient

from app.core.config import settings
from app.core.security import get_current_admin
from app.db.supabase_client import get_supabase
from app.main import app
from app.routers import contact, downloads


class _FakeResult:
    def __init__(self, data):
        self.data = data


class _FakeDBError(Exception):
    def __init__(self, code: str, message: str = "db error"):
        super().__init__(message)
        self.code = code


class _FakeQuery:
    def __init__(self, store: dict[str, list[dict]], table_name: str):
        self._store = store
        self._table_name = table_name
        self._filters: list = []
        self._order_field: str | None = None
        self._order_desc: bool = False
        self._range: tuple[int, int] | None = None
        self._limit: int | None = None
        self._op = "select"
        self._payload = None

    def select(self, *_args, **_kwargs):
        self._op = "select"
        return self

    def eq(self, field, value):
        self._filters.append(lambda row: row.get(field) == value)
        return self

    def neq(self, field, value):
        self._filters.append(lambda row: row.get(field) != value)
        return self

    def in_(self, field, values):
        value_set = set(values)
        self._filters.append(lambda row: row.get(field) in value_set)
        return self

    def is_(self, field, value):
        if value == "null":
            self._filters.append(lambda row: row.get(field) is None)
        else:
            self._filters.append(lambda row: row.get(field) == value)
        return self

    def gte(self, field, value):
        self._filters.append(lambda row: row.get(field) is not None and str(row.get(field)) >= str(value))
        return self

    def lt(self, field, value):
        self._filters.append(lambda row: row.get(field) is not None and str(row.get(field)) < str(value))
        return self

    def or_(self, expr: str):
        clauses = []
        for part in expr.split(","):
            field, op, val = part.split(".", 2)
            if op == "eq":
                clauses.append(lambda row, f=field, v=val: row.get(f) == v)
        if clauses:
            self._filters.append(lambda row: any(c(row) for c in clauses))
        return self

    def order(self, field: str, desc: bool = False):
        self._order_field = field
        self._order_desc = desc
        return self

    def range(self, start: int, end: int):
        self._range = (start, end)
        return self

    def limit(self, n: int):
        self._limit = n
        return self

    def insert(self, data):
        self._op = "insert"
        self._payload = data
        return self

    def update(self, data):
        self._op = "update"
        self._payload = data
        return self

    def delete(self):
        self._op = "delete"
        return self

    def _matches(self, row: dict) -> bool:
        return all(predicate(row) for predicate in self._filters)

    def execute(self):
        table = self._store.setdefault(self._table_name, [])
        now = datetime.now(timezone.utc).isoformat()

        if self._op == "insert":
            items = self._payload if isinstance(self._payload, list) else [self._payload]
            inserted = []
            for item in items:
                row = dict(item)
                if self._table_name == "articles" and any(
                    r.get("slug") == row.get("slug") for r in table
                ):
                    raise _FakeDBError("23505", "duplicate key value violates unique constraint")
                row.setdefault("id", str(uuid.uuid4()))
                if self._table_name == "predictions":
                    row.setdefault("predicted_at", now)
                if self._table_name == "pipeline_runs":
                    row.setdefault("last_run_at", now)
                if self._table_name in (
                    "gallery_items",
                    "contact_messages",
                    "project_reactions",
                    "project_comments",
                    "project_reviews",
                    "analytics_events",
                ):
                    row.setdefault("created_at", now)
                if self._table_name == "articles":
                    row.setdefault("created_at", now)
                    row.setdefault("updated_at", now)
                    row.setdefault("dataset_available", False)
                    row.setdefault("notebook_available", False)
                    row.setdefault("deterministic", False)
                table.append(row)
                inserted.append(dict(row))
            return _FakeResult(inserted)

        if self._op == "update":
            updated = []
            for row in table:
                if self._matches(row):
                    if (
                        self._table_name == "articles"
                        and "slug" in self._payload
                        and any(
                            other is not row and other.get("slug") == self._payload["slug"]
                            for other in table
                        )
                    ):
                        raise _FakeDBError("23505", "duplicate slug")
                    row.update(self._payload)
                    if self._table_name == "articles":
                        row["updated_at"] = now
                    updated.append(dict(row))
            return _FakeResult(updated)

        if self._op == "delete":
            kept = []
            deleted = []
            for row in table:
                if self._matches(row):
                    deleted.append(dict(row))
                else:
                    kept.append(row)
            self._store[self._table_name] = kept
            return _FakeResult(deleted)

        rows = [dict(row) for row in table if self._matches(row)]
        if self._order_field:
            rows.sort(
                key=lambda row: (row.get(self._order_field) is None, row.get(self._order_field) or ""),
                reverse=self._order_desc,
            )
        if self._range is not None:
            start, end = self._range
            rows = rows[start : end + 1]
        if self._limit is not None:
            rows = rows[: self._limit]
        return _FakeResult(rows)


class FakeSupabase:
    def __init__(self, tables: dict[str, list[dict]]):
        self._tables = {name: [dict(r) for r in rows] for name, rows in tables.items()}
        self.last_rpc_params: dict | None = None

    def table(self, name: str):
        return _FakeQuery(self._tables, name)

    def rpc(self, name: str, params: dict):
        self.last_rpc_params = dict(params)
        if name == "search_articles":
            query = params.get("search_query", "").replace("\\%", "%").replace("\\_", "_").lower()
            rows = [
                article
                for article in self._tables.get("articles", [])
                if article.get("status") == "published"
                and (
                    query in article.get("title", "").lower()
                    or query in article.get("excerpt", "").lower()
                )
            ]
            temp = {"articles": rows}
            return _FakeQuery(temp, "articles")
        return _FakeQuery({}, name)


class BrokenSupabase:
    def table(self, _name: str):
        raise RuntimeError("supabase offline")


def _article(**overrides) -> dict:
    base = {
        "id": "11111111-1111-1111-1111-111111111111",
        "content_type": "case_study",
        "slug": "uni-sync",
        "title": "UniSync",
        "excerpt": "An academic portal.",
        "category_id": None,
        "methodology_id": None,
        "business_implication": "Saved the department hours of manual work.",
        "status": "published",
        "published_at": "2026-01-01T00:00:00Z",
        "created_at": "2026-01-01T00:00:00Z",
        "updated_at": "2026-01-01T00:00:00Z",
        "cover_image_url": None,
        "dataset_available": False,
        "notebook_available": False,
        "deterministic": False,
    }
    base.update(overrides)
    return base


PUBLISHED_CASE_STUDY = _article()
PUBLISHED_BLOG_POST = _article(
    id="22222222-2222-2222-2222-222222222222",
    content_type="blog_post",
    slug="how-i-built-this",
    title="How I built this",
    body_markdown="It started with a spec bundle.",
    reading_time_minutes=4,
    business_implication=None,
)
DRAFT_BLOG_POST = _article(
    id="33333333-3333-3333-3333-333333333333",
    content_type="blog_post",
    slug="draft-post",
    title="Draft post",
    body_markdown="wip",
    business_implication=None,
    status="draft",
    published_at=None,
)


def _client_with_fake_db(extra_tables: dict | None = None) -> tuple[TestClient, FakeSupabase]:
    tables = {
        "articles": [PUBLISHED_CASE_STUDY, PUBLISHED_BLOG_POST, DRAFT_BLOG_POST],
        "article_stats": [],
        "methodologies": [{"id": "m1", "name": "Causal Inference", "slug": "causal-inference"}],
        "categories": [],
        "services": [],
        "gallery_items": [],
        "predictions": [],
        "pipeline_runs": [],
        "download_requests": [],
        "contact_messages": [],
        "admins": [{"id": "admin-uuid"}],
    }
    if extra_tables:
        tables.update(extra_tables)
    fake = FakeSupabase(tables)
    app.dependency_overrides[get_supabase] = lambda: fake
    return TestClient(app), fake


def teardown_function():
    app.dependency_overrides.clear()
    downloads._request_log.clear()
    contact._request_log.clear()


def test_list_articles_returns_only_published():
    client, _ = _client_with_fake_db()
    response = client.get("/api/backend/articles")
    assert response.status_code == 200
    assert {item["slug"] for item in response.json()} == {"uni-sync", "how-i-built-this"}


def test_list_articles_filters_by_content_type_and_limit():
    client, _ = _client_with_fake_db()
    response = client.get("/api/backend/articles", params={"content_type": "blog_post", "limit": 5})
    assert response.status_code == 200
    assert [item["slug"] for item in response.json()] == ["how-i-built-this"]


def test_create_article_preserves_cover_image_and_sets_timestamp():
    client, _ = _client_with_fake_db()
    app.dependency_overrides[get_current_admin] = lambda: "admin-uuid"
    cover = "https://example.supabase.co/storage/v1/object/public/article-images/cover.webp"
    response = client.post(
        "/api/backend/admin/articles",
        json={
            "content_type": "case_study",
            "title": "Cover Test",
            "slug": "cover-test",
            "excerpt": "Excerpt",
            "cover_image_url": cover,
            "business_implication": "Measurable impact.",
            "status": "published",
        },
    )
    assert response.status_code == 201
    body = response.json()
    assert body["cover_image_url"] == cover
    datetime.fromisoformat(body["published_at"].replace("Z", "+00:00"))


def test_create_article_rejects_unsafe_cover_url_and_duplicate_slug():
    client, _ = _client_with_fake_db()
    app.dependency_overrides[get_current_admin] = lambda: "admin-uuid"

    unsafe = client.post(
        "/api/backend/admin/articles",
        json={
            "title": "Unsafe",
            "slug": "unsafe-url",
            "excerpt": "e",
            "cover_image_url": "javascript:alert(1)",
        },
    )
    assert unsafe.status_code == 422

    dup = client.post(
        "/api/backend/admin/articles",
        json={
            "title": "Duplicate",
            "slug": "uni-sync",
            "excerpt": "e",
        },
    )
    assert dup.status_code == 409


def test_create_article_rejects_whitespace_publish_fields():
    client, _ = _client_with_fake_db()
    app.dependency_overrides[get_current_admin] = lambda: "admin-uuid"
    response = client.post(
        "/api/backend/admin/articles",
        json={
            "content_type": "case_study",
            "title": "Whitespace",
            "slug": "whitespace-test",
            "excerpt": "e",
            "business_implication": "   ",
            "status": "published",
        },
    )
    assert response.status_code == 422


def test_update_article_empty_payload_and_delete():
    client, _ = _client_with_fake_db()
    app.dependency_overrides[get_current_admin] = lambda: "admin-uuid"

    empty = client.put(f"/api/backend/admin/articles/{PUBLISHED_CASE_STUDY['id']}", json={})
    assert empty.status_code == 200
    assert empty.json()["slug"] == "uni-sync"

    updated = client.put(
        f"/api/backend/admin/articles/{PUBLISHED_CASE_STUDY['id']}",
        json={"title": "UniSync v2"},
    )
    assert updated.status_code == 200
    assert updated.json()["title"] == "UniSync v2"

    deleted = client.delete(f"/api/backend/admin/articles/{PUBLISHED_CASE_STUDY['id']}")
    assert deleted.status_code == 204
    after = client.get("/api/backend/articles/uni-sync")
    assert after.status_code == 404


def test_replace_article_stats():
    client, _ = _client_with_fake_db()
    app.dependency_overrides[get_current_admin] = lambda: "admin-uuid"
    response = client.put(
        f"/api/backend/admin/articles/{PUBLISHED_CASE_STUDY['id']}/stats",
        json={"stats": [{"label": "Rows cleaned", "value": "50,000", "sort_order": 0}]},
    )
    assert response.status_code == 200
    stats = response.json()["stats"]
    assert len(stats) == 1
    assert stats[0]["label"] == "Rows cleaned"


def test_search_escapes_wildcards_and_handles_blank():
    client, fake = _client_with_fake_db()
    blank = client.get("/api/backend/search", params={"q": "   "})
    assert blank.status_code == 200
    assert blank.json() == []

    wildcard = client.get("/api/backend/search", params={"q": "100%_test"})
    assert wildcard.status_code == 200
    assert fake.last_rpc_params == {"search_query": "100\\%\\_test"}


def test_download_requests_validation_and_rate_limit():
    client, _ = _client_with_fake_db()

    missing = client.post(
        "/api/backend/download-requests",
        json={"article_id": DRAFT_BLOG_POST["id"], "requester_email": "user@example.com"},
    )
    assert missing.status_code == 404

    # The rate limit counts all attempts (including 404 probes), so 4 more succeed.
    for _ in range(4):
        ok = client.post(
            "/api/backend/download-requests",
            json={"article_id": PUBLISHED_CASE_STUDY["id"], "requester_email": "user@example.com"},
        )
        assert ok.status_code == 201

    limited = client.post(
        "/api/backend/download-requests",
        json={"article_id": PUBLISHED_CASE_STUDY["id"], "requester_email": "user@example.com"},
    )
    assert limited.status_code == 429


def test_predictions_crud_and_validation():
    client, _ = _client_with_fake_db()
    app.dependency_overrides[get_current_admin] = lambda: "admin-uuid"

    created = client.post(
        "/api/backend/admin/predictions",
        json={"claim": "GDP growth > 5%", "predicted_value": "5.4%"},
    )
    assert created.status_code == 201
    pred_id = created.json()["id"]

    listed = client.get("/api/backend/admin/predictions")
    assert listed.status_code == 200
    assert len(listed.json()) == 1

    resolved = client.put(
        f"/api/backend/admin/predictions/{pred_id}/resolve",
        json={"actual_value": "5.2%", "error_pct": 3.7},
    )
    assert resolved.status_code == 200
    assert resolved.json()["resolved_at"]

    deleted = client.delete(f"/api/backend/admin/predictions/{pred_id}")
    assert deleted.status_code == 204
    assert client.get("/api/backend/admin/predictions").json() == []


def test_gallery_and_service_validation():
    client, _ = _client_with_fake_db()
    app.dependency_overrides[get_current_admin] = lambda: "admin-uuid"

    bad_gallery = client.post(
        "/api/backend/admin/gallery",
        json={"image_url": "data:text/html,<script>alert(1)</script>"},
    )
    assert bad_gallery.status_code == 422

    bad_price = client.post(
        "/api/backend/admin/services",
        json={"name": "Invalid", "description": "desc", "starting_price_usd": -10},
    )
    assert bad_price.status_code == 422

    good_service = client.post(
        "/api/backend/admin/services",
        json={"name": "Forecasting", "description": "Demand models", "active": True},
    )
    assert good_service.status_code == 201
    public_services = client.get("/api/backend/services")
    assert public_services.status_code == 200
    assert [s["name"] for s in public_services.json()] == ["Forecasting"]


def test_pipeline_status_deduplicates_latest_run():
    client, _ = _client_with_fake_db(
        {
            "pipeline_runs": [
                {
                    "id": str(uuid.uuid4()),
                    "pipeline_name": "news",
                    "last_run_at": "2026-01-01T00:00:00Z",
                    "items_collected": 5,
                    "status": "ok",
                },
                {
                    "id": str(uuid.uuid4()),
                    "pipeline_name": "news",
                    "last_run_at": "2026-01-02T00:00:00Z",
                    "items_collected": 12,
                    "status": "ok",
                },
            ]
        }
    )
    res = client.get("/api/backend/pipeline-status")
    assert res.status_code == 200
    assert len(res.json()) == 1
    assert res.json()[0]["items_collected"] == 12


def test_jwt_auth_enforces_issuer_and_admin_membership(monkeypatch):
    secret = "test-secret-key-at-least-32-bytes-long!"
    url = "https://example.supabase.co"
    monkeypatch.setattr(settings, "supabase_jwt_secret", secret)
    monkeypatch.setattr(settings, "supabase_url", url)

    client, _ = _client_with_fake_db()
    now = datetime.now(timezone.utc)

    # Missing token -> 401
    assert client.get("/api/backend/admin/articles").status_code == 401

    # Wrong issuer -> 401
    bad_iss = jwt.encode(
        {"sub": "admin-uuid", "aud": "authenticated", "iss": "https://evil.example/auth/v1", "exp": now + timedelta(minutes=5)},
        secret,
        algorithm="HS256",
    )
    assert client.get(
        "/api/backend/admin/articles",
        headers={"Authorization": f"Bearer {bad_iss}"},
    ).status_code == 401

    # Valid token but not in admins -> 403
    non_admin = jwt.encode(
        {"sub": "regular-user", "aud": "authenticated", "iss": f"{url}/auth/v1", "exp": now + timedelta(minutes=5)},
        secret,
        algorithm="HS256",
    )
    assert client.get(
        "/api/backend/admin/articles",
        headers={"Authorization": f"Bearer {non_admin}"},
    ).status_code == 403

    # Valid admin -> 200 with no-store header
    admin_tok = jwt.encode(
        {"sub": "admin-uuid", "aud": "authenticated", "iss": f"{url}/auth/v1", "exp": now + timedelta(minutes=5)},
        secret,
        algorithm="HS256",
    )
    res = client.get(
        "/api/backend/admin/articles",
        headers={"Authorization": f"Bearer {admin_tok}"},
    )
    assert res.status_code == 200
    assert res.headers.get("cache-control") == "no-store"


def test_health_ok_and_503_when_db_down():
    client, _ = _client_with_fake_db()
    ok = client.get("/api/backend/health")
    assert ok.status_code == 200
    assert ok.json() == {"status": "ok", "database": "ok"}

    app.dependency_overrides[get_supabase] = lambda: BrokenSupabase()
    down = TestClient(app).get("/api/backend/health")
    assert down.status_code == 503


def test_contact_submission_honeypot_and_admin_inbox(monkeypatch):
    monkeypatch.setattr(contact, "_send_via_resend", lambda _payload: False)
    monkeypatch.setattr(contact, "_send_via_formsubmit", lambda _payload: (True, False))

    client, fake = _client_with_fake_db()

    # Honeypot bot request is silently ignored
    bot = client.post(
        "/api/backend/contact",
        json={
            "name": "Spam",
            "email": "bot@example.com",
            "subject": "Buy links",
            "message": "Click here for spam links.",
            "website": "https://spam.example",
        },
    )
    assert bot.status_code == 201
    assert bot.json()["stored"] is False
    assert fake._tables["contact_messages"] == []

    # Real user submission stores and forwards email
    res = client.post(
        "/api/backend/contact",
        json={
            "name": "Amina",
            "email": "amina@company.com",
            "inquiry_type": "project",
            "subject": "Sales dashboard",
            "message": "Need a monthly KPI dashboard for our retail team.",
            "page_context": "Dashboards & BI",
            "timeline": "2 weeks",
        },
    )
    assert res.status_code == 201
    body = res.json()
    assert body["received"] is True
    assert body["stored"] is True
    assert body["emailed"] is True
    msg_id = body["id"]

    # Admin inbox CRUD
    assert client.get("/api/backend/admin/messages").status_code == 401
    app.dependency_overrides[get_current_admin] = lambda: "admin-uuid"
    listed = client.get("/api/backend/admin/messages")
    assert listed.status_code == 200
    assert len(listed.json()) == 1
    assert listed.json()[0]["email"] == "amina@company.com"

    patched = client.patch(f"/api/backend/admin/messages/{msg_id}", json={"status": "replied"})
    assert patched.status_code == 200
    assert patched.json()["status"] == "replied"

    deleted = client.delete(f"/api/backend/admin/messages/{msg_id}")
    assert deleted.status_code == 204
    assert client.get("/api/backend/admin/messages").json() == []


def test_contact_returns_503_when_all_channels_fail(monkeypatch):
    monkeypatch.setattr(contact, "_send_via_resend", lambda _payload: False)
    monkeypatch.setattr(contact, "_send_via_formsubmit", lambda _payload: (False, False))
    app.dependency_overrides[get_supabase] = lambda: BrokenSupabase()
    down = TestClient(app).post(
        "/api/backend/contact",
        json={
            "name": "Test User",
            "email": "test@example.com",
            "subject": "Hello",
            "message": "Testing honest failure response when offline.",
        },
    )
    assert down.status_code == 503


def test_engagement_comments_reviews_and_analytics():
    from app.routers import analytics as analytics_router, engagement as engagement_router

    engagement_router._RATE_WINDOWS.clear()
    analytics_router._RATE_WINDOWS.clear()

    fake = FakeSupabase({})
    app.dependency_overrides[get_supabase] = lambda: fake
    client = TestClient(app)

    # Toggle site-wide star reaction on and back off
    r1 = client.post(
        "/api/backend/engagement/reactions",
        json={"reaction": "star", "visitor_id": "visitor-abc-123456"},
    )
    assert r1.status_code == 200
    assert r1.json()["active"] is True
    assert r1.json()["counts"]["star"] == 1

    r2 = client.post(
        "/api/backend/engagement/reactions",
        json={"reaction": "star", "visitor_id": "visitor-abc-123456"},
    )
    assert r2.status_code == 200
    assert r2.json()["active"] is False
    assert r2.json()["counts"]["star"] == 0

    # Post public guestbook comment + reply
    c1 = client.post(
        "/api/backend/engagement/comments",
        json={"author_name": "Rafiq", "author_role": "HR", "body": "Great portfolio presentation!"},
    )
    assert c1.status_code == 201
    cid = c1.json()["id"]

    c_reply = client.post(
        "/api/backend/engagement/comments",
        json={"parent_id": cid, "author_name": "Sourav", "body": "Thank you very much!"},
    )
    assert c_reply.status_code == 201
    assert c_reply.json()["parent_id"] == cid

    listed_comments = client.get("/api/backend/engagement/comments").json()
    assert len(listed_comments) == 2

    # Post star review & check summary avg
    rev = client.post(
        "/api/backend/engagement/reviews",
        json={"reviewer_name": "Nadia", "rating": 5, "body": "Clear analysis and fast communication."},
    )
    assert rev.status_code == 201
    rev_id = rev.json()["id"]

    summary = client.get("/api/backend/engagement/summary").json()
    assert summary["comment_count"] == 2
    assert summary["review_count"] == 1
    assert summary["avg_rating"] == 5.0

    # Ingest cookie-less analytics events
    ev1 = client.post(
        "/api/backend/analytics/event",
        json={
            "session_id": "sess-hr-00112233",
            "event_type": "page_view",
            "path": "/work/break-even-analysis?ref=hr-acme",
            "page_title": "Break-Even Analysis",
            "ref_tag": "hr-acme",
            "referrer": "https://www.linkedin.com/feed/",
            "device_type": "desktop",
        },
        headers={"user-agent": "Mozilla/5.0 Chrome/120", "x-vercel-ip-country": "BD"},
    )
    assert ev1.status_code == 204

    ev2 = client.post(
        "/api/backend/analytics/event",
        content='{"session_id":"sess-hr-00112233","event_type":"engagement","path":"/work/break-even-analysis","duration_seconds":48,"scroll_pct":85}',
        headers={"content-type": "text/plain", "user-agent": "Mozilla/5.0 Chrome/120"},
    )
    assert ev2.status_code == 204

    ev3 = client.post(
        "/api/backend/analytics/event",
        json={
            "session_id": "sess-hr-00112233",
            "event_type": "click",
            "path": "/work/break-even-analysis",
            "ref_tag": "hr-acme",
            "target_label": "Hire Me",
        },
        headers={"user-agent": "Mozilla/5.0 Chrome/120"},
    )
    assert ev3.status_code == 204

    # Admin routes require auth
    assert client.get("/api/backend/admin/comments").status_code == 401
    assert client.get("/api/backend/admin/analytics/summary").status_code == 401

    app.dependency_overrides[get_current_admin] = lambda: "admin-uuid"

    analytics_summary = client.get("/api/backend/admin/analytics/summary?days=30")
    assert analytics_summary.status_code == 200
    adata = analytics_summary.json()
    assert adata["total_views"] == 1
    assert adata["unique_sessions"] == 1
    assert adata["avg_duration_seconds"] == 48
    assert adata["avg_scroll_pct"] == 85
    assert adata["total_clicks"] == 1
    assert adata["top_sources"][0]["source"] == "ref:hr-acme"
    assert adata["recent_sessions"][0]["country"] == "BD"

    # Hide comment & verify public list filters it out
    mod = client.patch(f"/api/backend/admin/comments/{cid}", json={"status": "hidden"})
    assert mod.status_code == 200
    assert len(client.get("/api/backend/engagement/comments").json()) == 1

    # Delete review & cleanup analytics
    assert client.delete(f"/api/backend/admin/reviews/{rev_id}").status_code == 204
    cleanup = client.delete("/api/backend/admin/analytics/cleanup?older_than_days=30")
    assert cleanup.status_code == 200

