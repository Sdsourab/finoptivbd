import Link from "next/link";
import { ArrowUpRight, ExternalLink } from "lucide-react";
import type { Article } from "@/lib/types";
import { stripMarkdown } from "@/lib/markdown";
import { formatDate } from "@/lib/utils";
import { CoverVisual } from "./CoverVisual";

export function ArticleCard({
  article,
  variant = "dark",
}: {
  article: Article;
  variant?: "dark" | "light";
}) {
  const isCaseStudy = article.content_type === "case_study";
  const href = `/${isCaseStudy ? "work" : "writing"}/${encodeURIComponent(article.slug)}`;
  const plainExcerpt = stripMarkdown(article.excerpt);
  const isLight = variant === "light";

  return (
    <Link
      href={href}
      className={[
        "group relative flex h-full flex-col overflow-hidden rounded-2xl border transition-all duration-300 hover:-translate-y-1",
        isLight
          ? "border-[#062E27]/10 bg-white shadow-[0_1px_2px_rgba(4,24,20,0.04)] hover:border-[#0B8E4C]/35 hover:shadow-editorial"
          : "border-white/10 bg-bg-card hover:border-lime-accent/35 hover:bg-bg-hover hover:shadow-signature",
      ].join(" ")}
    >
      {article.external_url && (
        <span
          title="Full piece hosted elsewhere"
          className="absolute right-4 top-4 z-20 flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-[#041814]/80 text-lime-accent backdrop-blur-md"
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
          <span
            className={[
              "font-mono text-[11px] font-medium uppercase tracking-[0.14em]",
              isLight ? "text-[#0B8E4C]" : "text-lime-accent",
            ].join(" ")}
          >
            {isCaseStudy ? "Case Study" : "Insight"}
          </span>
          {article.reading_time_minutes ? (
            <span
              className={[
                "font-mono text-[11px] tabular-nums",
                isLight ? "text-[#4D635E]" : "text-text-muted",
              ].join(" ")}
            >
              {article.reading_time_minutes} min read
            </span>
          ) : null}
        </div>

        <h3
          className={[
            "mt-3.5 font-display text-xl font-semibold leading-snug tracking-[-0.015em] transition-colors",
            isLight
              ? "text-[#062E27] group-hover:text-[#0B8E4C]"
              : "text-white group-hover:text-lime-accent",
          ].join(" ")}
        >
          {article.title}
        </h3>

        <p
          className={[
            "mt-3 line-clamp-3 text-small leading-relaxed",
            isLight ? "text-[#455B56]" : "text-text-secondary",
          ].join(" ")}
        >
          {plainExcerpt}
        </p>

        <div
          className={[
            "mt-auto flex items-center justify-between gap-4 border-t pt-5",
            isLight ? "border-[#062E27]/[0.08]" : "border-white/[0.08]",
          ].join(" ")}
          style={{ marginTop: "1.5rem" }}
        >
          <span className={["text-caption", isLight ? "text-[#5B726D]" : "text-text-muted"].join(" ")}>
            {formatDate(article.published_at)}
          </span>
          <span
            className={[
              "inline-flex items-center gap-1 text-caption font-semibold transition-transform duration-200 group-hover:translate-x-0.5",
              isLight ? "text-[#062E27]" : "text-white",
            ].join(" ")}
          >
            Read {isCaseStudy ? "case study" : "article"}
            <ArrowUpRight size={14} aria-hidden />
          </span>
        </div>
      </div>
    </Link>
  );
}
