import fs from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";
import { getArticle } from "@/lib/api";

const logoDataUri = (() => {
  try {
    const file = fs.readFileSync(path.join(process.cwd(), "public", "logo-wordmark-white.png"));
    return "data:image/png;base64," + file.toString("base64");
  } catch {
    return null;
  }
})();

function isAllowedCoverUrl(value: string | null | undefined): boolean {
  if (!value) return false;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!supabaseUrl) return false;

  try {
    const cover = new URL(value);
    const supabase = new URL(supabaseUrl);
    return cover.protocol === "https:" &&
      cover.hostname === supabase.hostname &&
      cover.pathname.startsWith("/storage/v1/object/public/article-images/");
  } catch {
    return false;
  }
}

async function loadCoverDataUri(value: string | null | undefined): Promise<string | null> {
  if (!isAllowedCoverUrl(value)) return null;

  try {
    const response = await fetch(value as string, { signal: AbortSignal.timeout(2500), cache: "no-store" });
    if (!response.ok) return null;
    const type = response.headers.get("content-type") || "image/png";
    const bytes = Buffer.from(await response.arrayBuffer());
    return "data:" + type + ";base64," + bytes.toString("base64");
  } catch {
    return null;
  }
}

export async function GET(request: Request) {
  const slug = new URL(request.url).searchParams.get("slug");
  let title = "Finoptiv";
  let excerpt = "Data Driven. Insight Focused. Future Ready.";
  let coverDataUri: string | null = null;

  if (slug) {
    try {
      const article = await getArticle(slug);
      title = article.title;
      excerpt = article.excerpt;
      coverDataUri = await loadCoverDataUri(article.cover_image_url);
    } catch {
      // Keep the default Finoptiv card when the article is unavailable.
    }
  }

  return new ImageResponse(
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
}
