"use client";

import { MessageSquareText, Sparkles } from "lucide-react";
import { useContactModal } from "./ContactProvider";

export function ArticleConversionCTA({ projectTitle }: { projectTitle?: string }) {
  const { openContact } = useContactModal();

  return (
    <section className="rounded-2xl border border-lime-accent/20 bg-gradient-to-br from-[#083129] to-[#051F1A] p-6 md:p-8">
      <div className="flex items-start gap-4">
        <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-lime-accent/25 bg-lime-accent/10 text-lime-accent">
          <Sparkles size={18} aria-hidden />
        </div>
        <div className="min-w-0">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-lime-accent">
            Feedback &amp; Project Inquiry
          </p>
          <h2 className="mt-2 font-display text-display-4 font-semibold text-white">
            Have feedback on this piece—or need something similar?
          </h2>
          <p className="mt-2.5 max-w-2xl text-small leading-7 text-text-secondary">
            Write directly to Sourav from inside the site—share thoughts on this analysis or request
            a custom scope for your business.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() =>
                openContact({
                  type: "project",
                  pageContext: projectTitle,
                  subject: projectTitle ? `Project like: ${projectTitle}` : "Finoptiv project inquiry",
                })
              }
              className="inline-flex items-center gap-2 rounded-lg bg-lime-accent px-4 py-2.5 text-small font-semibold text-[#041814] transition-colors hover:bg-lime-accent-hover"
            >
              Discuss a similar project
            </button>
            <button
              type="button"
              onClick={() =>
                openContact({
                  type: "feedback",
                  pageContext: projectTitle,
                  subject: projectTitle ? `Feedback on: ${projectTitle}` : "Website feedback",
                })
              }
              className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-4 py-2.5 text-small font-medium text-white transition-colors hover:border-lime-accent/40 hover:bg-white/[0.05]"
            >
              <MessageSquareText size={15} aria-hidden />
              Share feedback
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
