"use client";

import { useState } from "react";
import { Check, Copy, Mail } from "lucide-react";
import { OWNER_EMAIL } from "@/lib/constants";

interface HireMeButtonProps {
  pageTitle?: string;
  fullWidth?: boolean;
  size?: "default" | "small";
}

export function HireMeButton({ pageTitle, fullWidth, size = "default" }: HireMeButtonProps) {
  const [copied, setCopied] = useState(false);

  if (!OWNER_EMAIL) return null;

  const subject = pageTitle ? `Finoptiv inquiry — ${pageTitle}` : "Finoptiv project inquiry";
  const mailtoHref = `mailto:${OWNER_EMAIL}?subject=${encodeURIComponent(subject)}`;

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(OWNER_EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy email address:", OWNER_EMAIL);
    }
  }

  const pad = size === "small" ? "px-4 py-2" : "px-5 py-2.5";

  return (
    <div className={`flex items-center gap-2 ${fullWidth ? "w-full" : ""}`}>
      <a
        href={mailtoHref}
        className={`inline-flex items-center justify-center gap-2 rounded-md bg-lime-accent ${pad} text-small font-semibold text-deep-forest-green transition-colors hover:bg-lime-accent-hover ${fullWidth ? "flex-1" : ""}`}
        aria-label="Email Sourav to discuss a Finoptiv project"
      >
        <Mail size={16} aria-hidden />
        Hire Me
      </a>
      <button
        type="button"
        onClick={copyEmail}
        aria-label={copied ? "Email copied" : "Copy email address"}
        title={copied ? "Copied!" : `Copy ${OWNER_EMAIL}`}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-white/10 text-text-secondary transition-colors hover:border-white/20 hover:text-text-primary"
      >
        {copied ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
      </button>
    </div>
  );
}
