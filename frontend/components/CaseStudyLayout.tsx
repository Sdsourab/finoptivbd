import type { Article } from "@/lib/types";
import { StatStrip } from "./StatStrip";
import { ReproducibilityBadge } from "./ReproducibilityBadge";
import { RunItYourselfButton } from "./RunItYourselfButton";
import { DownloadRequestButton } from "./DownloadRequestButton";
import { ExternalArticleCTA } from "./ExternalArticleCTA";
import { formatDate } from "@/lib/utils";
import { ShareArticle } from "./ShareArticle";
import { CoverVisual } from "./CoverVisual";
import { MarkdownContent } from "./MarkdownContent";
import { ArticleToc } from "./ArticleToc";
import { ArticleProgress } from "./ArticleProgress";
import { ArticleConversionCTA } from "./ArticleConversionCTA";
import { ProjectCommunity } from "./ProjectCommunity";

const SECTIONS: { key: keyof Article; label: string }[] = [
  { key: "problem", label: "Problem" },
  { key: "data_description", label: "Data" },
  { key: "method", label: "Method" },
  { key: "result", label: "Result" },
  { key: "business_implication", label: "Business Implication" },
];

export function CaseStudyLayout({ article }: { article: Article }) {
  const body = article.body_markdown || "";

  return (
    <article>
      {body ? <ArticleProgress /> : null}

      <div className="mb-8 overflow-hidden rounded-2xl border border-white/10 shadow-[0_22px_70px_rgba(0,0,0,0.2)]">
        <CoverVisual
          src={article.cover_image_url}
          title={article.title}
          label="Case Study"
          priority
        />
      </div>

      <header>
        <div className="flex flex-wrap items-center gap-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-lime-accent">
            Case Study
          </p>
          {article.reading_time_minutes ? (
            <span className="rounded-full border border-white/10 px-2.5 py-1 font-mono text-[10px] text-text-muted">
              {article.reading_time_minutes} min read
            </span>
          ) : null}
        </div>

        <h1 className="mt-3 font-display text-display-2 font-semibold leading-[1.08] text-white">
          {article.title}
        </h1>

        <div className="mt-5 max-w-3xl">
          <MarkdownContent>{article.excerpt}</MarkdownContent>
        </div>

        <p className="mt-4 text-caption text-text-muted">
          Published {formatDate(article.published_at)}
          {article.updated_at &&
          article.published_at &&
          new Date(article.updated_at).getTime() > new Date(article.published_at).getTime() + 60_000
            ? " · Updated " + formatDate(article.updated_at)
            : ""}
        </p>
      </header>

      <ShareArticle
        title={article.title}
        path={"/work/" + article.slug}
      />

      {article.external_url ? (
        <div className="mt-8 space-y-8">
          <ExternalArticleCTA url={article.external_url} />
          <ArticleConversionCTA projectTitle={article.title} />
        </div>
      ) : null}

      {article.stats.length > 0 ? (
        <div className="mt-8">
          <StatStrip stats={article.stats} />
        </div>
      ) : null}

      {!article.external_url ? (
        <>
          <div className="mt-12 space-y-12">
            {SECTIONS.map(({ key, label }) => {
              const value = article[key];
              if (!value || typeof value !== "string") return null;

              return (
                <section
                  key={key}
                  className="rounded-2xl border border-white/10 bg-bg-card/55 p-6 md:p-8"
                >
                  <div className="flex items-center gap-3">
                    <span className="h-7 w-1 rounded-full bg-lime-accent" />
                    <h2 className="font-display text-display-4 font-semibold text-white">
                      {label}
                    </h2>
                  </div>
                  <div className="mt-5">
                    <MarkdownContent>{value}</MarkdownContent>
                  </div>
                </section>
              );
            })}
          </div>

          {body ? (
            <div className="mt-12 space-y-8">
              <ArticleToc markdown={body} />
              <section
                aria-labelledby="detailed-analysis"
                className="rounded-2xl border border-white/10 bg-bg-card/40 p-6 md:p-8"
              >
                <div className="flex items-center gap-3">
                  <span className="h-7 w-1 rounded-full bg-lime-accent" />
                  <h2 id="detailed-analysis" className="font-display text-display-4 font-semibold text-white">
                    Detailed Analysis
                  </h2>
                </div>
                <div className="mt-6">
                  <MarkdownContent className="article-body">{body}</MarkdownContent>
                </div>
              </section>
            </div>
          ) : null}

          <div className="mt-10">
            <ReproducibilityBadge article={article} />
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <RunItYourselfButton article={article} />
            <DownloadRequestButton article={article} />
          </div>

          <div className="mt-12">
            <ArticleConversionCTA projectTitle={article.title} />
          </div>
        </>
      ) : null}

      <div className="mt-14 border-t border-white/10 pt-12">
        <ProjectCommunity
          articleId={article.id}
          githubUrl={article.github_url}
          title="React, comment & review this project"
          subtitle="No account needed to star, react, leave a comment, or rate this case study."
        />
      </div>
    </article>
  );
}
