import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CaseStudyLayout } from "@/components/CaseStudyLayout";
import { ContactSidebar } from "@/components/ContactSidebar";
import { RelatedContent } from "@/components/RelatedContent";
import { ApiError, getArticle, getArticles, getRelatedArticles } from "@/lib/api";

export const revalidate = 60;

export async function generateStaticParams() {
  try {
    const articles = await getArticles({ content_type: "case_study" });
    return articles.map((a) => ({ slug: a.slug }));
  } catch (error) {
    console.error("[Finoptiv] Could not load case-study params during build.", error);
    return [];
  }
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  try {
    const article = await getArticle(params.slug);
    return {
      title: article.title,
      description: article.excerpt,
      openGraph: {
        title: article.title,
        description: article.excerpt,
        images: ["/api/og/" + article.slug],
      },
    };
  } catch (error) {
    console.error("[Finoptiv] Could not load case-study metadata.", {
      slug: params.slug,
      error: error instanceof Error ? error.message : String(error),
    });
    return {};
  }
}

export default async function CaseStudyPage({ params }: { params: { slug: string } }) {
  let article;

  try {
    article = await getArticle(params.slug);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }

  if (!article || article.content_type !== "case_study") notFound();

  const relatedResult = await Promise.allSettled([getRelatedArticles(params.slug)]);
  const related = relatedResult[0].status === "fulfilled" ? relatedResult[0].value : [];

  return (
    <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-4 py-16 md:px-6 lg:grid-cols-[1fr_320px]">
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
