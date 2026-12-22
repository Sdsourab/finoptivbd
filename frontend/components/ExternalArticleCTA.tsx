import { ArrowUpRight } from "lucide-react";
import { isSafeHref } from "@/lib/markdown";

function hostnameOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "the source";
  }
}

export function ExternalArticleCTA({ url }: { url: string }) {
  if (!isSafeHref(url)) return null;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex items-center justify-between gap-4 rounded-lg border border-lime-accent/40 bg-lime-accent/10 px-6 py-5 transition-colors hover:bg-lime-accent/15"
    >
      <span>
        <span className="block text-small text-text-muted">Full piece hosted at {hostnameOf(url)}</span>
        <span className="mt-1 block font-display text-display-4 font-medium text-lime-accent">
          Read the full article →
        </span>
      </span>
      <ArrowUpRight
        className="shrink-0 text-lime-accent transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
        size={28}
        aria-hidden
      />
    </a>
  );
}