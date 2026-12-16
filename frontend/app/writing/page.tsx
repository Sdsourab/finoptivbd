import type { Metadata } from "next";
import Link from "next/link";
import { ArticleCard } from "@/components/ArticleCard";
import { BlogPostLayout } from "@/components/BlogPostLayout";
import { ContactSidebar } from "@/components/ContactSidebar";
import { RelatedContent } from "@/components/RelatedContent";
import { ApiError, getArticle, getArticles, getRelatedArticles } from "@/lib/api";

export const revalidate = 15;
export const dynamic = "force-dynamic";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: { slug?: string };
}): Promise<Metadata> {
  if (!searchParams.slug) return { title: "Writing" };

  try {
    const article = await getArticle(searchParams.slug);
    return {
      title: article.title,
      description: article.excerpt,
      openGraph: {
        title: article.title,
        description: article.excerpt,
        images: [`/api/og?slug=${encodeURIComponent(article.slug)}`],
      },
    };
  } catch {
    return { title: "Writing" };
  }
}

export default async function WritingPage({
  searchParams,
}: {
  searchParams: { slug?: string };
}) {
  if (searchParams.slug) {
    try {
      const article = await getArticle(searchParams.slug);
      if (article.content_type !== "blog_post") {
        return (
          <div className="mx-auto max-w-4xl px-4 py-20 md:px-6">
            <p className="font-mono text-caption uppercase tracking-[0.18em] text-error">Invalid content type</p>
            <h1 className="mt-3 font-display text-display-2 font-semibold">This link is not a writing post.</h1>
            <Link href="/writing" className="mt-6 inline-block text-small font-semibold text-lime-accent hover:underline">
              ← Back to Insights
            </Link>
          </div>
        );
      }

      const related = await getRelatedArticles(article.slug).catch(() => []);

      return (
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-4 py-16 md:px-6 lg:grid-cols-[1fr_320px]">
          <div className="space-y-16">
            <BlogPostLayout article={article} />
            <RelatedContent articles={related} />
          </div>
          <ContactSidebar pageTitle={article.title} />
        </div>
      );
    } catch (error) {
      const is404 = error instanceof ApiError && error.status === 404;
      return (
        <div className="mx-auto max-w-4xl px-4 py-20 md:px-6">
          <p className="font-mono text-caption uppercase tracking-[0.18em] text-error">
            {is404 ? "Not found" : "Content unavailable"}
          </p>
          <h1 className="mt-3 font-display text-display-2 font-semibold">
            {is404 ? "This article does not exist." : "This article could not be loaded."}
          </h1>
          <Link href="/writing" className="mt-6 inline-block text-small font-semibold text-lime-accent hover:underline">
            ← Back to Insights
          </Link>
        </div>
      );
    }
  }

  const result = await getArticles({ content_type: "blog_post" }).then(
    (articles) => ({ articles, failed: false }),
    () => ({ articles: [], failed: true }),
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 md:px-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono text-caption uppercase tracking-[0.18em] text-lime-accent">Insights</p>
          <h1 className="mt-2 font-display text-display-2 font-semibold">Writing & analysis</h1>
          <p className="mt-2 max-w-2xl text-body text-text-secondary">
            Commentary, build notes, method explainers, and practical business thinking.
          </p>
        </div>
        <Link href="/work" className="text-small font-semibold text-lime-accent hover:underline">
          Explore Work →
        </Link>
      </div>

      {result.failed && (
        <div role="status" className="mt-6 rounded-xl border border-amber-300/20 bg-amber-300/5 px-4 py-3 text-small text-amber-100">
          Insights are temporarily unavailable. Please refresh in a moment.
        </div>
      )}

      {result.articles.length > 0 ? (
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {result.articles.map((a) => <ArticleCard key={a.id} article={a} />)}
        </div>
      ) : (
        <p className="mt-10 text-body text-text-muted">
          {result.failed ? "Insights could not be loaded right now." : "No published insights yet."}
        </p>
      )}
    </div>
  );
}
