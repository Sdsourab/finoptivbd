import type { Metadata } from "next";
import Link from "next/link";
import { MethodologyFilter } from "@/components/MethodologyFilter";
import { ArticleCard } from "@/components/ArticleCard";
import { CaseStudyLayout } from "@/components/CaseStudyLayout";
import { ContactSidebar } from "@/components/ContactSidebar";
import { RelatedContent } from "@/components/RelatedContent";
import {
  ApiError,
  getArticle,
  getArticles,
  getCategories,
  getMethodologies,
  getRelatedArticles,
} from "@/lib/api";

export const revalidate = 15;
export const dynamic = "force-dynamic";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: { slug?: string };
}): Promise<Metadata> {
  if (!searchParams.slug) return { title: "Work" };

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
    return { title: "Work" };
  }
}

export default async function WorkPage({
  searchParams,
}: {
  searchParams: { methodology?: string; category?: string; slug?: string };
}) {
  if (searchParams.slug) {
    try {
      const article = await getArticle(searchParams.slug);
      if (article.content_type !== "case_study") {
        return (
          <div className="mx-auto max-w-4xl px-4 py-20 md:px-6">
            <p className="font-mono text-caption uppercase tracking-[0.18em] text-error">Invalid content type</p>
            <h1 className="mt-3 font-display text-display-2 font-semibold">This link is not a case study.</h1>
            <Link href="/work" className="mt-6 inline-block text-small font-semibold text-lime-accent hover:underline">
              ← Back to Work
            </Link>
          </div>
        );
      }

      const related = await getRelatedArticles(article.slug).catch(() => []);

      return (
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-4 py-16 md:px-6 lg:grid-cols-[1fr_320px]">
          <div className="space-y-16">
            <CaseStudyLayout article={article} />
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
            {is404 ? "This case study does not exist." : "This case study could not be loaded."}
          </h1>
          <p className="mt-3 max-w-2xl text-body text-text-secondary">
            The public link is valid, but the published record is not available right now.
          </p>
          <Link href="/work" className="mt-6 inline-block text-small font-semibold text-lime-accent hover:underline">
            ← Back to Work
          </Link>
        </div>
      );
    }
  }

  const [articlesResult, methodologiesResult, categoriesResult] = await Promise.allSettled([
    getArticles({
      content_type: "case_study",
      methodology: searchParams.methodology,
      category: searchParams.category,
    }),
    getMethodologies(),
    getCategories(),
  ]);

  const articles = articlesResult.status === "fulfilled" ? articlesResult.value : [];
  const methodologies = methodologiesResult.status === "fulfilled" ? methodologiesResult.value : [];
  const categories = categoriesResult.status === "fulfilled" ? categoriesResult.value : [];
  const contentLoadFailed =
    articlesResult.status === "rejected" ||
    methodologiesResult.status === "rejected" ||
    categoriesResult.status === "rejected";

  const cardsClass =
    articles.length === 1
      ? "mt-10 max-w-3xl"
      : "mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3";

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 md:px-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono text-caption uppercase tracking-[0.18em] text-lime-accent">Work</p>
          <h1 className="mt-2 font-display text-display-2 font-semibold">Case studies & projects</h1>
          <p className="mt-2 max-w-2xl text-body text-text-secondary">
            Structured case studies — problem, data, method, result, and what it meant for the business.
          </p>
        </div>
        <Link href="/writing" className="text-small font-semibold text-lime-accent hover:underline">
          Explore Insights →
        </Link>
      </div>

      {contentLoadFailed && (
        <div role="status" className="mt-6 rounded-xl border border-amber-300/20 bg-amber-300/5 px-4 py-3 text-small text-amber-100">
          Some Work content is temporarily unavailable. Please refresh in a moment.
        </div>
      )}

      <div className="mt-8 space-y-4">
        <MethodologyFilter options={methodologies} paramName="methodology" label="Filter by method" />
        <MethodologyFilter options={categories} paramName="category" label="Filter by category" />
      </div>

      {articles.length > 0 ? (
        <div className={cardsClass}>
          {articles.map((a) => <ArticleCard key={a.id} article={a} />)}
        </div>
      ) : (
        <div className="mt-10 rounded-2xl border border-dashed border-white/10 bg-bg-card/35 p-8">
          <p className="font-display text-xl font-semibold text-white">
            No published case studies match that filter yet.
          </p>
          <p className="mt-2 max-w-2xl text-small leading-6 text-text-secondary">
            Try another filter or check back after the next project is published.
          </p>
        </div>
      )}
    </div>
  );
}
