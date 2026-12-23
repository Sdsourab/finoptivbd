import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { BlogPostLayout } from "@/components/BlogPostLayout";
import { ContactSidebar } from "@/components/ContactSidebar";
import { RelatedContent } from "@/components/RelatedContent";
import { getArticle, getArticles, getRelatedArticles } from "@/lib/api";
import { SITE_NAME, SITE_URL } from "@/lib/constants";
import { safeJsonLd } from "@/lib/jsonLd";
import { isSafeHref } from "@/lib/markdown";
import { formatSocialExcerpt } from "@/lib/og";
import { breadcrumbJsonLd, isoDurationFromMinutes } from "@/lib/seo";

export const revalidate = 60;
export const dynamicParams = true;

export async function generateStaticParams() {
  try {
    const articles = await getArticles({ content_type: "blog_post", limit: 50 });
    return articles.map((a) => ({ slug: a.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  try {
    const article = await getArticle(params.slug);
    if (!article || article.content_type !== "blog_post") return {};

    const encodedSlug = encodeURIComponent(article.slug);
    const description = formatSocialExcerpt(article.excerpt, 180);
    const safeCover = isSafeHref(article.cover_image_url) ? article.cover_image_url : null;
    const image = safeCover
      ? safeCover + (safeCover.includes("?") ? "&" : "?") + "v=" + encodeURIComponent(article.updated_at)
      : `/api/og/${encodedSlug}?v=${encodeURIComponent(article.updated_at)}`;

    return {
      title: article.title,
      description,
      alternates: { canonical: `/writing/${encodedSlug}` },
      openGraph: {
        type: "article",
        locale: "en_US",
        siteName: SITE_NAME,
        title: article.title,
        description,
        url: `${SITE_URL}/writing/${encodedSlug}`,
        publishedTime: article.published_at || article.created_at,
        modifiedTime: article.updated_at,
        authors: ["Sourav Dey Soptom"],
        section: "Insights",
        images: [{ url: image, width: 1200, height: 630, alt: article.title }],
      },
      twitter: {
        card: "summary_large_image",
        title: article.title,
        description,
        images: [image],
      },
    };
  } catch {
    return {};
  }
}

export default async function WritingPostPage({ params }: { params: { slug: string } }) {
  let article;
  try {
    article = await getArticle(params.slug);
  } catch {
    notFound();
  }
  if (!article || article.content_type !== "blog_post") notFound();

  const related = await getRelatedArticles(params.slug).catch(() => []);
  const encodedSlug = encodeURIComponent(article.slug);
  const safeCover = isSafeHref(article.cover_image_url) ? article.cover_image_url : null;
  const image = safeCover || `${SITE_URL}/api/og/${encodedSlug}`;
  const timeRequired = isoDurationFromMinutes(article.reading_time_minutes);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: article.title,
        description: formatSocialExcerpt(article.excerpt, 180),
        image: [image],
        inLanguage: "en",
        datePublished: article.published_at || article.created_at,
        dateModified: article.updated_at,
        articleSection: "Insights",
        ...(timeRequired ? { timeRequired } : {}),
        ...(article.github_url ? { isBasedOn: article.github_url } : {}),
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": `${SITE_URL}/writing/${encodedSlug}`,
        },
        author: { "@id": `${SITE_URL}/#founder` },
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
      breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Writing", path: "/writing" },
        { name: article.title, path: `/writing/${encodedSlug}` },
      ]),
    ],
  };

  return (
    <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-4 py-16 md:px-6 lg:grid-cols-[1fr_320px]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <div className="space-y-16">
        <BlogPostLayout article={article} />
        <RelatedContent articles={related} />
      </div>
      <div>
        <ContactSidebar pageTitle={article.title} />
      </div>
    </div>
  );
}
