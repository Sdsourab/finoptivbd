import { ArrowRight, Sparkles } from "lucide-react";
import { OWNER_EMAIL } from "@/lib/constants";

export function ArticleConversionCTA() {
  return (
    <section className="rounded-2xl border border-lime-accent/20 bg-lime-accent/[0.06] p-6 md:p-8">
      <div className="flex items-start gap-4">
        <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-lime-accent/20 bg-lime-accent/10 text-lime-accent">
          <Sparkles size={18} aria-hidden />
        </div>
        <div className="min-w-0">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-lime-accent">
            Need something similar?
          </p>
          <h2 className="mt-2 font-display text-display-4 font-semibold text-white">
            Turn the same idea into a practical business solution.
          </h2>
          <p className="mt-3 max-w-2xl text-small leading-7 text-text-secondary">
            Finoptiv can help with business analysis, data analysis, dashboards, forecasting, SQL/Python workflows, and practical AI-enabled analytics.
          </p>
          <a
            href={"mailto:" + OWNER_EMAIL + "?subject=" + encodeURIComponent("Finoptiv project enquiry")}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-lime-accent px-4 py-2.5 text-small font-semibold text-deep-forest-green transition-colors hover:bg-lime-accent-hover"
          >
            Discuss a project
            <ArrowRight size={15} aria-hidden />
          </a>
        </div>
      </div>
    </section>
  );
}
