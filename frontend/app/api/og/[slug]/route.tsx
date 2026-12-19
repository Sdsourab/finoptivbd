import fs from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";
import { getArticle } from "@/lib/api";
import { stripMarkdown } from "@/lib/markdown";

const logoDataUri = (() => {
  try {
    const file = fs.readFileSync(
      path.join(process.cwd(), "public", "logo-wordmark-white.png"),
    );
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
    return (
      cover.protocol === "https:" &&
      cover.hostname === supabase.hostname &&
      cover.pathname.startsWith("/storage/v1/object/public/article-images/")
    );
  } catch {
    return false;
  }
}

async function loadCoverDataUri(value: string | null | undefined): Promise<string | null> {
  if (!isAllowedCoverUrl(value)) return null;

  try {
    const response = await fetch(value as string, {
      signal: AbortSignal.timeout(2500),
      cache: "no-store",
    });
    if (!response.ok) return null;

    const type = response.headers.get("content-type") || "image/jpeg";
    const bytes = Buffer.from(await response.arrayBuffer());
    return "data:" + type + ";base64," + bytes.toString("base64");
  } catch {
    return null;
  }
}

function socialExcerpt(value: string): string {
  const clean = stripMarkdown(value);
  return clean.length <= 160 ? clean : clean.slice(0, 157).trimEnd() + "...";
}

export async function GET(
  _req: Request,
  { params }: { params: { slug: string } },
) {
  let title = "Finoptiv";
  let excerpt = "Data Driven. Insight Focused. Future Ready.";
  let label = "Finoptiv · Writing";
  let coverDataUri: string | null = null;

  try {
    const article = await getArticle(params.slug);
    title = article.title;
    excerpt = socialExcerpt(article.excerpt);
    label = article.content_type === "case_study" ? "Finoptiv · Case Study" : "Finoptiv · Writing";
    coverDataUri = await loadCoverDataUri(article.cover_image_url);
  } catch {
    // Unknown slug: return a valid on-brand fallback card.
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
          padding: "72px",
          background: "linear-gradient(135deg, #041F1A 0%, #062E27 55%, #0B8E4C 100%)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {coverDataUri && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={coverDataUri}
            alt=""
            width="1200"
            height="630"
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        )}

        <div
          style={{
            position: "absolute",
            inset: 0,
            background: coverDataUri
              ? "linear-gradient(90deg, rgba(2,18,15,.9) 0%, rgba(2,18,15,.58) 56%, rgba(2,18,15,.25) 100%)"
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

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            position: "relative",
            zIndex: 2,
            maxWidth: 1020,
          }}
        >
          <div
            style={{
              fontSize: 18,
              color: "#B7E000",
              fontWeight: 700,
              letterSpacing: "3px",
              textTransform: "uppercase",
            }}
          >
            {label}
          </div>

          <div
            style={{
              fontSize: 56,
              color: "#FFFFFF",
              fontWeight: 700,
              lineHeight: 1.08,
              marginTop: 18,
            }}
          >
            {title}
          </div>

          <div
            style={{
              fontSize: 26,
              color: "#FFFFFF",
              opacity: 0.9,
              marginTop: 18,
              maxWidth: 900,
              lineHeight: 1.35,
            }}
          >
            {excerpt}
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
