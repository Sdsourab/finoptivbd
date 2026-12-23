import type { MetadataRoute } from "next";
import { getAllPublishedArticles } from "@/lib/api";
import { SITE_URL } from "@/lib/constants";
import { isSafeHref } from "@/lib/markdown";

export const revalidate = 300;

const staticRoutes = [
  { path: "/", priority: 1, changeFrequency: "weekly" as const, images: [`${SITE_URL}/brand/finoptiv-banner.webp`] },
  { path: "/services", priority: 0.9, changeFrequency: "monthly" as const },
  { path: "/services/data-analysis", priority: 0.9, changeFrequency: "monthly" as const },
  { path: "/services/business-analysis", priority: 0.9, changeFrequency: "monthly" as const },
  { path: "/services/dashboard-analytics", priority: 0.9, changeFrequency: "monthly" as const },
  { path: "/services/forecasting", priority: 0.9, changeFrequency: "monthly" as const },
  { path: "/services/sql-python", priority: 0.9, changeFrequency: "monthly" as const },
  { path: "/services/ai-automation", priority: 0.9, changeFrequency: "monthly" as const },
  { path: "/work", priority: 0.85, changeFrequency: "weekly" as const },
  { path: "/writing", priority: 0.8, changeFrequency: "weekly" as const },
  { path: "/about", priority: 0.8, changeFrequency: "monthly" as const },
  { path: "/gallery", priority: 0.7, changeFrequency: "monthly" as const },
  { path: "/predictions", priority: 0.6, changeFrequency: "monthly" as const },
  { path: "/system-design", priority: 0.5, changeFrequency: "monthly" as const },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const articles = await getAllPublishedArticles().catch(() => []);

  const baseEntries: MetadataRoute.Sitemap = staticRoutes.map(
    ({ path, priority, changeFrequency, images }) => ({
      url: SITE_URL + path,
      priority,
      changeFrequency,
      ...(images ? { images } : {}),
    }),
  );

  const articleEntries: MetadataRoute.Sitemap = articles.map((article) => {
    const cover =
      article.cover_image_url && isSafeHref(article.cover_image_url)
        ? article.cover_image_url.startsWith("http")
          ? article.cover_image_url
          : `${SITE_URL}${article.cover_image_url}`
        : undefined;
    return {
      url: `${SITE_URL}/${article.content_type === "case_study" ? "work" : "writing"}/${encodeURIComponent(article.slug)}`,
      lastModified: article.updated_at || article.published_at || undefined,
      priority: 0.8,
      changeFrequency: "monthly",
      ...(cover ? { images: [cover] } : {}),
    };
  });

  return [...baseEntries, ...articleEntries];
}
