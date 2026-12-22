export function slugifyHeading(value: string): string {
  return (
    value
      .normalize("NFKC")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s-]/gu, "")
      .trim()
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-+|-+$/g, "") || "section"
  );
}

export function stripMarkdown(value: string): string {
  return value
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/[#>*_~`]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function isSafeHref(value: string | null | undefined, { allowRelative = false } = {}): boolean {
  if (!value) return false;
  const cleaned = value.trim();
  if (!cleaned) return false;
  if (allowRelative && cleaned.startsWith("/") && !cleaned.startsWith("//")) return true;
  try {
    const parsed = new URL(cleaned);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export interface MarkdownHeading {
  id: string;
  text: string;
  level: number;
}

export function extractMarkdownHeadings(markdown: string): MarkdownHeading[] {
  const headings: MarkdownHeading[] = [];
  const used = new Map<string, number>();
  let inFence = false;
  let fenceChar = "";
  let fenceLength = 0;

  for (const rawLine of markdown.split(/\r?\n/)) {
    const fenceMatch = rawLine.match(/^\s*(`{3,}|~{3,})/);
    if (fenceMatch) {
      const marker = fenceMatch[1];
      if (!inFence) {
        inFence = true;
        fenceChar = marker[0];
        fenceLength = marker.length;
      } else if (marker[0] === fenceChar && marker.length >= fenceLength) {
        inFence = false;
        fenceChar = "";
        fenceLength = 0;
      }
      continue;
    }
    if (inFence) continue;

    const match = rawLine.match(/^(#{1,3})\s+(.+?)\s*#*\s*$/);
    if (!match) continue;

    const level = match[1].length;
    const text = stripMarkdown(match[2]).trim();
    if (!text) continue;

    const base = slugifyHeading(text);
    const count = (used.get(base) ?? 0) + 1;
    used.set(base, count);

    headings.push({
      id: count === 1 ? base : `${base}-${count}`,
      text,
      level,
    });
  }

  return headings;
}
