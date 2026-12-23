"use client";

import { useEffect, useState } from "react";
import { ExternalLink, Heart, Lightbulb, Rocket, Star, ThumbsUp } from "lucide-react";
import { getEngagementSummary, getGitHubStars, toggleReaction } from "@/lib/api";
import type { EngagementSummary, GitHubStars, ReactionType } from "@/lib/types";

const VISITOR_KEY = "finoptiv_visitor_id";

function getOrCreateVisitorId(): string {
  if (typeof window === "undefined") return "";
  try {
    let existing = window.localStorage.getItem(VISITOR_KEY);
    if (!existing || existing.length < 16) {
      existing =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `v_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
      window.localStorage.setItem(VISITOR_KEY, existing);
    }
    return existing;
  } catch {
    return "";
  }
}

const REACTION_META: {
  key: ReactionType;
  label: string;
  Icon: typeof Star;
  primary?: boolean;
}[] = [
  { key: "star", label: "Star", Icon: Star, primary: true },
  { key: "like", label: "Helpful", Icon: ThumbsUp },
  { key: "love", label: "Love", Icon: Heart },
  { key: "insightful", label: "Insightful", Icon: Lightbulb },
  { key: "rocket", label: "Great work", Icon: Rocket },
];

export function EngagementBar({
  articleId,
  githubUrl,
  compact = false,
}: {
  articleId?: string | null;
  githubUrl?: string | null;
  compact?: boolean;
}) {
  const [summary, setSummary] = useState<EngagementSummary | null>(null);
  const [gh, setGh] = useState<GitHubStars | null>(null);
  const [busy, setBusy] = useState<ReactionType | null>(null);
  const [visitorId, setVisitorId] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const vid = getOrCreateVisitorId();
    setVisitorId(vid);
    getEngagementSummary(articleId ?? null, vid || undefined)
      .then(setSummary)
      .catch(() => {});
  }, [articleId]);

  useEffect(() => {
    if (!githubUrl) {
      setGh(null);
      return;
    }
    getGitHubStars(githubUrl)
      .then(setGh)
      .catch(() => {});
  }, [githubUrl]);

  async function handleReact(reaction: ReactionType) {
    const vid = visitorId || getOrCreateVisitorId();
    if (!vid || busy) return;
    setVisitorId(vid);
    setBusy(reaction);
    setError(null);
    try {
      const res = await toggleReaction({
        article_id: articleId ?? null,
        reaction,
        visitor_id: vid,
      });
      setSummary((prev) => ({
        counts: res.counts,
        viewer_reactions: res.viewer_reactions,
        comment_count: prev?.comment_count ?? 0,
        review_count: prev?.review_count ?? 0,
        avg_rating: prev?.avg_rating ?? null,
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save reaction right now.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div
      className={
        compact
          ? "flex flex-wrap items-center gap-2"
          : "rounded-2xl border border-white/10 bg-[#06241E]/85 p-4 md:p-5"
      }
    >
      {!compact && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-lime-accent/90">
            React &amp; appreciate — no account required
          </p>
          {summary?.avg_rating !== null && summary?.avg_rating !== undefined && (
            <span className="inline-flex items-center gap-1 rounded-full border border-lime-accent/30 bg-lime-accent/10 px-2.5 py-0.5 font-mono text-[11px] text-lime-accent tabular-nums">
              <Star size={11} className="fill-lime-accent" aria-hidden />
              {summary.avg_rating.toFixed(1)} ({summary.review_count})
            </span>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        {REACTION_META.map(({ key, label, Icon, primary }) => {
          const active = summary?.viewer_reactions.includes(key) ?? false;
          const count = summary?.counts[key] ?? 0;
          return (
            <button
              key={key}
              type="button"
              disabled={busy === key}
              aria-pressed={active}
              data-track={`React: ${label}`}
              onClick={() => handleReact(key)}
              className={[
                "inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-caption font-medium transition-all active:scale-95 disabled:opacity-60",
                active
                  ? primary
                    ? "border-lime-accent bg-lime-accent text-[#041814]"
                    : "border-lime-accent/60 bg-lime-accent/15 text-lime-accent"
                  : primary
                    ? "border-lime-accent/35 bg-lime-accent/10 text-lime-accent hover:bg-lime-accent/20"
                    : "border-white/12 bg-white/[0.03] text-text-secondary hover:border-white/25 hover:text-white",
              ].join(" ")}
            >
              <Icon
                size={14}
                className={key === "star" && active ? "fill-[#041814]" : key === "love" && active ? "fill-lime-accent" : ""}
                aria-hidden
              />
              <span>{label}</span>
              <span className="font-mono text-[11px] tabular-nums opacity-85">{count}</span>
            </button>
          );
        })}

        {githubUrl && (
          <a
            href={gh?.url || githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-track="GitHub Star Link"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#041814] px-3 py-2 text-caption font-medium text-white transition-colors hover:border-lime-accent/45 hover:text-lime-accent"
            title="GitHub requires your own GitHub sign-in to add an official repository star"
          >
            <Star size={13} className="text-lime-accent" aria-hidden />
            <span>
              {gh?.stars !== null && gh?.stars !== undefined
                ? `GitHub ★ ${gh.stars}`
                : "Star on GitHub"}
            </span>
            <ExternalLink size={11} aria-hidden />
          </a>
        )}
      </div>

      {githubUrl && !compact && (
        <p className="mt-2.5 text-[11px] text-text-muted">
          No account needed to star or react directly on Finoptiv. GitHub requires your own GitHub
          login for an official repository star.
        </p>
      )}
      {error && <p className="mt-2 text-caption text-error">{error}</p>}
    </div>
  );
}
