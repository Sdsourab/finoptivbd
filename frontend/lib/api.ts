import type {
  Article,
  Category,
  ContactSubmitResult,
  ContentType,
  EngagementSummary,
  GalleryItem,
  GitHubStars,
  InquiryType,
  Methodology,
  PipelineRun,
  Prediction,
  ProjectComment,
  ProjectReview,
  ReactionToggleResult,
  ReactionType,
  ReviewsList,
  Service,
} from "./types";

export class ApiError extends Error {
  readonly status: number;
  readonly path: string;

  constructor(path: string, status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.path = path;
  }
}

export function extractErrorMessage(body: unknown, fallback: string): string {
  if (!body || typeof body !== "object") return fallback;
  const detail = (body as { detail?: unknown }).detail;
  if (typeof detail === "string" && detail.trim()) return detail;
  if (Array.isArray(detail)) {
    const messages = detail
      .map((entry) => {
        if (typeof entry === "string") return entry;
        if (entry && typeof entry === "object" && "msg" in entry) {
          const loc = Array.isArray((entry as { loc?: unknown }).loc)
            ? (entry as { loc: unknown[] }).loc.filter((part) => part !== "body").join(".")
            : "";
          const msg = String((entry as { msg: unknown }).msg);
          return loc ? `${loc}: ${msg}` : msg;
        }
        return "";
      })
      .filter(Boolean);
    if (messages.length > 0) return messages.join("; ");
  }
  return fallback;
}

function apiBase(): string {
  if (typeof window !== "undefined") return "/api/backend";

  const backendBase =
    process.env.BACKEND_URL ||
    process.env.API_INTERNAL_URL ||
    process.env.NEXT_PUBLIC_API_URL;

  if (backendBase) {
    const trimmed = backendBase.replace(/\/+$/, "");
    return trimmed.endsWith("/api/backend") ? trimmed : trimmed + "/api/backend";
  }

  const host =
    process.env.VERCEL_ENV === "preview" && process.env.VERCEL_URL
      ? process.env.VERCEL_URL
      : process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;

  const origin = host
    ? "https://" + host.replace(/^https?:\/\//, "")
    : process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  return origin.replace(/\/$/, "") + "/api/backend";
}

async function apiFetch<T>(path: string, init?: { signal?: AbortSignal; revalidate?: number }): Promise<T> {
  const url = apiBase() + path;

  try {
    const res = await fetch(url, {
      signal: init?.signal,
      next: { revalidate: init?.revalidate ?? 60 },
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      let parsed: unknown = null;
      if (text) {
        try {
          parsed = JSON.parse(text);
        } catch {
          // Keep HTTP status fallback
        }
      }
      const message = extractErrorMessage(parsed, `API ${path} failed with status ${res.status}`);
      console.error("[Finoptiv API]", { path, status: res.status, message });
      throw new ApiError(path, res.status, message);
    }

    return (await res.json()) as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error instanceof Error && error.name === "AbortError") throw error;
    console.error("[Finoptiv API] request failed", {
      path,
      error: error instanceof Error ? error.message : String(error),
    });
    throw error;
  }
}

export function getArticles(params?: {
  content_type?: ContentType;
  category?: string;
  methodology?: string;
  page?: number;
  limit?: number;
}) {
  const qs = new URLSearchParams();
  if (params?.content_type) qs.set("content_type", params.content_type);
  if (params?.category) qs.set("category", params.category);
  if (params?.methodology) qs.set("methodology", params.methodology);
  if (params?.page) qs.set("page", String(params.page));
  if (params?.limit) qs.set("limit", String(params.limit));

  const query = qs.toString();
  return apiFetch<Article[]>("/articles" + (query ? "?" + query : ""));
}

export async function getAllPublishedArticles(): Promise<Article[]> {
  const pageSize = 50;
  const collected: Article[] = [];
  for (let page = 1; page <= 20; page += 1) {
    const batch = await getArticles({ page, limit: pageSize });
    collected.push(...batch);
    if (batch.length < pageSize) break;
  }
  return collected;
}

function normalizeRouteSlug(value: string): string {
  let decoded = value;
  for (let i = 0; i < 2; i += 1) {
    try {
      const next = decodeURIComponent(decoded);
      if (next === decoded) break;
      decoded = next;
    } catch {
      break;
    }
  }
  return decoded;
}

export function getArticle(slug: string) {
  return apiFetch<Article>("/articles/" + encodeURIComponent(normalizeRouteSlug(slug)));
}

export function getRelatedArticles(slug: string) {
  return apiFetch<Article[]>(
    "/articles/" + encodeURIComponent(normalizeRouteSlug(slug)) + "/related",
  );
}

export function getCategories() {
  return apiFetch<Category[]>("/categories");
}

export function getMethodologies() {
  return apiFetch<Methodology[]>("/methodologies");
}

export function getServices() {
  return apiFetch<Service[]>("/services");
}

export function getPredictions() {
  return apiFetch<Prediction[]>("/predictions");
}

export function getPipelineStatus() {
  return apiFetch<PipelineRun[]>("/pipeline-status");
}

export function getGallery() {
  return apiFetch<GalleryItem[]>("/gallery");
}

export function searchArticles(q: string, signal?: AbortSignal) {
  const query = q.trim();
  if (query.length < 2) return Promise.resolve<Article[]>([]);
  return apiFetch<Article[]>("/search?q=" + encodeURIComponent(query), { signal });
}

export async function requestDownload(articleId: string, email: string): Promise<void> {
  const res = await fetch(apiBase() + "/download-requests", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      article_id: articleId,
      requester_email: email,
    }),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new ApiError(
      "/download-requests",
      res.status,
      extractErrorMessage(body, "Request failed. Please try again."),
    );
  }
}

