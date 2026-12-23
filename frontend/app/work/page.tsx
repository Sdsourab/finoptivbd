import type { Metadata } from "next";
import Link from "next/link";
import { permanentRedirect } from "next/navigation";
import { MethodologyFilter } from "@/components/MethodologyFilter";
import { ArticleCard } from "@/components/ArticleCard";
import { getArticles, getCategories, getMethodologies } from "@/lib/api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Structured analytics case studies covering problem, data, method, result, and business implication.",
};

export default async function WorkPage({
  searchParams,
}: {
  searchParams: { methodology?: string; category?: string; slug?: string };
}) {
  if (searchParams.slug) {
    permanentRedirect(`/work/${encodeURIComponent(searchParams.slug)}`);
  }

  const [articlesResult, methodologiesResult, categoriesResult] = await Promise.allSettled([
    getArticles({
      content_type: "case_study",
      methodology: searchParams.methodology,
      category: searchParams.category,
      limit: 50,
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
      ? "mt-10 max-w-2xl"
      : articles.length === 2
        ? "mt-10 grid grid-cols-1 gap-7 md:grid-cols-2"
        : "mt-10 grid grid-cols-1 gap-7 md:grid-cols-2 xl:grid-cols-3";

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 md:px-6 md:py-24">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-lime-accent">
            Work
          </p>
          <h1 className="mt-3 font-display text-display-2 font-semibold text-white">
            Case studies &amp; projects
          </h1>
          <p className="mt-3 max-w-2xl text-body text-text-secondary">
            Structured case studies — problem, data, method, result, and what it meant for the
            business.
          </p>
        </div>
        <Link href="/writing" className="text-small font-semibold text-lime-accent hover:underline">
          Explore Insights →
        </Link>
      </div>

      {contentLoadFailed && (
        <div
          role="status"
          className="mt-6 rounded-xl border border-amber-300/20 bg-amber-300/5 px-4 py-3 text-small text-amber-100"
        >
          Some Work content is temporarily unavailable. Please refresh in a moment.
        </div>
      )}

      {(methodologies.length > 0 || categories.length > 0) && (
        <div className="mt-10 space-y-4">
          {methodologies.length > 0 && (
            <MethodologyFilter options={methodologies} paramName="methodology" label="Filter by method" />
          )}
          {categories.length > 0 && (
            <MethodologyFilter options={categories} paramName="category" label="Filter by category" />
          )}
        </div>
      )}

      {articles.length > 0 ? (
        <div className={cardsClass}>
          {articles.map((a) => (
            <ArticleCard key={a.id} article={a} />
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-2xl border border-white/10 bg-bg-card p-8">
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
