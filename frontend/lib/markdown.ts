export function slugifyHeading(value: string): string {
  return value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\\p{L}\\p{N}\\s-]/gu, "")
    .trim()
    .replace(/\\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "") || "section";
}

export function stripMarkdown(value: string): string {
  return value
    .replace(/!\\[[^\\]]*\\]\\([^)]*\\)/g, "")
    .replace(/\\[([^\\]]+)\\]\\([^)]*\\)/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/[#>*_~\`]/g, "")
    .replace(/\\s+/g, " ")
    .trim();
}

export interface MarkdownHeading {
  id: string;
  text: string;
  level: number;
}

export function extractMarkdownHeadings(markdown: string): MarkdownHeading[] {
  const headings: MarkdownHeading[] = [];
  const used = new Map<string, number>();

  for (const match of markdown.matchAll(/^(#{1,3})\\s+(.+?)\\s*#*\\s*$/gm)) {
    const level = match[1].length;
    const text = stripMarkdown(match[2]).trim();
    if (!text) continue;

    const base = slugifyHeading(text);
    const count = (used.get(base) ?? 0) + 1;
    used.set(base, count);

    headings.push({
      id: count === 1 ? base : base + "-" + count,
      text,
      level,
    });
  }

  return headings;
}
