"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Facebook, Linkedin, Send } from "lucide-react";

interface ShareArticleProps {
  title: string;
  path: string;
}

export function ShareArticle({ title, path }: ShareArticleProps) {
  const [copied, setCopied] = useState(false);

  const url = useMemo(() => {
    if (typeof window === "undefined") return path;
    return new URL(path, window.location.origin).toString();
  }, [path]);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this link:", url);
    }
  }

  async function shareNative() {
    if (!navigator.share) {
      await copyLink();
      return;
    }

    try {
      await navigator.share({
        title,
        text: "Read this Finoptiv project",
        url,
      });
    } catch {
      // User cancelled the native share sheet; no error UI needed.
    }
  }

  const facebookUrl = "https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(url);
  const linkedinUrl = "https://www.linkedin.com/sharing/share-offsite/?url=" + encodeURIComponent(url);
  const whatsappUrl = "https://wa.me/?text=" + encodeURIComponent(title + " — " + url);

  return (
    <div className="mt-5 flex flex-wrap items-center gap-2">
      <span className="mr-1 font-mono text-caption uppercase tracking-wide text-text-muted">Share</span>

      <button
        type="button"
        onClick={copyLink}
        className="inline-flex items-center gap-2 rounded-md border border-white/10 bg-bg-card px-3 py-2 text-caption font-semibold text-text-secondary hover:border-white/20 hover:text-text-primary"
      >
        {copied ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />}
        {copied ? "Copied" : "Copy link"}
      </button>

      <button
        type="button"
        onClick={shareNative}
        className="inline-flex items-center gap-2 rounded-md border border-white/10 bg-bg-card px-3 py-2 text-caption font-semibold text-text-secondary hover:border-white/20 hover:text-text-primary"
      >
        <Send size={14} aria-hidden />
        Share
      </button>

      <a
        href={facebookUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on Facebook"
        className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/10 bg-bg-card text-text-secondary hover:border-white/20 hover:text-text-primary"
      >
        <Facebook size={15} aria-hidden />
      </a>

      <a
        href={linkedinUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on LinkedIn"
        className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/10 bg-bg-card text-text-secondary hover:border-white/20 hover:text-text-primary"
      >
        <Linkedin size={15} aria-hidden />
      </a>

      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on WhatsApp"
        className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/10 bg-bg-card text-text-secondary hover:border-white/20 hover:text-text-primary"
      >
        <span className="text-[11px] font-bold">WA</span>
      </a>
    </div>
  );
}
