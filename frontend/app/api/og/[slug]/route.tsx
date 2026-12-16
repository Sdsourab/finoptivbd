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

    const contentType = response.headers.get("content-type") || "image/png";
    const bytes = Buffer.from(await response.arrayBuffer());
    return "data:" + contentType + ";base64," + bytes.toString("base64");
  } catch {
    return null;
  }
}

export async function GET(_req: Request, { params }: { params: { slug: string } }) {
  let title = "Finoptiv";
  let excerpt = "Data Driven. Insight Focused. Future Ready.";
  let isExternal = false;
  let coverDataUri: string | null = null;

  try {
    const article = await getArticle(params.slug);
    title = article.title;
    excerpt = article.excerpt;
    isExternal = Boolean(article.external_url);
    coverDataUri = await loadCoverDataUri(article.cover_image_url);
  } catch (error) {
    console.error("[Finoptiv] Could not load article for OG image.", {
      slug: params.slug,
      error: error instanceof Error ? error.message : String(error),
    });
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
          backgroundColor: "#041F1A",
          backgroundImage: coverDataUri
            ? "linear-gradient(90deg, rgba(4,31,26,.9) 0%, rgba(4,31,26,.45) 55%, rgba(4,31,26,.2) 100%)"
            : "linear-gradient(90deg, #062E27 0%, #0B8E4C 50%, #B7E000 100%)",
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
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              zIndex: 0,
            }}
          />
        )}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: coverDataUri
              ? "linear-gradient(90deg, rgba(4,31,26,.92) 0%, rgba(4,31,26,.55) 55%, rgba(4,31,26,.28) 100%)"
              : "transparent",
            zIndex: 1,
          }}
        />

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            position: "relative",
            zIndex: 2,
          }}
        >
          {logoDataUri ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoDataUri} alt="Finoptiv" height={36} />
          ) : (
            <div style={{ fontSize: 28, color: "#FFFFFF", opacity: 0.85 }}>Finoptiv</div>
          )}

          {isExternal && (
            <div
              style={{
                fontSize: 22,
                color: "#041F1A",
                backgroundColor: "#B7E000",
                padding: "6px 16px",
                borderRadius: 999,
                fontWeight: 700,
              }}
            >
              ↗ External
            </div>
          )}
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            position: "relative",
            zIndex: 2,
          }}
        >
          <div style={{ fontSize: 56, color: "#FFFFFF", fontWeight: 700, maxWidth: 950, lineHeight: 1.15 }}>
            {title}
          </div>
          <div style={{ fontSize: 28, color: "#FFFFFF", opacity: 0.85, marginTop: 20, maxWidth: 900 }}>
            {excerpt}
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
