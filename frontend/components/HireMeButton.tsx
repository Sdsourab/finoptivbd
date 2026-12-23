"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { OWNER_EMAIL } from "@/lib/constants";
import type { InquiryType } from "@/lib/types";
import { useContactModal } from "./ContactProvider";

interface HireMeButtonProps {
  pageTitle?: string;
  fullWidth?: boolean;
  size?: "default" | "small";
  label?: string;
  inquiryType?: InquiryType;
  subject?: string;
}

export function HireMeButton({
  pageTitle,
  fullWidth,
  size = "default",
  label = "Start a project",
  inquiryType = "project",
  subject,
}: HireMeButtonProps) {
  const [copied, setCopied] = useState(false);
  const { openContact } = useContactModal();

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
  const iconSize = size === "small" ? "h-9 w-9" : "h-11 w-11";

  return (
    <div className={`flex items-center gap-2 ${fullWidth ? "w-full" : ""}`}>
      <button
        type="button"
        onClick={() =>
          openContact({
            type: inquiryType,
            pageContext: pageTitle,
            subject: subject || (pageTitle ? `Inquiry — ${pageTitle}` : undefined),
          })
        }
        className={`group inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-lime-accent font-semibold text-[#041814] transition-all duration-200 hover:bg-lime-accent-hover ${pad} ${fullWidth ? "flex-1" : ""}`}
        aria-label="Open built-in message composer to contact Sourav"
      >
        {label}
        <ArrowUpRight
          size={size === "small" ? 15 : 16}
          className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          aria-hidden
        />
      </button>
      {OWNER_EMAIL && (
        <button
          type="button"
          onClick={copyEmail}
          aria-label={copied ? "Email copied" : "Copy email address"}
          title={copied ? "Copied!" : `Copy ${OWNER_EMAIL}`}
          className={`flex shrink-0 items-center justify-center rounded-lg border border-white/15 text-text-secondary transition-colors hover:border-lime-accent/40 hover:text-white ${iconSize}`}
        >
          {copied ? <Check size={15} aria-hidden /> : <Copy size={15} aria-hidden />}
        </button>
      )}
    </div>
  );
}