export async function submitContactMessage(payload: {
  name: string;
  email: string;
  inquiry_type: InquiryType;
  subject: string;
  message: string;
  page_context?: string;
  timeline?: string;
  website?: string;
}): Promise<ContactSubmitResult> {
  const res = await fetch(apiBase() + "/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new ApiError(
      "/contact",
      res.status,
      extractErrorMessage(body, "Message could not be sent right now. Please try again."),
    );
  }

  return (await res.json()) as ContactSubmitResult;
}

export async function getEngagementSummary(
  articleId?: string | null,
  visitorId?: string,
): Promise<EngagementSummary> {
  const qs = new URLSearchParams();
  if (articleId) qs.set("article_id", articleId);
  if (visitorId) qs.set("visitor_id", visitorId);
  const query = qs.toString();
  const res = await fetch(apiBase() + "/engagement/summary" + (query ? "?" + query : ""), {
    cache: "no-store",
  });
  if (!res.ok) throw new ApiError("/engagement/summary", res.status, "Failed to load engagement");
  return (await res.json()) as EngagementSummary;
}

export async function toggleReaction(payload: {
  article_id?: string | null;
  reaction: ReactionType;
  visitor_id: string;
}): Promise<ReactionToggleResult> {
  const res = await fetch(apiBase() + "/engagement/reactions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new ApiError("/engagement/reactions", res.status, extractErrorMessage(body, "Could not update reaction."));
  }
  return (await res.json()) as ReactionToggleResult;
}

export async function getProjectComments(articleId?: string | null): Promise<ProjectComment[]> {
  const qs = articleId ? `?article_id=${encodeURIComponent(articleId)}` : "";
  const res = await fetch(apiBase() + "/engagement/comments" + qs, { cache: "no-store" });
  if (!res.ok) throw new ApiError("/engagement/comments", res.status, "Failed to load comments");
  return (await res.json()) as ProjectComment[];
}

export async function createProjectComment(payload: {
  article_id?: string | null;
  parent_id?: string | null;
  author_name: string;
  author_role?: string;
  body: string;
  website?: string;
}): Promise<ProjectComment> {
  const res = await fetch(apiBase() + "/engagement/comments", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new ApiError("/engagement/comments", res.status, extractErrorMessage(body, "Failed to post comment."));
  }
  return (await res.json()) as ProjectComment;
}

export async function getProjectReviews(articleId?: string | null): Promise<ReviewsList> {
  const qs = articleId ? `?article_id=${encodeURIComponent(articleId)}` : "";
  const res = await fetch(apiBase() + "/engagement/reviews" + qs, { cache: "no-store" });
  if (!res.ok) throw new ApiError("/engagement/reviews", res.status, "Failed to load reviews");
  return (await res.json()) as ReviewsList;
}

export async function createProjectReview(payload: {
  article_id?: string | null;
  reviewer_name: string;
  reviewer_role?: string;
  rating: number;
  body: string;
  website?: string;
}): Promise<ProjectReview> {
  const res = await fetch(apiBase() + "/engagement/reviews", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new ApiError("/engagement/reviews", res.status, extractErrorMessage(body, "Failed to post review."));
  }
  return (await res.json()) as ProjectReview;
}

export async function getGitHubStars(repoUrl: string): Promise<GitHubStars> {
  const res = await fetch(apiBase() + "/github-stars?repo=" + encodeURIComponent(repoUrl), {
    cache: "no-store",
  });
  if (!res.ok) throw new ApiError("/github-stars", res.status, "Failed to load GitHub stars");
  return (await res.json()) as GitHubStars;
}
