import type { Article } from "@/lib/types";
import { ExternalArticleCTA } from "./ExternalArticleCTA";
import { formatDate } from "@/lib/utils";
import { ShareArticle } from "./ShareArticle";
import { CoverVisual } from "./CoverVisual";
import { MarkdownContent } from "./MarkdownContent";
import { ArticleToc } from "./ArticleToc";
import { ArticleProgress } from "./ArticleProgress";
import { ArticleConversionCTA } from "./ArticleConversionCTA";
import { ProjectCommunity } from "./ProjectCommunity";

export function BlogPostLayout({ article }: { article: Article }) {
  const body = article.body_markdown || "";

  return (
    <article>
      {body ? <ArticleProgress /> : null}

      {article.cover_image_url && (
        <div className="mb-8 overflow-hidden rounded-2xl border border-white/10 bg-bg-main shadow-[0_22px_70px_rgba(0,0,0,0.18)]">
          <CoverVisual
            src={article.cover_image_url}
            title={article.title}
            label="Writing"
            priority
          />
        </div>
      )}

      <header>
        <div className="flex flex-wrap items-center gap-3">
          <p className="font-mono text-small uppercase tracking-[0.18em] text-lime-accent">
            Writing
          </p>
          {article.reading_time_minutes ? (
            <span className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[10px] text-text-muted">
              {article.reading_time_minutes} min read
            </span>
          ) : null}
        </div>

        <h1 className="mt-3 font-display text-display-2 font-semibold leading-tight text-white">
          {article.title}
        </h1>

        <div className="mt-4 max-w-3xl">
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
        path={`/writing/${encodeURIComponent(article.slug)}`}
      />

      {article.external_url ? (
        <div className="mt-8 space-y-8">
          <ExternalArticleCTA url={article.external_url} />
          <ArticleConversionCTA projectTitle={article.title} />
        </div>
      ) : (
        <>
          {body ? <ArticleToc markdown={body} /> : null}

          <div className="mt-10">
            {body ? (
              <MarkdownContent className="article-body">{body}</MarkdownContent>
            ) : (
              <div className="rounded-2xl border border-warning/20 bg-warning/[0.05] p-6 text-small text-text-secondary">
                This article does not have body content yet.
              </div>
            )}
          </div>

          <div className="mt-12">
            <ArticleConversionCTA projectTitle={article.title} />
          </div>
        </>
      )}

      <div className="mt-14 border-t border-white/10 pt-12">
        <ProjectCommunity
          articleId={article.id}
          githubUrl={article.github_url}
          title="React, comment & review this article"
          subtitle="No account needed to star, react, leave a comment, or rate this piece."
        />
      </div>
    </article>
  );
}
