"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { OWNER_EMAIL } from "@/lib/constants";

interface HireMeButtonProps {
  pageTitle?: string;
  fullWidth?: boolean;
  size?: "default" | "small";
  label?: string;
  variant?: "primary" | "dark";
}

export function HireMeButton({
  pageTitle,
  fullWidth,
  size = "default",
  label = "Start a project",
  variant = "primary",
}: HireMeButtonProps) {
  const [copied, setCopied] = useState(false);

  if (!OWNER_EMAIL) return null;

  const subject = pageTitle ? `Finoptiv inquiry — ${pageTitle}` : "Finoptiv project inquiry";
  const body = [
    "Hi Sourav,",
    "",
    "I'd like to discuss a project with Finoptiv.",
    "- Goal / business question:",
    "- Data available (if any):",
    "- Ideal timeline:",
    "",
    "Thanks!",
  ].join("\n");
  const mailtoHref = `mailto:${OWNER_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(OWNER_EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy email address:", OWNER_EMAIL);
    }
  }

  const pad = size === "small" ? "px-4 py-2 text-[13px]" : "px-5 py-3 text-small";
  const primaryStyle =
    variant === "dark"
      ? "bg-[#062E27] text-white hover:bg-[#0B352D]"
      : "bg-lime-accent text-[#041814] hover:bg-lime-accent-hover";
  const iconStyle =
    variant === "dark"
      ? "border-[#062E27]/15 text-[#13221F]/70 hover:border-[#062E27]/35 hover:text-[#062E27]"
      : "border-white/15 text-text-secondary hover:border-white/30 hover:text-white";
  const iconSize = size === "small" ? "h-9 w-9" : "h-11 w-11";

  return (
    <div className={`flex items-center gap-2 ${fullWidth ? "w-full" : ""}`}>
      <a
        href={mailtoHref}
        className={`group inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg font-semibold transition-all duration-200 ${primaryStyle} ${pad} ${fullWidth ? "flex-1" : ""}`}
        aria-label="Email Sourav to start a Finoptiv project"
      >
        {label}
        <ArrowUpRight
          size={size === "small" ? 15 : 16}
          className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          aria-hidden
        />
      </a>
      <button
        type="button"
        onClick={copyEmail}
        aria-label={copied ? "Email copied" : "Copy email address"}
        title={copied ? "Copied!" : `Copy ${OWNER_EMAIL}`}
        className={`flex shrink-0 items-center justify-center rounded-lg border transition-colors ${iconStyle} ${iconSize}`}
      >
        {copied ? <Check size={15} aria-hidden /> : <Copy size={15} aria-hidden />}
      </button>
    </div>
  );
}
