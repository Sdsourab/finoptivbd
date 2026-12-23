"use client";

import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { adminApi } from "@/lib/adminApi";
import type { ModerationStatus, ProjectComment, ProjectReview } from "@/lib/types";
import { formatDate } from "@/lib/utils";

const STATUS_BADGE: Record<ModerationStatus, string> = {
  approved: "border-emerald-green/40 bg-emerald-green/15 text-success",
  pending: "border-warning/40 bg-warning/10 text-warning",
  hidden: "border-error/35 bg-error/10 text-error",
};

export function CommunityAdmin() {
  const [tab, setTab] = useState<"comments" | "reviews">("comments");
  const [comments, setComments] = useState<ProjectComment[]>([]);
  const [reviews, setReviews] = useState<ProjectReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  function load() {
    setLoading(true);
    setError(null);
    Promise.all([adminApi.listComments(), adminApi.listReviews()])
      .then(([c, r]) => {
        setComments(c);
        setReviews(r);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load community data."))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function moderateComment(id: string, status: ModerationStatus) {
    setBusyId(id);
    setError(null);
    try {
      const updated = await adminApi.moderateComment(id, status);
      setComments((prev) => prev.map((c) => (c.id === id ? updated : c)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update comment.");
    } finally {
      setBusyId(null);
    }
  }

  async function deleteComment(id: string) {
    if (!confirm("Delete this comment permanently?")) return;
    setBusyId(id);
    try {
      await adminApi.deleteComment(id);
      setComments((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete comment.");
    } finally {
      setBusyId(null);
    }
  }

  async function moderateReview(id: string, status: ModerationStatus) {
    setBusyId(id);
    setError(null);
    try {
      const updated = await adminApi.moderateReview(id, status);
      setReviews((prev) => prev.map((r) => (r.id === id ? updated : r)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update review.");
    } finally {
      setBusyId(null);
    }
  }

  async function deleteReview(id: string) {
    if (!confirm("Delete this review permanently?")) return;
    setBusyId(id);
    try {
      await adminApi.deleteReview(id);
      setReviews((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete review.");
    } finally {
      setBusyId(null);
    }
  }

  if (loading) return <p className="text-small text-text-muted">Loading comments &amp; reviews…</p>;

  return (
    <div className="space-y-5">
      {error && (
        <div className="rounded-xl border border-error/30 bg-error/10 px-4 py-3 text-small text-error">
          {error}
        </div>
      )}

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setTab("comments")}
          className={`rounded-xl border px-4 py-2 text-small font-medium ${
            tab === "comments"
              ? "border-lime-accent/55 bg-lime-accent/15 text-lime-accent"
              : "border-white/12 text-text-secondary hover:text-white"
          }`}
        >
          Comments ({comments.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("reviews")}
          className={`rounded-xl border px-4 py-2 text-small font-medium ${
            tab === "reviews"
              ? "border-lime-accent/55 bg-lime-accent/15 text-lime-accent"
              : "border-white/12 text-text-secondary hover:text-white"
          }`}
        >
          Reviews ({reviews.length})
        </button>
      </div>

      {tab === "comments" && (
        <div className="space-y-4">
          {comments.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-bg-card p-8 text-small text-text-muted">
              No comments yet.
            </div>
          ) : (
            comments.map((c) => (
              <article key={c.id} className="rounded-2xl border border-white/10 bg-bg-card p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase ${STATUS_BADGE[c.status]}`}>
                        {c.status}
                      </span>
                      <span className="font-mono text-[11px] text-text-muted">
                        {c.article_id ? "Project comment" : "Public guestbook"}
                      </span>
                      <span className="text-caption text-text-muted">{formatDate(c.created_at)}</span>
                    </div>
                    <p className="mt-2 font-medium text-white">
                      {c.author_name}
                      {c.author_role && <span className="ml-2 text-caption text-lime-accent/85">{c.author_role}</span>}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 text-caption">
                    {(["approved", "hidden"] as ModerationStatus[]).map((st) => (
                      <button
                        key={st}
                        type="button"
                        disabled={busyId === c.id || c.status === st}
                        onClick={() => moderateComment(c.id, st)}
                        className="rounded-lg border border-white/12 px-2.5 py-1 capitalize text-text-secondary hover:border-lime-accent/40 hover:text-white disabled:opacity-40"
                      >
                        {st === "approved" ? "Show" : "Hide"}
                      </button>
                    ))}
                    <button
                      type="button"
                      disabled={busyId === c.id}
                      onClick={() => deleteComment(c.id)}
                      className="rounded-lg border border-error/25 px-2.5 py-1 text-error hover:bg-error/10 disabled:opacity-40"
                    >
                      Delete
                    </button>
                  </div>
                </div>
                <p className="mt-3 whitespace-pre-wrap text-small text-text-secondary">{c.body}</p>
              </article>
            ))
          )}
        </div>
      )}

      {tab === "reviews" && (
        <div className="space-y-4">
          {reviews.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-bg-card p-8 text-small text-text-muted">
              No reviews yet.
            </div>
          ) : (
            reviews.map((r) => (
              <article key={r.id} className="rounded-2xl border border-white/10 bg-bg-card p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase ${STATUS_BADGE[r.status]}`}>
                        {r.status}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-lime-accent">
                        <Star size={11} className="fill-lime-accent" aria-hidden />
                        {r.rating}/5
                      </span>
                      <span className="font-mono text-[11px] text-text-muted">
                        {r.article_id ? "Project review" : "Overall review"}
                      </span>
                      <span className="text-caption text-text-muted">{formatDate(r.created_at)}</span>
                    </div>
                    <p className="mt-2 font-medium text-white">
                      {r.reviewer_name}
                      {r.reviewer_role && <span className="ml-2 text-caption text-text-muted">{r.reviewer_role}</span>}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 text-caption">
                    {(["approved", "hidden"] as ModerationStatus[]).map((st) => (
                      <button
                        key={st}
                        type="button"
                        disabled={busyId === r.id || r.status === st}
                        onClick={() => moderateReview(r.id, st)}
                        className="rounded-lg border border-white/12 px-2.5 py-1 capitalize text-text-secondary hover:border-lime-accent/40 hover:text-white disabled:opacity-40"
                      >
                        {st === "approved" ? "Show" : "Hide"}
                      </button>
                    ))}
                    <button
                      type="button"
                      disabled={busyId === r.id}
                      onClick={() => deleteReview(r.id)}
                      className="rounded-lg border border-error/25 px-2.5 py-1 text-error hover:bg-error/10 disabled:opacity-40"
                    >
                      Delete
                    </button>
                  </div>
                </div>
                <p className="mt-3 whitespace-pre-wrap text-small text-text-secondary">{r.body}</p>
              </article>
            ))
          )}
        </div>
      )}
    </div>
  );
}
