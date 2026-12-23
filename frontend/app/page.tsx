import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Hero } from "@/components/Hero";
import { ShowcaseTabs } from "@/components/ShowcaseTabs";
import { FaqAccordion } from "@/components/FaqAccordion";
import { SearchBox } from "@/components/SearchBox";
import { ArticleCard } from "@/components/ArticleCard";
import { HireMeButton } from "@/components/HireMeButton";
import { getArticles } from "@/lib/api";
import { OWNER_EMAIL, SERVICES } from "@/lib/constants";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Business & Data Analytics Solutions",
  description:
    "Finoptiv provides business analysis, data analytics, executive dashboards, forecasting, SQL/Python automation, and practical AI-enabled analytics.",
};

const TOOLKIT = [
  "SQL & Databases",
  "Python & Pandas",
  "Power BI & Looker",
  "Excel Modeling",
  "Demand Forecasting",
  "AI Automation",
];

const PROCESS_STEPS = [
  {
    step: "01",
    title: "Share the question",
    detail: "Send a short brief via email with your goal, current data, and target date—no technical jargon needed.",
  },
  {
    step: "02",
    title: "Clear scope & quote",
    detail: "Receive exact deliverables, timeline, and fixed pricing in writing before any work starts.",
  },
  {
    step: "03",
    title: "Analysis & review",
    detail: "Review clean drafts with transparent assumptions, real checks, and quick feedback loops.",
  },
  {
    step: "04",
    title: "Final handoff",
    detail: "Get executive-ready reports, dashboards, and documented code your team owns completely.",
  },
];

