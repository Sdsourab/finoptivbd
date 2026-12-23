"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { searchArticles } from "@/lib/api";
import { stripMarkdown } from "@/lib/markdown";
import type { Article } from "@/lib/types";

export function SearchBox({ variant = "dark" }: { variant?: "dark" | "light" }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Article[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isLight = variant === "light";

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (query.trim().length < 2) {
      setResults([]);
      setLoading(false);
      setError(null);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError(null);

    debounceRef.current = setTimeout(() => {
      searchArticles(query, controller.signal)
        .then((r) => {
          setResults(r);
          setLoading(false);
        })
        .catch((err) => {
          if (err instanceof Error && err.name === "AbortError") return;
          setResults([]);
          setError("Search is temporarily unavailable. Please try again.");
          setLoading(false);
        });
    }, 300);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      controller.abort();
    };
  }, [query]);

  return (
    <div ref={containerRef} className="relative max-w-xl">
      <div
        className={[
          "flex items-center gap-3 rounded-xl border px-4 py-3.5 transition-colors",
          isLight
            ? "border-[#062E27]/15 bg-[#F4F7F6] focus-within:border-[#0B8E4C] focus-within:bg-white"
            : "border-white/12 bg-bg-card focus-within:border-lime-accent/50",
        ].join(" ")}
      >
        <Search
          size={18}
          className={["shrink-0", isLight ? "text-[#546B66]" : "text-text-muted"].join(" ")}
          aria-hidden
        />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="Search case studies, methods, or writing…"
          aria-label="Search Finoptiv content"
          maxLength={120}
          className={[
            "w-full bg-transparent text-small focus:outline-none md:text-body",
            isLight
              ? "text-[#062E27] placeholder:text-[#667D78]"
              : "text-text-primary placeholder:text-text-muted",
          ].join(" ")}
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setResults([]);
              setError(null);
            }}
            aria-label="Clear search"
            className={isLight ? "shrink-0 text-[#546B66] hover:text-[#062E27]" : "shrink-0 text-text-muted hover:text-white"}
          >
            <X size={16} aria-hidden />
          </button>
        )}
      </div>

      {open && query.trim().length >= 2 && (
        <div
          role="region"
          aria-label="Search results"
          className={[
            "absolute inset-x-0 top-full z-30 mt-2 max-h-96 overflow-y-auto rounded-xl border shadow-editorial",
            isLight ? "border-[#062E27]/12 bg-white" : "border-white/12 bg-bg-card",
          ].join(" ")}
        >
          {loading && (
            <p className={["px-4 py-3 text-small", isLight ? "text-[#546B66]" : "text-text-muted"].join(" ")}>
              Searching…
            </p>
          )}
          {!loading && error && <p className="px-4 py-3 text-small text-error">{error}</p>}
          {!loading && !error && results.length === 0 && (
            <p className={["px-4 py-3 text-small", isLight ? "text-[#546B66]" : "text-text-muted"].join(" ")}>
              No matches for &quot;{query.trim()}&quot; yet — try another keyword.
            </p>
          )}
          {!loading &&
            !error &&
            results.map((a) => (
              <Link
                key={a.id}
                href={`/${a.content_type === "case_study" ? "work" : "writing"}/${encodeURIComponent(a.slug)}`}
                onClick={() => setOpen(false)}
                className={[
                  "block border-b px-4 py-3 last:border-b-0 transition-colors",
                  isLight
                    ? "border-[#062E27]/[0.06] hover:bg-[#F4F7F6]"
                    : "border-white/5 hover:bg-bg-hover",
                ].join(" ")}
              >
                <p className={["text-small font-medium", isLight ? "text-[#062E27]" : "text-white"].join(" ")}>
                  {a.title}
                </p>
                <p className={["mt-0.5 truncate text-caption", isLight ? "text-[#546B66]" : "text-text-muted"].join(" ")}>
                  {stripMarkdown(a.excerpt)}
                </p>
              </Link>
            ))}
        </div>
      )}
    </div>
  );
}
