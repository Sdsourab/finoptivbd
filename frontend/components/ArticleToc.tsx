import Link from "next/link";
import { ListTree } from "lucide-react";
import { extractMarkdownHeadings } from "@/lib/markdown";

export function ArticleToc({ markdown }: { markdown: string }) {
  const headings = extractMarkdownHeadings(markdown).filter((item) => item.level <= 3);
  if (headings.length < 2) return null;

  return (
    <aside className="rounded-2xl border border-white/10 bg-bg-card/55 p-5">
      <div className="flex items-center gap-2 text-caption font-semibold uppercase tracking-[0.16em] text-text-muted">
        <ListTree size={14} aria-hidden />
        On this page
      </div>
      <nav className="mt-4 space-y-1.5" aria-label="Table of contents">
        {headings.map((heading) => (
          <Link
            key={heading.id}
            href={"#" + heading.id}
            className={[
              "block rounded-lg px-3 py-2 text-small text-text-secondary transition-colors hover:bg-white/[0.04] hover:text-lime-accent",
              heading.level === 3 ? "ml-3 text-[13px]" : "",
            ].join(" ")}
          >
            {heading.text}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
