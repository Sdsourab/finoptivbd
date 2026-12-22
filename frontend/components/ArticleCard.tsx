import Link from "next/link";
import { ArrowUpRight, ExternalLink } from "lucide-react";
import type { Article } from "@/lib/types";
import { stripMarkdown } from "@/lib/markdown";
import { formatDate } from "@/lib/utils";
import { CoverVisual } from "./CoverVisual";

export function ArticleCard({ article }: { article: Article }) {
  const isCaseStudy = article.content_type === "case_study";
  const href = `/${isCaseStudy ? "work" : "writing"}/${encodeURIComponent(article.slug)}`;
  const plainExcerpt = stripMarkdown(article.excerpt);

  return (
    <Link
      href={href}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-bg-card/90 shadow-[0_18px_55px_rgba(0,0,0,0.18)] transition-all duration-300 hover:-translate-y-1 hover:border-lime-accent/35 hover:bg-bg-hover hover:shadow-[0_24px_70px_rgba(0,0,0,0.25)]"
    >
      {article.external_url && (
        <span
          title="Full piece hosted elsewhere"
          className="absolute right-4 top-4 z-20 flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-bg-main/75 text-lime-accent backdrop-blur-md"
        >
          <ExternalLink size={14} aria-hidden />
          <span className="sr-only">Links to an external site</span>
        </span>
      )}

      <CoverVisual
        src={article.cover_image_url}
        title={article.title}
        label={isCaseStudy ? "Case Study" : "Writing"}
      />

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-lime-accent">
            {isCaseStudy ? "Case Study" : "Writing"}
          </span>
          {article.reading_time_minutes ? (
            <span className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[10px] text-text-muted">
              {article.reading_time_minutes} min read
            </span>
          ) : null}
        </div>

        <h3 className="mt-4 font-display text-2xl font-semibold leading-tight text-text-primary transition-colors group-hover:text-lime-accent">
          {article.title}
        </h3>

        <p className="mt-4 line-clamp-3 text-small leading-6 text-text-secondary">
          {plainExcerpt}
        </p>

        <div className="mt-auto flex items-center justify-between gap-4 pt-6">
          <span className="text-caption text-text-muted">
            {formatDate(article.published_at)}
          </span>
          <span className="inline-flex items-center gap-1.5 text-caption font-semibold text-white/70 transition-colors group-hover:text-white">
            Open {isCaseStudy ? "case study" : "article"}
            <ArrowUpRight size={14} aria-hidden />
          </span>
        </div>
      </div>
    </Link>
  );
}
