import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CaseStudyLayout } from "@/components/CaseStudyLayout";
import { ContactSidebar } from "@/components/ContactSidebar";
import { RelatedContent } from "@/components/RelatedContent";
import { getArticle, getArticles, getRelatedArticles } from "@/lib/api";
import { SITE_URL } from "@/lib/constants";
import { stripMarkdown } from "@/lib/markdown";

function socialExcerpt(value: string): string {
  return stripMarkdown(value).slice(0, 180).trimEnd() + (stripMarkdown(value).length > 180 ? "..." : "");
}

export const revalidate = 15;
export const dynamicParams = true;

export async function generateStaticParams() {
  try {
    const articles = await getArticles({ content_type: "case_study" });
    return articles.map((a) => ({ slug: a.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  try {
    const article = await getArticle(params.slug);
    const description = socialExcerpt(article.excerpt);
    const image = article.cover_image_url
      ? article.cover_image_url + (article.cover_image_url.includes("?") ? "&" : "?") + "v=" + encodeURIComponent(article.updated_at)
      : "/api/og/" + article.slug + "?v=" + encodeURIComponent(article.updated_at);

    return {
      title: article.title,
      description,
      alternates: { canonical: "/work/" + article.slug },
      openGraph: {
        type: "article",
        siteName: "Finoptiv",
        title: article.title,
        description,
        url: SITE_URL + "/work/" + article.slug,
        images: [
          {
            url: image,
            width: 1200,
            height: 630,
            alt: article.title,
          },
        ],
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

export default async function CaseStudyPage({ params }: { params: { slug: string } }) {
  let article;
  try {
    article = await getArticle(params.slug);
  } catch {
    notFound();
  }
  if (!article || article.content_type !== "case_study") notFound();

  const related = await getRelatedArticles(params.slug).catch(() => []);
  const image = article.cover_image_url || SITE_URL + "/api/og/" + article.slug;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: socialExcerpt(article.excerpt),
    image: [image],
    datePublished: article.published_at || article.created_at,
    dateModified: article.updated_at,
    articleSection: "Case Study",
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": SITE_URL + "/work/" + article.slug,
    },
    author: {
      "@type": "Person",
      name: "Sourav Dey Soptom",
      url: SITE_URL + "/about",
    },
    publisher: {
      "@type": "Organization",
      name: "Finoptiv",
      url: SITE_URL,
    },
  };

  return (
    <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-4 py-16 md:px-6 lg:grid-cols-[1fr_320px]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="space-y-16">
        <CaseStudyLayout article={article} />
        <RelatedContent articles={related} />
      </div>
      <div>
        <ContactSidebar pageTitle={article.title} />
      </div>
    </div>
  );
}
