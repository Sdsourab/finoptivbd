import { ArticleCard } from "@/components/ArticleCard";
import { getArticles } from "@/lib/api";

export const revalidate = 60;
export const metadata = { title: "Writing" };

export default async function WritingPage() {
  const result = await getArticles({ content_type: "blog_post" }).then(
    (articles) => ({ articles, failed: false }),
    () => ({ articles: [], failed: true }),
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 md:px-6">
      <h1 className="font-display text-display-2 font-semibold">Writing</h1>
      <p className="mt-2 max-w-2xl text-body text-text-secondary">
        Commentary, build notes, and method explainers — less structured than the case studies, still grounded
        in the same work.
      </p>

      {result.failed && (
        <div
          role="status"
          className="mt-6 rounded-xl border border-amber-300/20 bg-amber-300/5 px-4 py-3 text-small text-amber-100"
        >
          Writing content is temporarily unavailable. Please refresh in a moment.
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
          {result.failed ? "No posts could be loaded right now." : "No posts yet."}
        </p>
      )}
    </div>
  );
}
