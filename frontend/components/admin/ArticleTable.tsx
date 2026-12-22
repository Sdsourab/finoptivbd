"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import { adminApi } from "@/lib/adminApi";
import type { Article } from "@/lib/types";

export function ArticleTable() {
  const [articles, setArticles] = useState<Article[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    adminApi
      .listArticles()
      .then(setArticles)
      .catch((e) => setError(e instanceof Error ? e.message : "Failed to load articles."));
  }, []);

  function publicPath(a: Article) {
    return `/${a.content_type === "case_study" ? "work" : "writing"}/${encodeURIComponent(a.slug)}`;
  }

  async function publishArticle(article: Article) {
    if (article.status === "published") return;

    setBusyId(article.id);
    setError(null);

    try {
      const updated = await adminApi.updateArticle(article.id, {
        status: "published",
      });

      setArticles((prev) =>
        prev ? prev.map((item) => (item.id === article.id ? updated : item)) : prev,
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Publish failed.");
    } finally {
      setBusyId(null);
    }
  }

  async function copyLink(article: Article) {
    const url = new URL(publicPath(article), window.location.origin).toString();

    try {
      await navigator.clipboard.writeText(url);
    } catch {
      window.prompt("Copy this public link:", url);
      return;
    }

    setCopiedId(article.id);
    window.setTimeout(() => setCopiedId(null), 1800);
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this article? This can't be undone.")) return;

    setBusyId(id);
    setError(null);
    try {
      await adminApi.deleteArticle(id);
      setArticles((prev) => (prev ? prev.filter((a) => a.id !== id) : prev));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed.");
    } finally {
      setBusyId(null);
    }
  }

  if (!articles && !error) return <p className="text-small text-text-muted">Loading…</p>;

  return (
    <div className="space-y-3">
      {error && <p className="text-small text-error">{error}</p>}

      {articles?.length === 0 && (
        <p className="text-small text-text-muted">No articles yet — create the first one.</p>
      )}

      {articles?.map((a) => {
        const href = publicPath(a);
        const isBusy = busyId === a.id;
        const isCopied = copiedId === a.id;

        return (
          <div
            key={a.id}
            className="flex flex-col gap-4 rounded-md border border-white/8 bg-bg-card px-4 py-4 md:flex-row md:items-center md:justify-between"
          >
            <div className="min-w-0">
              <p className="truncate text-body text-text-primary">{a.title || "(untitled)"}</p>
              <p className="mt-1 text-caption text-text-muted">
                {a.content_type} · {a.status} · {a.slug}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-3 text-small">
              {a.status === "draft" ? (
                <button
                  type="button"
                  onClick={() => publishArticle(a)}
                  disabled={isBusy}
                  className="rounded-md bg-lime-accent px-3 py-1.5 font-semibold text-deep-forest-green disabled:opacity-60"
                >
                  {isBusy ? "Publishing…" : "Publish"}
                </button>
              ) : (
                <>
                  <Link
                    href={href}
                    target="_blank"
                    className="text-text-secondary hover:text-text-primary hover:underline"
                  >
                    View
                  </Link>
                  <button
                    type="button"
                    onClick={() => copyLink(a)}
                    className="inline-flex items-center gap-1.5 text-text-secondary hover:text-text-primary"
                  >
                    {isCopied ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />}
                    {isCopied ? "Copied" : "Copy link"}
                  </button>
                </>
              )}

              <Link href={`/admin/articles/${encodeURIComponent(a.id)}`} className="text-lime-accent hover:underline">
                Edit
              </Link>

              <button
                type="button"
                disabled={isBusy}
                onClick={() => handleDelete(a.id)}
                className="text-error hover:underline disabled:opacity-60"
              >
                {isBusy ? "Deleting…" : "Delete"}
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
