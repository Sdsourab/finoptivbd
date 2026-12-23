"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Copy, Link2, MousePointerClick, Timer, Trash2, Users } from "lucide-react";
import { adminApi } from "@/lib/adminApi";
import type { AnalyticsSummary } from "@/lib/types";
import { SITE_URL } from "@/lib/constants";

function formatDuration(seconds: number): string {
  if (!seconds || seconds < 1) return "0s";
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

export function AnalyticsAdmin() {
  const [days, setDays] = useState(30);
  const [data, setData] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tag, setTag] = useState("hr-company");
  const [copied, setCopied] = useState(false);

  const load = useCallback((rangeDays: number) => {
    setLoading(true);
    setError(null);
    adminApi
      .getAnalyticsSummary(rangeDays)
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load analytics."))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load(days);
  }, [days, load]);

  const refUrl = `${SITE_URL.replace(/\/$/, "")}/?ref=${encodeURIComponent(tag.trim().replace(/\s+/g, "-").toLowerCase() || "linkedin")}`;

  async function copyRefUrl() {
    try {
      await navigator.clipboard.writeText(refUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy tracking link:", refUrl);
    }
  }

  async function handleCleanup() {
    if (!confirm("Delete analytics events older than 90 days to save database space?")) return;
    try {
      const res = await adminApi.cleanupAnalytics(90);
      alert(`Deleted ${res.deleted} old event rows.`);
      load(days);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Cleanup failed.");
    }
  }

  const maxDaily = data?.daily_views.reduce((m, p) => Math.max(m, p.views), 1) || 1;

  return (
    <div className="space-y-8">
      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {[7, 30, 90].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDays(d)}
              className={`rounded-xl border px-3.5 py-1.5 text-caption font-medium ${
                days === d
                  ? "border-lime-accent/55 bg-lime-accent/15 text-lime-accent"
                  : "border-white/12 text-text-secondary hover:text-white"
              }`}
            >
              Last {d}d
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={handleCleanup}
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 px-3 py-1.5 text-caption text-text-muted hover:border-error/40 hover:text-error"
        >
          <Trash2 size={13} aria-hidden />
          Prune &gt;90d logs
        </button>
      </div>

      {/* Shareable HR / Client / LinkedIn Tracking Link Builder */}
      <div className="rounded-2xl border border-lime-accent/25 bg-[#06241E]/85 p-5">
        <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-lime-accent">
          <Link2 size={13} aria-hidden />
          Track specific HR / client / LinkedIn links
        </p>
        <p className="mt-1.5 text-caption text-text-secondary">
          Give each recruiter, client, or CV a tagged link. Their pages visited, active reading time,
          and button clicks appear under Sources &amp; Recent Journeys below (zero cookies or login needed).
        </p>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={tag}
            onChange={(e) => setTag(e.target.value)}
            placeholder="e.g. hr-acmecorp, linkedin, cv-2026"
            className="w-full rounded-xl border border-white/12 bg-[#041814] px-3.5 py-2 text-small text-white sm:max-w-[210px]"
          />
          <input
            type="text"
            readOnly
            value={refUrl}
            className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#041814]/70 px-3.5 py-2 font-mono text-caption text-lime-accent"
          />
          <button
            type="button"
            onClick={copyRefUrl}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-lime-accent px-4 py-2 text-small font-semibold text-[#041814]"
          >
            {copied ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />}
            {copied ? "Copied" : "Copy link"}
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-error/30 bg-error/10 px-4 py-3 text-small text-error">
          {error}
        </div>
      )}

      {loading && <p className="text-small text-text-muted">Loading analytics…</p>}

      {!loading && data && (
        <>
          {/* KPI strip */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Total views", value: String(data.total_views), Icon: Users },
              { label: "Unique visits", value: String(data.unique_sessions), Icon: Users },
              {
                label: "Avg active time",
                value: formatDuration(data.avg_duration_seconds),
                sub: `${data.avg_scroll_pct}% avg scroll`,
                Icon: Timer,
              },
              { label: "Button & link clicks", value: String(data.total_clicks), Icon: MousePointerClick },
            ].map(({ label, value, sub, Icon }) => (
              <div key={label} className="rounded-2xl border border-white/10 bg-bg-card p-5">
                <div className="flex items-center justify-between text-text-muted">
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em]">{label}</span>
                  <Icon size={15} className="text-lime-accent/80" aria-hidden />
                </div>
                <p className="mt-2 font-display text-3xl font-semibold text-white tabular-nums">
                  {value}
                </p>
                {sub && <p className="mt-1 text-caption text-text-muted">{sub}</p>}
              </div>
            ))}
          </div>

          {/* Lightweight SVG Daily Views bar chart */}
          <div className="rounded-2xl border border-white/10 bg-bg-card p-5 md:p-6">
            <h2 className="font-display text-lg font-semibold text-white">Daily page views</h2>
            {data.daily_views.length === 0 ? (
              <p className="mt-4 text-small text-text-muted">
                No visits recorded yet in this period. Share your site to start collecting metrics.
              </p>
            ) : (
              <div className="mt-5 flex h-40 items-end gap-1.5 overflow-x-auto pb-2">
                {data.daily_views.map((pt) => {
                  const pct = Math.max(6, Math.round((pt.views / maxDaily) * 100));
                  return (
                    <div
                      key={pt.date}
                      className="flex min-w-[22px] flex-1 flex-col items-center gap-1.5"
                      title={`${pt.date}: ${pt.views} views (${pt.sessions} visits)`}
                    >
                      <span className="font-mono text-[10px] text-lime-accent tabular-nums">
                        {pt.views}
                      </span>
                      <div
                        className="w-full max-w-[32px] rounded-t-md bg-gradient-to-t from-emerald-green to-lime-accent"
                        style={{ height: `${pct}%` }}
                      />
                      <span className="font-mono text-[9px] text-text-muted">
                        {pt.date.slice(5)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Top pages + Sources */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-bg-card p-5">
              <h2 className="font-display text-lg font-semibold text-white">Top projects &amp; pages</h2>
              {data.top_pages.length === 0 ? (
                <p className="mt-3 text-small text-text-muted">No page views yet.</p>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-small">
                    <thead className="border-b border-white/10 font-mono text-[10px] uppercase text-text-muted">
                      <tr>
                        <th className="py-2 pr-3">Page</th>
                        <th className="py-2 pr-3 text-right">Views</th>
                        <th className="py-2 pr-3 text-right">Time</th>
                        <th className="py-2 text-right">Scroll</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06]">
                      {data.top_pages.map((p) => (
                        <tr key={p.path}>
                          <td className="max-w-[220px] truncate py-2.5 pr-3 text-white" title={p.path}>
                            {p.path}
                          </td>
                          <td className="py-2.5 pr-3 text-right font-mono text-lime-accent tabular-nums">
                            {p.views}
                          </td>
                          <td className="py-2.5 pr-3 text-right font-mono text-text-secondary tabular-nums">
                            {formatDuration(p.avg_duration_seconds)}
                          </td>
                          <td className="py-2.5 text-right font-mono text-text-muted tabular-nums">
                            {p.avg_scroll_pct}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="space-y-6">
              <div className="rounded-2xl border border-white/10 bg-bg-card p-5">
                <h2 className="font-display text-lg font-semibold text-white">
                  Sources &amp; ?ref= tags
                </h2>
                {data.top_sources.length === 0 ? (
                  <p className="mt-3 text-small text-text-muted">No traffic sources yet.</p>
                ) : (
                  <ul className="mt-3 divide-y divide-white/[0.06]">
                    {data.top_sources.map((s) => (
                      <li key={s.source} className="flex items-center justify-between gap-3 py-2 text-small">
                        <span
                          className={
                            s.source.startsWith("ref:")
                              ? "font-mono text-lime-accent"
                              : "text-white"
                          }
                        >
                          {s.source}
                        </span>
                        <span className="font-mono text-caption text-text-muted tabular-nums">
                          {s.sessions} visits · {s.views} views · {s.clicks} clicks
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="rounded-2xl border border-white/10 bg-bg-card p-5">
                <h2 className="font-display text-lg font-semibold text-white">Most clicked buttons</h2>
                {data.top_clicks.length === 0 ? (
                  <p className="mt-3 text-small text-text-muted">No clicks tracked yet.</p>
                ) : (
                  <ul className="mt-3 divide-y divide-white/[0.06]">
                    {data.top_clicks.map((c) => (
                      <li key={c.label} className="flex items-center justify-between gap-3 py-2 text-small">
                        <span className="truncate text-white">{c.label}</span>
                        <span className="font-mono text-caption text-lime-accent tabular-nums">
                          {c.count}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>

          {/* Recent visitor journeys */}
          <div className="rounded-2xl border border-white/10 bg-bg-card p-5 md:p-6">
            <h2 className="font-display text-lg font-semibold text-white">
              Recent visitor journeys
            </h2>
            <p className="mt-1 text-caption text-text-muted">
              Anonymous session paths showing which pages each visitor read, for how long, and what they clicked.
            </p>
            {data.recent_sessions.length === 0 ? (
              <p className="mt-4 text-small text-text-muted">No sessions recorded yet.</p>
            ) : (
              <div className="mt-4 space-y-3">
                {data.recent_sessions.map((s) => (
                  <div
                    key={s.session_id}
                    className="rounded-xl border border-white/[0.07] bg-[#041814]/65 p-4"
                  >
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-caption">
                      <span className="font-mono text-text-muted">#{s.session_id}</span>
                      {s.ref_tag && (
                        <span className="rounded-full border border-lime-accent/35 bg-lime-accent/15 px-2 py-0.5 font-mono text-[10px] text-lime-accent">
                          ref: {s.ref_tag}
                        </span>
                      )}
                      {s.referrer_host && <span className="text-text-secondary">from {s.referrer_host}</span>}
                      {s.country && <span className="text-text-muted">{s.country}</span>}
                      {s.device_type && <span className="text-text-muted">{s.device_type}</span>}
                      <span className="font-mono text-lime-accent tabular-nums">
                        {formatDuration(s.total_seconds)} active
                      </span>
                    </div>
                    <p className="mt-2 font-mono text-[11px] text-white/85">
                      {s.pages.join("  →  ")}
                    </p>
                    {s.clicks.length > 0 && (
                      <p className="mt-1.5 text-[11px] text-lime-accent/85">
                        Clicks: {s.clicks.join(" · ")}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
