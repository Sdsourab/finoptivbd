import Image from "next/image";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Article } from "@/lib/types";
import { ExternalArticleCTA } from "./ExternalArticleCTA";
import { formatDate } from "@/lib/utils";
import { ShareArticle } from "./ShareArticle";

export function BlogPostLayout({ article }: { article: Article }) {
  return (
    <article>
      {article.cover_image_url && (
        <div className="relative mb-8 aspect-[16/9] w-full overflow-hidden rounded-2xl border border-white/10 bg-bg-main">
          <Image
            src={article.cover_image_url}
            alt={article.title}
            fill
            priority
            sizes="(min-width: 1024px) 840px, 100vw"
            className="object-cover"
          />
        </div>
      )}

      <header>
        <p className="font-mono text-small uppercase tracking-wide text-lime-accent">Writing</p>
        <h1 className="mt-2 font-display text-display-2 font-semibold leading-tight">{article.title}</h1>
        <p className="mt-3 text-body text-text-secondary">{article.excerpt}</p>
        <p className="mt-2 text-caption text-text-muted">
          {formatDate(article.published_at)}
          {article.reading_time_minutes ? ` · ${article.reading_time_minutes} min read` : ""}
        </p>
      </header>

      <ShareArticle title={article.title} path={"/" + (article.content_type === "case_study" ? "work" : "writing") + "/" + article.slug} />

      {article.external_url ? (
        <div className="mt-8">
          <ExternalArticleCTA url={article.external_url} />
        </div>
      ) : (
        <div className="prose prose-invert mt-10 max-w-none prose-headings:font-display prose-headings:font-medium prose-headings:text-text-primary prose-p:text-text-secondary prose-a:text-lime-accent prose-a:no-underline hover:prose-a:underline prose-strong:text-text-primary prose-code:rounded prose-code:bg-bg-card prose-code:px-1.5 prose-code:py-0.5 prose-code:font-mono prose-code:text-lime-accent prose-code:before:content-none prose-code:after:content-none prose-pre:bg-bg-card prose-pre:text-text-secondary prose-blockquote:border-lime-accent prose-blockquote:text-text-muted prose-li:text-text-secondary prose-hr:border-white/10">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{article.body_markdown || ""}</ReactMarkdown>
        </div>
      )}
    </article>
  );
}