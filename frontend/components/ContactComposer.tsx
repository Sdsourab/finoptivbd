"use client";

import { useEffect, useState } from "react";
import { Check, Copy, ExternalLink, Mail, Send } from "lucide-react";
import { submitContactMessage } from "@/lib/api";
import { OWNER_EMAIL } from "@/lib/constants";
import type { InquiryType } from "@/lib/types";

const INQUIRY_OPTIONS: { value: InquiryType; label: string }[] = [
  { value: "project", label: "New Project / Hire" },
  { value: "feedback", label: "Project Feedback" },
  { value: "question", label: "Quick Question" },
  { value: "other", label: "Other" },
];

export interface ContactComposerProps {
  defaultType?: InquiryType;
  defaultSubject?: string;
  pageContext?: string;
  compact?: boolean;
  onSuccess?: () => void;
}

export function ContactComposer({
  defaultType = "project",
  defaultSubject = "",
  pageContext,
  compact = false,
  onSuccess,
}: ContactComposerProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [inquiryType, setInquiryType] = useState<InquiryType>(defaultType);
  const [subject, setSubject] = useState(
    defaultSubject || (pageContext ? `Inquiry — ${pageContext}` : ""),
  );
  const [timeline, setTimeline] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentInfo, setSentInfo] = useState<{ id: string | null; note?: string | null } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setInquiryType(defaultType);
  }, [defaultType]);

  useEffect(() => {
    if (defaultSubject) setSubject(defaultSubject);
    else if (pageContext) setSubject(`Inquiry — ${pageContext}`);
  }, [defaultSubject, pageContext]);

  const gmailComposeUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(OWNER_EMAIL)}&su=${encodeURIComponent(subject || "Finoptiv project inquiry")}&body=${encodeURIComponent(
    `${message ? message + "\n\n" : ""}---\nFrom: ${name || "(Your name)"} <${email || ""}>`,
  )}`;
  const mailtoUrl = `mailto:${OWNER_EMAIL}?subject=${encodeURIComponent(subject || "Finoptiv project inquiry")}&body=${encodeURIComponent(message)}`;

  async function copyDraftAndEmail() {
    const content = [
      `To: ${OWNER_EMAIL}`,
      subject ? `Subject: ${subject}` : "",
      name ? `From: ${name}${email ? ` <${email}>` : ""}` : "",
      "",
      message,
    ]
      .filter((line, idx, arr) => line || (idx > 0 && arr[idx - 1]))
      .join("\n")
      .trim();

    try {
      await navigator.clipboard.writeText(content || OWNER_EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy email address:", OWNER_EMAIL);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (message.trim().length < 5) {
      setError("Please write a short message (at least 5 characters).");
      return;
    }

    setSending(true);
    try {
      const result = await submitContactMessage({
        name: name.trim(),
        email: email.trim(),
        inquiry_type: inquiryType,
        subject: subject.trim() || `Message from ${name.trim()}`,
        message: message.trim(),
        page_context: pageContext,
        timeline: timeline.trim() || undefined,
        website,
      });
      setSentInfo({ id: result.id, note: result.note });
      setName("");
      setEmail("");
      setTimeline("");
      setMessage("");
      onSuccess?.();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Message could not be sent right now. Use Gmail or Copy below.",
      );
    } finally {
      setSending(false);
    }
  }

  if (sentInfo) {
    return (
      <div className="rounded-2xl border border-emerald-green/35 bg-[#083028] p-7 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-lime-accent/35 bg-lime-accent/15 text-lime-accent">
          <Check size={22} aria-hidden />
        </div>
        <h3 className="mt-4 font-display text-2xl font-semibold text-white">
          Message received
        </h3>
        <p className="mx-auto mt-2 max-w-md text-small leading-6 text-text-secondary">
          Thank you for reaching out to Finoptiv. Sourav will review your note and reply to your
          email directly—typically within 24 hours.
        </p>
        {sentInfo.note && (
          <p className="mt-3 text-caption text-lime-accent/90">{sentInfo.note}</p>
        )}
        {sentInfo.id && (
          <p className="mt-2 font-mono text-[11px] text-text-muted">
            Ref: {sentInfo.id.slice(0, 8)}
          </p>
        )}
        <button
          type="button"
          onClick={() => setSentInfo(null)}
          className="mt-6 rounded-lg border border-white/15 px-4 py-2 text-small font-medium text-white transition-colors hover:border-lime-accent/40 hover:bg-white/[0.05]"
        >
          Write another message
        </button>
      </div>
    );
  }

  const inputClass =
    "mt-1.5 w-full rounded-xl border border-white/12 bg-[#041814]/90 px-3.5 py-2.5 text-small text-white placeholder:text-text-muted/65 transition-colors focus:border-lime-accent/60 focus:outline-none";

  return (
    <form onSubmit={handleSubmit} className={compact ? "space-y-4" : "space-y-5"}>
      {/* Inquiry type pills */}
      <div>
        <span className="block font-mono text-[11px] uppercase tracking-[0.14em] text-text-muted">
          What is this about?
        </span>
        <div className="mt-2 flex flex-wrap gap-2">
          {INQUIRY_OPTIONS.map((opt) => {
            const active = inquiryType === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  setInquiryType(opt.value);
                  if (opt.value === "feedback" && pageContext) {
                    setSubject(`Feedback on: ${pageContext}`);
                  } else if (opt.value === "project" && pageContext) {
                    setSubject(`Project inquiry — ${pageContext}`);
                  }
                }}
                className={[
                  "rounded-lg border px-3 py-1.5 text-caption font-medium transition-all",
                  active
                    ? "border-lime-accent/60 bg-lime-accent/15 text-lime-accent"
                    : "border-white/12 bg-white/[0.02] text-text-secondary hover:border-white/25 hover:text-white",
                ].join(" ")}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Email header preview */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl border border-white/[0.08] bg-white/[0.02] px-3.5 py-2 text-caption text-text-muted">
        <span>
          To: <strong className="font-mono font-medium text-white/90">{OWNER_EMAIL}</strong>
        </span>
        {pageContext && (
          <span className="truncate">
            Project: <strong className="font-medium text-lime-accent">{pageContext}</strong>
          </span>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-caption font-medium text-text-secondary">
          Your name *
          <input
            type="text"
            required
            maxLength={120}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Rahim Ahmed"
            className={inputClass}
          />
        </label>

        <label className="block text-caption font-medium text-text-secondary">
          Your email (for reply) *
          <input
            type="email"
            required
            maxLength={254}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            className={inputClass}
          />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-[1.35fr_0.65fr]">
        <label className="block text-caption font-medium text-text-secondary">
          Subject *
          <input
            type="text"
            required
            maxLength={200}
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="What would you like to build or share?"
            className={inputClass}
          />
        </label>

        <label className="block text-caption font-medium text-text-secondary">
          Timeline / budget (optional)
          <input
            type="text"
            maxLength={120}
            value={timeline}
            onChange={(e) => setTimeline(e.target.value)}
            placeholder="e.g. 2 weeks / Flexible"
            className={inputClass}
          />
        </label>
      </div>

      <label className="block text-caption font-medium text-text-secondary">
        <span className="flex items-center justify-between gap-2">
          <span>Your message / feedback *</span>
          <span className="font-mono text-[10px] text-text-muted tabular-nums">
            {message.length}/3000
          </span>
        </span>
        <textarea
          required
          minLength={5}
          maxLength={3000}
          rows={compact ? 4 : 5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Write freely in English or Bangla — your business goal, data you have, timeline, or feedback on any Finoptiv project…"
          className={inputClass + " resize-y leading-relaxed"}
        />
      </label>

      {/* Honeypot anti-spam field */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        aria-hidden="true"
        className="hidden"
      />

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-error/30 bg-error/10 px-4 py-3 text-small text-error"
        >
          {error}
        </div>
      )}

      <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="submit"
          disabled={sending}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-lime-accent px-6 text-small font-semibold text-[#041814] transition-all hover:bg-lime-accent-hover disabled:cursor-wait disabled:opacity-70"
        >
          <Send size={15} aria-hidden />
          {sending ? "Sending message…" : "Send message"}
        </button>

        <div className="flex flex-wrap items-center gap-2 text-caption">
          <a
            href={gmailComposeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-lg border border-white/12 px-2.5 py-1.5 text-text-secondary transition-colors hover:border-lime-accent/35 hover:text-white"
          >
            <Mail size={13} aria-hidden />
            Gmail Web
            <ExternalLink size={11} aria-hidden />
          </a>
          <a
            href={mailtoUrl}
            className="inline-flex items-center gap-1 rounded-lg border border-white/12 px-2.5 py-1.5 text-text-secondary transition-colors hover:border-lime-accent/35 hover:text-white"
          >
            Mail app
          </a>
          <button
            type="button"
            onClick={copyDraftAndEmail}
            className="inline-flex items-center gap-1 rounded-lg border border-white/12 px-2.5 py-1.5 text-text-secondary transition-colors hover:border-lime-accent/35 hover:text-white"
          >
            {copied ? <Check size={13} aria-hidden /> : <Copy size={13} aria-hidden />}
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
      </div>
    </form>
  );
}
