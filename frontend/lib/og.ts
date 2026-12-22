import fs from "node:fs";
import path from "node:path";
import { stripMarkdown } from "./markdown";

const ALLOWED_OG_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);
const MAX_COVER_BYTES = 4 * 1024 * 1024;

export const OG_CACHE_CONTROL = "public, max-age=3600, stale-while-revalidate=86400";

export const logoDataUri = (() => {
  try {
    const file = fs.readFileSync(path.join(process.cwd(), "public", "logo-wordmark-white.png"));
    return "data:image/png;base64," + file.toString("base64");
  } catch {
    return null;
  }
})();

export function isAllowedCoverUrl(value: string | null | undefined): boolean {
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

export async function loadCoverDataUri(value: string | null | undefined): Promise<string | null> {
  if (!isAllowedCoverUrl(value)) return null;

  try {
    const response = await fetch(value as string, {
      signal: AbortSignal.timeout(2500),
      cache: "no-store",
    });
    if (!response.ok) return null;

    const rawType = (response.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
    if (!ALLOWED_OG_IMAGE_TYPES.has(rawType)) return null;

    const contentLength = Number(response.headers.get("content-length") || "0");
    if (contentLength > MAX_COVER_BYTES) return null;

    const bytes = Buffer.from(await response.arrayBuffer());
    if (bytes.byteLength === 0 || bytes.byteLength > MAX_COVER_BYTES) return null;

    return `data:${rawType};base64,${bytes.toString("base64")}`;
  } catch {
    return null;
  }
}

export function formatSocialExcerpt(value: string, maxLength = 160): string {
  const clean = stripMarkdown(value);
  return clean.length <= maxLength ? clean : clean.slice(0, maxLength - 3).trimEnd() + "...";
}
