import type { Metadata } from "next";
import Link from "next/link";
import { permanentRedirect } from "next/navigation";
import { ArticleCard } from "@/components/ArticleCard";
import { getArticles } from "@/lib/api";
import { SITE_NAME, SITE_URL } from "@/lib/constants";
import { safeJsonLd } from "@/lib/jsonLd";
import { breadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: "Insights, Writing & Analysis",
  description:
    "Commentary, build notes, method explainers, and practical business and data analytics writing from Finoptiv.",
  path: "/writing",
  keywords: ["Finoptiv insights", "data analytics blog", "business analysis articles", "SQL Python tutorials"],
});

export default async function WritingPage({
  searchParams,
}: {
  searchParams: { slug?: string };
}) {
  if (searchParams.slug) {
    permanentRedirect(`/writing/${encodeURIComponent(searchParams.slug)}`);
  }

  const result = await getArticles({ content_type: "blog_post", limit: 50 }).then(
    (articles) => ({ articles, failed: false }),
    () => ({ articles: [], failed: true }),
  );

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: `${SITE_NAME} Insights & Writing`,
        url: `${SITE_URL}/writing`,
        mainEntity: {
          "@type": "ItemList",
          itemListElement: result.articles.slice(0, 20).map((a, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            name: a.title,
            url: `${SITE_URL}/writing/${encodeURIComponent(a.slug)}`,
          })),
        },
      },
      breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Writing", path: "/writing" },
      ]),
    ],
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 md:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono text-caption uppercase tracking-[0.18em] text-lime-accent">Insights</p>
          <h1 className="mt-2 font-display text-display-2 font-semibold">Writing &amp; analysis</h1>
          <p className="mt-2 max-w-2xl text-body text-text-secondary">
            Commentary, build notes, method explainers, and practical business thinking.
          </p>
        </div>
        <Link href="/work" className="text-small font-semibold text-lime-accent hover:underline">
          Explore Work →
        </Link>
      </div>

      {result.failed && (
        <div
          role="status"
          className="mt-6 rounded-xl border border-amber-300/20 bg-amber-300/5 px-4 py-3 text-small text-amber-100"
        >
          Insights are temporarily unavailable. Please refresh in a moment.
        </div>
      )}

      {result.articles.length > 0 ? (
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {result.articles.map((a) => (
            <ArticleCard key={a.id} article={a} />
          ))}
        </div>
      ) : (
        <p className="mt-10 text-body text-text-muted">
          {result.failed ? "Insights could not be loaded right now." : "No published insights yet."}
        </p>
      )}
    </div>
  );
}
