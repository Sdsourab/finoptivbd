import { extractErrorMessage } from "./api";
import { supabase } from "./supabaseClient";
import type {
  AnalyticsSummary,
  Article,
  ContactMessage,
  GalleryItem,
  MessageStatus,
  ModerationStatus,
  Prediction,
  ProjectComment,
  ProjectReview,
  Service,
} from "./types";

const API_ORIGIN = process.env.NEXT_PUBLIC_API_URL || "";
const API_BASE = `${API_ORIGIN}/api/backend`;

async function authedFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error("Not authenticated. Please sign in again.");

  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(init?.headers || {}),
    },
    cache: "no-store",
  });

  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new Error(extractErrorMessage(body, `Request failed: ${res.status}`));
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export const adminApi = {
  listArticles: () => authedFetch<Article[]>("/admin/articles"),
  getArticle: (id: string) => authedFetch<Article>(`/admin/articles/${encodeURIComponent(id)}`),
  createArticle: (payload: Record<string, unknown>) =>
    authedFetch<Article>("/admin/articles", { method: "POST", body: JSON.stringify(payload) }),
  updateArticle: (id: string, payload: Record<string, unknown>) =>
    authedFetch<Article>(`/admin/articles/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  replaceArticleStats: (id: string, stats: { label: string; value: string; sort_order: number }[]) =>
    authedFetch<Article>(`/admin/articles/${encodeURIComponent(id)}/stats`, {
      method: "PUT",
      body: JSON.stringify({ stats }),
    }),
  deleteArticle: (id: string) =>
    authedFetch<void>(`/admin/articles/${encodeURIComponent(id)}`, { method: "DELETE" }),

  listPredictions: () => authedFetch<Prediction[]>("/admin/predictions"),
  createPrediction: (payload: { claim: string; predicted_value: string; article_id?: string | null }) =>
    authedFetch<Prediction>("/admin/predictions", { method: "POST", body: JSON.stringify(payload) }),
  resolvePrediction: (id: string, payload: { actual_value: string; error_pct: number | null }) =>
    authedFetch<Prediction>(`/admin/predictions/${encodeURIComponent(id)}/resolve`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  deletePrediction: (id: string) =>
    authedFetch<void>(`/admin/predictions/${encodeURIComponent(id)}`, { method: "DELETE" }),

  listServices: () => authedFetch<Service[]>("/admin/services"),
  createService: (payload: Record<string, unknown>) =>
    authedFetch<Service>("/admin/services", { method: "POST", body: JSON.stringify(payload) }),
  updateService: (id: string, payload: Record<string, unknown>) =>
    authedFetch<Service>(`/admin/services/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  deleteService: (id: string) =>
    authedFetch<void>(`/admin/services/${encodeURIComponent(id)}`, { method: "DELETE" }),

  listGallery: () => authedFetch<GalleryItem[]>("/admin/gallery"),
  createGalleryItem: (payload: Record<string, unknown>) =>
    authedFetch<GalleryItem>("/admin/gallery", { method: "POST", body: JSON.stringify(payload) }),
  updateGalleryItem: (id: string, payload: Record<string, unknown>) =>
    authedFetch<GalleryItem>(`/admin/gallery/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  deleteGalleryItem: (id: string) =>
    authedFetch<void>(`/admin/gallery/${encodeURIComponent(id)}`, { method: "DELETE" }),

  listMessages: () => authedFetch<ContactMessage[]>("/admin/messages"),
  updateMessageStatus: (id: string, status: MessageStatus) =>
    authedFetch<ContactMessage>(`/admin/messages/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
  deleteMessage: (id: string) =>
    authedFetch<void>(`/admin/messages/${encodeURIComponent(id)}`, { method: "DELETE" }),

  listComments: () => authedFetch<ProjectComment[]>("/admin/comments"),
  moderateComment: (id: string, status: ModerationStatus) =>
    authedFetch<ProjectComment>(`/admin/comments/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
  deleteComment: (id: string) =>
    authedFetch<void>(`/admin/comments/${encodeURIComponent(id)}`, { method: "DELETE" }),

  listReviews: () => authedFetch<ProjectReview[]>("/admin/reviews"),
  moderateReview: (id: string, status: ModerationStatus) =>
    authedFetch<ProjectReview>(`/admin/reviews/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
  deleteReview: (id: string) =>
    authedFetch<void>(`/admin/reviews/${encodeURIComponent(id)}`, { method: "DELETE" }),

  getAnalyticsSummary: (days = 30) =>
    authedFetch<AnalyticsSummary>(`/admin/analytics/summary?days=${days}`),
  cleanupAnalytics: (olderThanDays = 90) =>
    authedFetch<{ deleted: number; cutoff: string }>(
      `/admin/analytics/cleanup?older_than_days=${olderThanDays}`,
      { method: "DELETE" },
    ),
};
