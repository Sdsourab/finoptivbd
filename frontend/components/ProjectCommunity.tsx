"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { MessageSquare, Reply, Star } from "lucide-react";
import {
  createProjectComment,
  createProjectReview,
  getProjectComments,
  getProjectReviews,
} from "@/lib/api";
import type { ProjectComment, ReviewsList } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { EngagementBar } from "./EngagementBar";

export function ProjectCommunity({
  articleId,
  githubUrl,
  title = "Comments & Reviews",
  subtitle = "React, leave a public comment, or rate your experience — no login required.",
}: {
  articleId?: string | null;
  githubUrl?: string | null;
  title?: string;
  subtitle?: string;
}) {
  const [tab, setTab] = useState<"comments" | "reviews">("comments");
  const [comments, setComments] = useState<ProjectComment[]>([]);
  const [reviews, setReviews] = useState<ReviewsList>({ items: [], count: 0, avg_rating: null });
  const [loading, setLoading] = useState(true);

  // Comment composer state
  const [replyTo, setReplyTo] = useState<ProjectComment | null>(null);
  const [cName, setCName] = useState("");
  const [cRole, setCRole] = useState("");
  const [cBody, setCBody] = useState("");
  const [cWebsite, setCWebsite] = useState("");
  const [cBusy, setCBusy] = useState(false);
  const [cError, setCError] = useState<string | null>(null);
  const [cDone, setCDone] = useState(false);

  // Review composer state
  const [rName, setRName] = useState("");
  const [rRole, setRRole] = useState("");
  const [rRating, setRRating] = useState(5);
  const [rBody, setRBody] = useState("");
  const [rWebsite, setRWebsite] = useState("");
  const [rBusy, setRBusy] = useState(false);
  const [rError, setRError] = useState<string | null>(null);
  const [rDone, setRDone] = useState(false);

  const loadAll = useCallback(() => {
    setLoading(true);
    Promise.all([
      getProjectComments(articleId ?? null).catch(() => [] as ProjectComment[]),
      getProjectReviews(articleId ?? null).catch(() => ({
        items: [],
        count: 0,
        avg_rating: null,
      })),
    ])
      .then(([cData, rData]) => {
        setComments(cData);
        setReviews(rData);
      })
      .finally(() => setLoading(false));
  }, [articleId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const { topLevel, repliesByParent } = useMemo(() => {
    const top: ProjectComment[] = [];
    const map: Record<string, ProjectComment[]> = {};
    for (const c of comments) {
      if (c.parent_id) {
        map[c.parent_id] = map[c.parent_id] || [];
        map[c.parent_id].push(c);
      } else {
        top.push(c);
      }
    }
    return { topLevel: top, repliesByParent: map };
  }, [comments]);

  async function submitComment(e: React.FormEvent) {
    e.preventDefault();
    setCError(null);
    setCDone(false);
    setCBusy(true);
    try {
      const created = await createProjectComment({
        article_id: articleId ?? null,
        parent_id: replyTo?.id ?? null,
        author_name: cName.trim(),
        author_role: cRole.trim() || undefined,
        body: cBody.trim(),
        website: cWebsite,
      });
      setComments((prev) => [...prev, created]);
      setCName("");
      setCRole("");
      setCBody("");
      setReplyTo(null);
      setCDone(true);
    } catch (err) {
      setCError(err instanceof Error ? err.message : "Could not post comment right now.");
    } finally {
      setCBusy(false);
    }
  }

  async function submitReview(e: React.FormEvent) {
    e.preventDefault();
    setRError(null);
    setRDone(false);
    setRBusy(true);
    try {
      const created = await createProjectReview({
        article_id: articleId ?? null,
        reviewer_name: rName.trim(),
        reviewer_role: rRole.trim() || undefined,
        rating: rRating,
        body: rBody.trim(),
        website: rWebsite,
      });
      setReviews((prev) => {
        const items = [created, ...prev.items];
        const count = items.length;
        const avg = Math.round((items.reduce((acc, r) => acc + r.rating, 0) / count) * 100) / 100;
        return { items, count, avg_rating: avg };
      });
      setRName("");
      setRRole("");
      setRBody("");
      setRRating(5);
      setRDone(true);
    } catch (err) {
      setRError(err instanceof Error ? err.message : "Could not post review right now.");
    } finally {
      setRBusy(false);
    }
  }

  const inputClass =
    "mt-1 w-full rounded-xl border border-white/12 bg-[#041814] px-3.5 py-2.5 text-small text-white placeholder:text-text-muted/65 focus:border-lime-accent/60 focus:outline-none";

  return (
    <section className="space-y-6">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-lime-accent">
          Community
        </p>
        <h2 className="mt-2 font-display text-display-3 font-semibold text-white">{title}</h2>
        <p className="mt-2 text-small text-text-secondary">{subtitle}</p>
      </div>

      <EngagementBar articleId={articleId} githubUrl={githubUrl} />

      <div className="rounded-3xl border border-white/10 bg-[#06241E]/80 p-5 md:p-7">
        {/* Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTab("comments")}
              className={[
                "inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-small font-medium transition-colors",
                tab === "comments"
                  ? "border-lime-accent/55 bg-lime-accent/15 text-lime-accent"
                  : "border-white/10 text-text-secondary hover:border-white/25 hover:text-white",
              ].join(" ")}
            >
              <MessageSquare size={14} aria-hidden />
              Comments
              <span className="font-mono text-[11px] tabular-nums opacity-85">
                ({comments.length})
              </span>
            </button>
            <button
              type="button"
              onClick={() => setTab("reviews")}
              className={[
                "inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-small font-medium transition-colors",
                tab === "reviews"
                  ? "border-lime-accent/55 bg-lime-accent/15 text-lime-accent"
                  : "border-white/10 text-text-secondary hover:border-white/25 hover:text-white",
              ].join(" ")}
            >
              <Star size={14} aria-hidden />
              Reviews
              <span className="font-mono text-[11px] tabular-nums opacity-85">
                ({reviews.count})
              </span>
            </button>
          </div>

          {reviews.avg_rating !== null && (
            <div className="inline-flex items-center gap-1.5 text-small text-white">
              <Star size={15} className="fill-lime-accent text-lime-accent" aria-hidden />
              <span className="font-semibold tabular-nums">{reviews.avg_rating.toFixed(1)}</span>
              <span className="text-caption text-text-muted">/ 5.0 average</span>
            </div>
          )}
        </div>

        {/* Comments Tab */}
        {tab === "comments" && (
          <div className="mt-6 space-y-6">
            <form onSubmit={submitComment} className="space-y-3 rounded-2xl border border-white/[0.08] bg-[#041814]/55 p-4 md:p-5">
              {replyTo && (
                <div className="flex items-center justify-between gap-2 rounded-lg border border-lime-accent/25 bg-lime-accent/10 px-3 py-1.5 text-caption text-lime-accent">
                  <span>Replying to {replyTo.author_name}</span>
                  <button
                    type="button"
                    onClick={() => setReplyTo(null)}
                    className="underline hover:text-white"
                  >
                    Cancel
                  </button>
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-caption text-text-secondary">
                  Name *
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={cName}
                    onChange={(e) => setCName(e.target.value)}
                    placeholder="Your name"
                    className={inputClass}
                  />
                </label>
                <label className="block text-caption text-text-secondary">
                  Role / Company (optional)
                  <input
                    type="text"
                    maxLength={80}
                    value={cRole}
                    onChange={(e) => setCRole(e.target.value)}
                    placeholder="e.g. Founder, Data Lead, HR"
                    className={inputClass}
                  />
                </label>
              </div>

              <label className="block text-caption text-text-secondary">
                Comment *
                <textarea
                  required
                  minLength={2}
                  maxLength={1500}
                  rows={3}
                  value={cBody}
                  onChange={(e) => setCBody(e.target.value)}
                  placeholder="Share thoughts, questions, or feedback in English or Bangla…"
                  className={inputClass + " resize-y leading-relaxed"}
                />
              </label>

              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={cWebsite}
                onChange={(e) => setCWebsite(e.target.value)}
                aria-hidden="true"
                className="hidden"
              />

              {cError && <p className="text-caption text-error">{cError}</p>}
              {cDone && (
                <p className="text-caption text-lime-accent">Comment posted — thank you!</p>
              )}

              <button
                type="submit"
                disabled={cBusy}
                data-track="Post Comment"
                className="inline-flex h-10 items-center justify-center rounded-xl bg-lime-accent px-5 text-small font-semibold text-[#041814] transition-colors hover:bg-lime-accent-hover disabled:opacity-65"
              >
                {cBusy ? "Posting…" : replyTo ? "Post reply" : "Post comment"}
              </button>
            </form>

            {loading ? (
              <p className="text-small text-text-muted">Loading comments…</p>
            ) : topLevel.length === 0 ? (
              <p className="text-small text-text-muted">
                No comments yet. Be the first to share a note!
              </p>
            ) : (
              <div className="space-y-4">
                {topLevel.map((comment) => (
                  <div
                    key={comment.id}
                    className="rounded-2xl border border-white/[0.08] bg-[#041814]/45 p-4 md:p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-medium text-white">{comment.author_name}</span>
                        {comment.author_role && (
                          <span className="ml-2 text-caption text-lime-accent/85">
                            {comment.author_role}
                          </span>
                        )}
                      </div>
                      <span className="text-caption text-text-muted">
                        {formatDate(comment.created_at)}
                      </span>
                    </div>
                    <p className="mt-2 whitespace-pre-wrap text-small leading-relaxed text-text-secondary">
                      {comment.body}
                    </p>
                    <button
                      type="button"
                      onClick={() => setReplyTo(comment)}
                      className="mt-2.5 inline-flex items-center gap-1 text-caption text-text-muted hover:text-lime-accent"
                    >
                      <Reply size={12} aria-hidden />
                      Reply
                    </button>

                    {(repliesByParent[comment.id] || []).length > 0 && (
                      <div className="mt-3 space-y-2.5 border-l-2 border-lime-accent/25 pl-4">
                        {repliesByParent[comment.id].map((reply) => (
                          <div key={reply.id} className="rounded-xl bg-white/[0.02] p-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <span className="text-small font-medium text-white">
                                  {reply.author_name}
                                </span>
                                {reply.author_role && (
                                  <span className="ml-2 text-[11px] text-lime-accent/80">
                                    {reply.author_role}
                                  </span>
                                )}
                              </div>
                              <span className="text-[11px] text-text-muted">
                                {formatDate(reply.created_at)}
                              </span>
                            </div>
                            <p className="mt-1 whitespace-pre-wrap text-caption leading-relaxed text-text-secondary">
                              {reply.body}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Reviews Tab */}
        {tab === "reviews" && (
          <div className="mt-6 space-y-6">
            <form onSubmit={submitReview} className="space-y-3 rounded-2xl border border-white/[0.08] bg-[#041814]/55 p-4 md:p-5">
              <div>
                <span className="block text-caption text-text-secondary">Your rating *</span>
                <div className="mt-1.5 flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setRRating(value)}
                      aria-label={`${value} star${value > 1 ? "s" : ""}`}
                      className="rounded-lg p-1 transition-transform hover:scale-110"
                    >
                      <Star
                        size={22}
                        className={
                          value <= rRating
                            ? "fill-lime-accent text-lime-accent"
                            : "text-white/25"
                        }
                      />
                    </button>
                  ))}
                  <span className="ml-2 font-mono text-caption text-lime-accent">
                    {rRating}/5
                  </span>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-caption text-text-secondary">
                  Name *
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={rName}
                    onChange={(e) => setRName(e.target.value)}
                    placeholder="Your name"
                    className={inputClass}
                  />
                </label>
                <label className="block text-caption text-text-secondary">
                  Role / Company (optional)
                  <input
                    type="text"
                    maxLength={100}
                    value={rRole}
                    onChange={(e) => setRRole(e.target.value)}
                    placeholder="e.g. Client, Manager, Reader"
                    className={inputClass}
                  />
                </label>
              </div>

              <label className="block text-caption text-text-secondary">
                Short review *
                <textarea
                  required
                  minLength={5}
                  maxLength={1200}
                  rows={3}
                  value={rBody}
                  onChange={(e) => setRBody(e.target.value)}
                  placeholder="How helpful was this project or working with Finoptiv?"
                  className={inputClass + " resize-y leading-relaxed"}
                />
              </label>

              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={rWebsite}
                onChange={(e) => setRWebsite(e.target.value)}
                aria-hidden="true"
                className="hidden"
              />

              {rError && <p className="text-caption text-error">{rError}</p>}
              {rDone && (
                <p className="text-caption text-lime-accent">
                  Review submitted — thank you for your feedback!
                </p>
              )}

              <button
                type="submit"
                disabled={rBusy}
                data-track="Submit Review"
                className="inline-flex h-10 items-center justify-center rounded-xl bg-lime-accent px-5 text-small font-semibold text-[#041814] transition-colors hover:bg-lime-accent-hover disabled:opacity-65"
              >
                {rBusy ? "Submitting…" : "Submit review"}
              </button>
            </form>

            {loading ? (
              <p className="text-small text-text-muted">Loading reviews…</p>
            ) : reviews.items.length === 0 ? (
              <p className="text-small text-text-muted">
                No reviews yet. Share the first rating!
              </p>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {reviews.items.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-2xl border border-white/[0.08] bg-[#041814]/45 p-4 md:p-5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star
                            key={n}
                            size={13}
                            className={
                              n <= rev.rating
                                ? "fill-lime-accent text-lime-accent"
                                : "text-white/20"
                            }
                            aria-hidden
                          />
                        ))}
                      </div>
                      <span className="text-[11px] text-text-muted">
                        {formatDate(rev.created_at)}
                      </span>
                    </div>
                    <p className="mt-3 whitespace-pre-wrap text-small leading-relaxed text-text-secondary">
                      {rev.body}
                    </p>
                    <p className="mt-3 text-caption">
                      <strong className="font-medium text-white">{rev.reviewer_name}</strong>
                      {rev.reviewer_role && (
                        <span className="text-text-muted"> · {rev.reviewer_role}</span>
                      )}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
