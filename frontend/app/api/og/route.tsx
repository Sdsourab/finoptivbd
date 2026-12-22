import { ImageResponse } from "next/og";
import { getArticle } from "@/lib/api";
import {
  OG_CACHE_CONTROL,
  formatSocialExcerpt,
  loadCoverDataUri,
  logoDataUri,
} from "@/lib/og";

export async function GET(request: Request) {
  const slug = new URL(request.url).searchParams.get("slug");
  let title = "Finoptiv";
  let excerpt = "Data Driven. Insight Focused. Future Ready.";
  let coverDataUri: string | null = null;

  if (slug) {
    try {
      const article = await getArticle(slug);
      title = article.title;
      excerpt = formatSocialExcerpt(article.excerpt);
      coverDataUri = await loadCoverDataUri(article.cover_image_url);
    } catch {
      // Keep the default Finoptiv card when the article is unavailable.
    }
  }

  const imageResponse = new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "80px",
          background: "linear-gradient(135deg, #041F1A 0%, #062E27 55%, #0B8E4C 100%)",
          position: "relative",
        }}
      >
        {coverDataUri && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={coverDataUri}
            alt=""
            width="1200"
            height="630"
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
          />
        )}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: coverDataUri
              ? "linear-gradient(90deg, rgba(4,31,26,.94) 0%, rgba(4,31,26,.58) 100%)"
              : "transparent",
          }}
        />
        <div style={{ display: "flex", position: "relative", zIndex: 2 }}>
          {logoDataUri ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoDataUri} alt="Finoptiv" height={36} />
          ) : (
            <div style={{ fontSize: 28, color: "#FFFFFF", fontWeight: 700 }}>Finoptiv</div>
          )}
        </div>
        <div style={{ display: "flex", flexDirection: "column", position: "relative", zIndex: 2 }}>
          <div style={{ fontSize: 56, color: "#FFFFFF", fontWeight: 700, lineHeight: 1.15, maxWidth: 950 }}>
            {title}
          </div>
          <div style={{ fontSize: 28, color: "#FFFFFF", opacity: 0.86, marginTop: 20, maxWidth: 900 }}>
            {excerpt}
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
  imageResponse.headers.set("Cache-Control", OG_CACHE_CONTROL);
  return imageResponse;
}
