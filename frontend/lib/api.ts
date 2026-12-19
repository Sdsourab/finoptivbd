import type {
  Article,
  Category,
  ContentType,
  GalleryItem,
  Methodology,
  PipelineRun,
  Prediction,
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

function apiBase(): string {
  // Browser: same-origin public route.
  if (typeof window !== "undefined") return "/api/backend";

  // Server Components: use Vercel's private service binding first.
  const backendBase =
    process.env.BACKEND_URL ||
    process.env.API_INTERNAL_URL ||
    process.env.NEXT_PUBLIC_API_URL;

  if (backendBase) {
    const trimmed = backendBase.replace(/\/+$/, "");
    return trimmed.endsWith("/api/backend")
      ? trimmed
      : trimmed + "/api/backend";
  }

  const origin =
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL.replace(/^https?:\/\//, "")
      : process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  return origin.replace(/\/$/, "") + "/api/backend";
}

async function apiFetch<T>(path: string): Promise<T> {
  const url = apiBase() + path;

  try {
    const res = await fetch(url, {
      next: { revalidate: 15 },
    });

    if (!res.ok) {
      const body = await res.text().catch(() => "");
      let detail = "";

      if (body) {
        try {
          const parsed = JSON.parse(body) as { detail?: string };
          detail = parsed.detail || "";
        } catch {
          // Keep HTTP status as the useful diagnostic.
        }
      }

      const message = detail || "API " + path + " failed with status " + res.status;

      console.error("[Finoptiv API]", {
        path,
        url,
        status: res.status,
        message,
      });

      throw new ApiError(path, res.status, message);
    }

    return (await res.json()) as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;

    console.error("[Finoptiv API] request failed", {
      path,
      url,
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
}) {
  const qs = new URLSearchParams();

  if (params?.content_type) qs.set("content_type", params.content_type);
  if (params?.category) qs.set("category", params.category);
  if (params?.methodology) qs.set("methodology", params.methodology);
  if (params?.page) qs.set("page", String(params.page));

  const query = qs.toString();

  return apiFetch<Article[]>("/articles" + (query ? "?" + query : ""));
}

function normalizeRouteSlug(value: string): string {
  let decoded = value;
  // Next.js can provide an already-percent-encoded dynamic segment when the
  // original slug contains spaces, &, unicode, etc. Decode once before
  // encoding for the backend request so we never double-encode a slug.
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
  return apiFetch<Article>(
    "/articles/" + encodeURIComponent(normalizeRouteSlug(slug)),
  );
}

export function getRelatedArticles(slug: string) {
  return apiFetch<Article[]>(
    "/articles/" +
      encodeURIComponent(normalizeRouteSlug(slug)) +
      "/related",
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

export function searchArticles(q: string) {
  const query = q.trim();

  if (query.length < 2) return Promise.resolve<Article[]>([]);

  return apiFetch<Article[]>("/search?q=" + encodeURIComponent(query));
}

export async function requestDownload(
  articleId: string,
  email: string,
): Promise<void> {
  const res = await fetch(apiBase() + "/download-requests", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      article_id: articleId,
      requester_email: email,
    }),
  });

  if (!res.ok) {
    const body = await res.json().catch(
      () => ({}) as { detail?: string },
    );

    throw new ApiError(
      "/download-requests",
      res.status,
      body.detail || "Request failed.",
    );
  }
}