export default async function HomePage() {
  const [caseStudies, posts] = await Promise.all([
    getArticles({ content_type: "case_study" }).catch(() => []),
    getArticles({ content_type: "blog_post" }).catch(() => []),
  ]);
  const featured = caseStudies.slice(0, 3);
  const recent = posts.slice(0, 3);
  const featuredGridClass =
    featured.length === 1
      ? "mt-10 max-w-2xl"
      : featured.length === 2
        ? "mt-10 grid grid-cols-1 gap-7 md:grid-cols-2"
        : "mt-10 grid grid-cols-1 gap-7 md:grid-cols-3";
  const recentGridClass =
    recent.length === 1
      ? "mt-8 max-w-2xl"
      : recent.length === 2
        ? "mt-8 grid grid-cols-1 gap-7 md:grid-cols-2"
        : "mt-8 grid grid-cols-1 gap-7 md:grid-cols-3";

  return (
    <>
      <Hero />

      {/* Core toolkit band — crisp light contrast */}
      <section className="border-b border-[#062E27]/10 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-4 px-4 py-6 md:px-6">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5B726D]">
            Core toolkit
          </span>
          <div className="flex flex-wrap items-center gap-x-7 gap-y-2 text-[13.5px] font-medium text-[#1C332E]">
            {TOOLKIT.map((tool) => (
              <span key={tool}>{tool}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive deliverables showcase — soft studio surface */}
      <section className="bg-[#F4F7F6] py-20 md:py-24">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-[#0B8E4C]">
              What you receive
            </p>
            <h2 className="mt-3 font-display text-display-2 font-semibold text-[#062E27]">
              Clean deliverables built for real decisions.
            </h2>
            <p className="mt-4 text-body leading-relaxed text-[#455B56]">
              Explore examples of how Finoptiv turns raw business exports into reporting,
              forecasts, and repeatable workflows.
            </p>
          </div>
          <div className="mt-10">
            <ShowcaseTabs />
          </div>
        </div>
      </section>

      {/* Editorial service ledger — deep forest surface */}
      <section className="bg-[#041814] py-20 md:py-24">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-lime-accent">
                Services
              </p>
              <h2 className="mt-3 font-display text-display-2 font-semibold text-white">
                Focused capabilities, zero agency bloat.
              </h2>
            </div>
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 text-small font-semibold text-lime-accent hover:underline"
            >
              View all services
              <ArrowUpRight size={15} aria-hidden />
            </Link>
          </div>

          <div className="mt-12 grid divide-y divide-white/10 border-y border-white/10 md:grid-cols-2 md:gap-x-12 md:divide-y-0">
            {SERVICES.map((service, index) => (
              <Link
                key={service.href}
                href={service.href}
                className="group flex items-start justify-between gap-6 border-white/10 py-7 transition-colors hover:bg-white/[0.02] md:border-b md:px-3"
              >
                <div className="flex gap-5">
                  <span className="mt-1 font-mono text-caption tabular-nums text-lime-accent">
                    0{index + 1}
                  </span>
                  <div>
                    <h3 className="font-display text-xl font-semibold text-white transition-colors group-hover:text-lime-accent">
                      {service.title}
                    </h3>
                    <p className="mt-2 max-w-md text-small leading-6 text-text-secondary">
                      {service.short}
                    </p>
                  </div>
                </div>
                <ArrowUpRight
                  size={18}
                  aria-hidden
                  className="mt-1 shrink-0 text-white/40 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-lime-accent"
                />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Case Studies — bright white editorial surface */}
      <section className="bg-white py-20 md:py-24">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-xl">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-[#0B8E4C]">
                Selected work
              </p>
              <h2 className="mt-3 font-display text-display-2 font-semibold text-[#062E27]">
                Proof before promises.
              </h2>
            </div>
            <Link
              href="/work"
              className="inline-flex items-center gap-1.5 text-small font-semibold text-[#062E27] hover:text-[#0B8E4C]"
            >
              Browse all case studies
              <ArrowUpRight size={15} aria-hidden />
            </Link>
          </div>

          {featured.length > 0 ? (
            <div className={featuredGridClass}>
              {featured.map((article) => (
                <ArticleCard key={article.id} article={article} variant="light" />
              ))}
            </div>
          ) : (
            <div className="mt-10 rounded-2xl border border-[#062E27]/12 bg-[#F4F7F6] p-8">
              <p className="text-body text-[#455B56]">
                New case studies are being prepared for the public library. Meanwhile, explore our
                service deliverables above or send an email to see relevant sample work.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Transparent 4-step ordering process */}
      <section className="border-t border-[#062E27]/10 bg-[#F4F7F6] py-20 md:py-24">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-[#0B8E4C]">
              How it works
            </p>
            <h2 className="mt-3 font-display text-display-2 font-semibold text-[#062E27]">
              Straightforward from brief to delivery.
            </h2>
          </div>

          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {PROCESS_STEPS.map((item) => (
              <div key={item.step} className="border-t-2 border-[#062E27]/15 pt-5">
                <span className="font-mono text-caption font-semibold tabular-nums text-[#0B8E4C]">
                  {item.step}
                </span>
                <h3 className="mt-3 font-display text-lg font-semibold text-[#062E27]">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-small leading-6 text-[#455B56]">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Founder & Direct Access */}
      <section className="bg-[#041814] py-20 md:py-24">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 md:px-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-lime-accent">
              Direct collaboration
            </p>
            <h2 className="mt-3 font-display text-display-2 font-semibold text-white">
              Work directly with Sourav Dey Soptom.
            </h2>
            <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-text-secondary">
              No account managers or junior hand-offs. You speak directly with the Business &amp;
              Data Analytics specialist scoping the question, cleaning the evidence, and building
              your final deliverable.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <HireMeButton pageTitle="Homepage Founder" label="Discuss your project" />
              <Link
                href="/about"
                className="inline-flex h-11 items-center justify-center rounded-lg border border-white/15 px-5 text-small font-semibold text-white transition-colors hover:border-white/30 hover:bg-white/[0.06]"
              >
                About Finoptiv
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#072620] p-7 md:p-8">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-text-muted">
              What clients value
            </p>
            <dl className="mt-5 divide-y divide-white/10">
              {[
                ["Response time", "Typically within 24 hours"],
                ["Engagement model", "Fixed scope or milestone-based"],
                ["Confidentiality", "Private handling & NDA friendly"],
                ["Ownership", "You keep dashboards, data & code"],
              ].map(([label, value]) => (
                <div key={label} className="flex flex-wrap items-baseline justify-between gap-2 py-3.5">
                  <dt className="text-small text-text-muted">{label}</dt>
                  <dd className="text-small font-semibold text-white">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* Insights & Search — crisp white band */}
      <section className="bg-white py-20 md:py-24">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-[#0B8E4C]">
                Insights
              </p>
              <h2 className="mt-3 font-display text-display-2 font-semibold text-[#062E27]">
                Practical notes &amp; analysis.
              </h2>
            </div>
            <Link
              href="/writing"
              className="inline-flex items-center gap-1.5 text-small font-semibold text-[#062E27] hover:text-[#0B8E4C]"
            >
              View all insights
              <ArrowUpRight size={15} aria-hidden />
            </Link>
          </div>

          <div className="mt-8">
            <SearchBox variant="light" />
          </div>

          {recent.length > 0 && (
            <div className={recentGridClass}>
              {recent.map((article) => (
                <ArticleCard key={article.id} article={article} variant="light" />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Pre-order FAQ */}
      <section className="border-t border-[#062E27]/10 bg-[#F4F7F6] py-20 md:py-24">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 md:px-6 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-[#0B8E4C]">
              FAQ
            </p>
            <h2 className="mt-3 font-display text-display-2 font-semibold text-[#062E27]">
              Before you reach out.
            </h2>
            <p className="mt-4 text-body leading-relaxed text-[#455B56]">
              Quick answers to the most common questions about starting an analytics project.
            </p>
          </div>
          <FaqAccordion />
        </div>
      </section>

      {/* Final conversion CTA */}
      <section className="hero-ambient border-t border-white/10 py-20 md:py-28">
        <div className="mx-auto max-w-4xl px-4 text-center md:px-6">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-lime-accent">
            Ready when you are
          </p>
          <h2 className="mt-4 font-display text-display-2 font-semibold text-white">
            Bring the business question. Leave with a clear, measurable answer.
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-body leading-relaxed text-text-secondary">
            Email your goal directly and get a clear scope, timeline, and honest recommendation
            before making any commitment.
          </p>
          <div className="mt-9 flex flex-col items-center justify-center gap-4">
            <HireMeButton pageTitle="Homepage Bottom CTA" label="Start a project" />
            {OWNER_EMAIL && (
              <p className="text-caption text-text-muted">
                Direct email: <span className="font-mono text-white/80">{OWNER_EMAIL}</span> · Typical reply within 24 hours
              </p>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
