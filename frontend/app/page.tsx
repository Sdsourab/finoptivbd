import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Hero } from "@/components/Hero";
import { ServicesGrid } from "@/components/ServicesGrid";
import { ShowcaseTabs } from "@/components/ShowcaseTabs";
import { FaqAccordion } from "@/components/FaqAccordion";
import { SearchBox } from "@/components/SearchBox";
import { ArticleCard } from "@/components/ArticleCard";
import { HireMeButton } from "@/components/HireMeButton";
import { ContactComposer } from "@/components/ContactComposer";
import { Reveal, ScrollPathDivider } from "@/components/ScrollMotion";
import { ProjectCommunity } from "@/components/ProjectCommunity";
import { getArticles } from "@/lib/api";
import { OWNER_EMAIL, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/constants";
import { FAQ_ITEMS } from "@/lib/faqs";
import { safeJsonLd } from "@/lib/jsonLd";

export const dynamic = "force-dynamic";

export const metadata = {
  title: { absolute: `${SITE_NAME} | Business & Data Analytics Solutions` },
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: SITE_NAME,
    title: `${SITE_NAME} | Business & Data Analytics Solutions`,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    images: [{ url: "/brand/finoptiv-banner.webp", width: 1400, height: 583, alt: "Finoptiv — Data Driven. Insight Focused. Future Ready." }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} | Business & Data Analytics Solutions`,
    description: SITE_DESCRIPTION,
    images: ["/brand/finoptiv-banner.webp"],
  },
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ_ITEMS.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.a,
    },
  })),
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
    detail: "Write your goal right here in the built-in composer—no technical jargon needed.",
  },
  {
    step: "02",
    title: "Clear scope & quote",
    detail: "Receive exact deliverables, timeline, and fixed pricing in writing before starting.",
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
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(faqJsonLd) }}
      />
      <Hero />

      {/* Core toolkit strip — dark forest */}
      <section className="border-b border-white/[0.06] bg-[#051E19]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-4 px-4 py-6 md:px-6">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-lime-accent/85">
            Core toolkit
          </span>
          <div className="flex flex-wrap items-center gap-x-7 gap-y-2 text-[13.5px] font-medium text-white/80">
            {TOOLKIT.map((tool) => (
              <span key={tool}>{tool}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Restored original Finoptiv brand banner & mark + interactive deliverables */}
      <section className="section-emerald py-20 md:py-24">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <Reveal>
            <div className="max-w-2xl">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-lime-accent">
                What you receive
              </p>
              <h2 className="mt-3 font-display text-display-2 font-semibold text-white">
                Clean deliverables built for real decisions.
              </h2>
              <p className="mt-4 text-body leading-relaxed text-text-secondary">
                Explore examples of how Finoptiv turns raw business exports into executive
                reporting, forecasts, and repeatable workflows.
              </p>
            </div>
          </Reveal>

          <Reveal delay={80} className="mt-10">
            <ShowcaseTabs />
          </Reveal>

          {/* Original Finoptiv brand visuals preserved locally as optimized WebPs */}
          <Reveal delay={120} className="mt-14">
            <div className="grid gap-5 lg:grid-cols-[1.5fr_0.5fr]">
              <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#041A16] shadow-signature">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/brand/finoptiv-banner.webp"
                  alt="Finoptiv official brand banner — Data Driven. Insight Focused. Future Ready."
                  width={1400}
                  height={583}
                  loading="lazy"
                  className="block h-full w-full object-cover"
                />
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
                <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#062E27]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/brand/finoptiv-mark.webp"
                    alt="Finoptiv official bar-chart emblem"
                    width={900}
                    height={600}
                    loading="lazy"
                    className="block h-full w-full object-cover"
                  />
                </div>
                <div className="flex items-center justify-center rounded-2xl border border-white/10 bg-white px-6 py-5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/brand/finoptiv-wordmark-dark.webp"
                    alt="Finoptiv wordmark logo"
                    width={1000}
                    height={313}
                    loading="lazy"
                    className="h-auto w-full max-w-[220px] object-contain"
                  />
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <div className="bg-[#041814] py-4">
        <ScrollPathDivider variant="a" />
      </div>

      {/* Showstopping Services bento grid */}
      <section className="bg-[#041814] py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <Reveal>
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-lime-accent">
                  Services
                </p>
                <h2 className="mt-3 font-display text-display-2 font-semibold text-white">
                  Focused capabilities, zero agency bloat.
                </h2>
                <p className="mt-3 text-body text-text-secondary">
                  Pick the exact capability you need—every card links to full deliverables or opens
                  the direct project composer.
                </p>
              </div>
              <Link
                href="/services"
                className="inline-flex shrink-0 items-center gap-1.5 text-small font-semibold text-lime-accent hover:underline"
              >
                View all services
                <ArrowUpRight size={15} aria-hidden />
              </Link>
            </div>
          </Reveal>

          <ServicesGrid />
        </div>
      </section>

      <div className="bg-[#051F1A] py-4">
        <ScrollPathDivider variant="b" />
      </div>

      {/* Featured Case Studies — cohesive dark surface */}
      <section className="section-emerald py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <Reveal>
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div className="max-w-xl">
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-lime-accent">
                  Selected work
                </p>
                <h2 className="mt-3 font-display text-display-2 font-semibold text-white">
                  Proof before promises.
                </h2>
              </div>
              <Link
                href="/work"
                className="inline-flex items-center gap-1.5 text-small font-semibold text-lime-accent hover:underline"
              >
                Browse all case studies
                <ArrowUpRight size={15} aria-hidden />
              </Link>
            </div>
          </Reveal>

          {featured.length > 0 ? (
            <div className={featuredGridClass}>
              {featured.map((article, idx) => (
                <Reveal key={article.id} delay={idx * 80} className="h-full">
                  <ArticleCard article={article} variant="dark" />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="mt-10 rounded-2xl border border-white/10 bg-bg-card p-8">
              <p className="text-body text-text-secondary">
                New case studies are being prepared for the public library. Meanwhile, send a quick
                message below to request relevant sample work.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Transparent 4-step process — deep forest */}
      <section className="border-t border-white/[0.06] bg-[#041814] py-20 md:py-24">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <Reveal>
            <div className="max-w-2xl">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-lime-accent">
                How it works
              </p>
              <h2 className="mt-3 font-display text-display-2 font-semibold text-white">
                Straightforward from brief to delivery.
              </h2>
            </div>
          </Reveal>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PROCESS_STEPS.map((item, idx) => (
              <Reveal key={item.step} delay={idx * 70}>
                <div className="h-full rounded-2xl border border-white/[0.08] bg-[#072620]/75 p-6 transition-colors hover:border-lime-accent/30">
                  <span className="font-mono text-caption font-semibold tabular-nums text-lime-accent">
                    {item.step}
                  </span>
                  <h3 className="mt-3 font-display text-lg font-semibold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-small leading-6 text-text-secondary">{item.detail}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Founder & Direct Access */}
      <section className="section-emerald border-t border-white/[0.06] py-20 md:py-24">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 md:px-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <Reveal>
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
                <HireMeButton pageTitle="Homepage Founder" label="Write to Sourav" />
                <Link
                  href="/about"
                  className="inline-flex h-11 items-center justify-center rounded-lg border border-white/15 px-5 text-small font-semibold text-white transition-colors hover:border-lime-accent/35 hover:bg-white/[0.06]"
                >
                  About Finoptiv
                </Link>
              </div>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div className="rounded-2xl border border-white/10 bg-[#041814]/80 p-7 md:p-8">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-lime-accent/90">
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
          </Reveal>
        </div>
      </section>

      {/* Insights & Search — dark */}
      <section className="border-t border-white/[0.06] bg-[#041814] py-20 md:py-24">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <Reveal>
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-lime-accent">
                  Insights
                </p>
                <h2 className="mt-3 font-display text-display-2 font-semibold text-white">
                  Practical notes &amp; analysis.
                </h2>
              </div>
              <Link
                href="/writing"
                className="inline-flex items-center gap-1.5 text-small font-semibold text-lime-accent hover:underline"
              >
                View all insights
                <ArrowUpRight size={15} aria-hidden />
              </Link>
            </div>
          </Reveal>

          <div className="mt-8">
            <SearchBox variant="dark" />
          </div>

          {recent.length > 0 && (
            <div className={recentGridClass}>
              {recent.map((article) => (
                <ArticleCard key={article.id} article={article} variant="dark" />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Pre-order FAQ — dark */}
      <section className="section-emerald border-t border-white/[0.06] py-20 md:py-24">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 md:px-6 lg:grid-cols-[0.8fr_1.2fr]">
          <Reveal>
            <div>
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-lime-accent">
                FAQ
              </p>
              <h2 className="mt-3 font-display text-display-2 font-semibold text-white">
                Before you reach out.
              </h2>
              <p className="mt-4 text-body leading-relaxed text-text-secondary">
                Quick answers to the most common questions about starting an analytics project.
              </p>
            </div>
          </Reveal>
          <Reveal delay={80}>
            <FaqAccordion />
          </Reveal>
        </div>
      </section>

      <div className="bg-[#041814] py-4">
        <ScrollPathDivider variant="a" />
      </div>

      {/* Public Community Guestbook, Reactions & Overall Reviews */}
      <section id="community" className="border-t border-white/[0.06] bg-[#041814] py-20 md:py-24">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <Reveal>
            <ProjectCommunity
              articleId={null}
              title="Public comments, reactions & reviews"
              subtitle="Share your honest thoughts on Finoptiv, drop a public note, or leave a star rating — no account needed."
            />
          </Reveal>
        </div>
      </section>

      {/* Inline Built-in Email Composer & Feedback Section */}
      <section id="contact" className="hero-ambient border-t border-white/[0.06] py-20 md:py-24">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 md:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          <Reveal>
            <div>
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-lime-accent">
                Direct message &amp; feedback
              </p>
              <h2 className="mt-4 font-display text-display-2 font-semibold text-white">
                Write your own message—no mail app needed.
              </h2>
              <p className="mt-5 text-body leading-relaxed text-text-secondary">
                Start a project, share feedback on any case study, or ask a quick question in
                English or Bangla. Messages go straight to Sourav&apos;s inbox—with Gmail Web and
                Copy fallbacks always available below.
              </p>
              {OWNER_EMAIL && (
                <div className="mt-8 rounded-2xl border border-white/10 bg-[#072620]/70 p-5">
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-text-muted">
                    Direct email
                  </p>
                  <p className="mt-1.5 font-mono text-small font-medium text-lime-accent">
                    {OWNER_EMAIL}
                  </p>
                  <p className="mt-2 text-caption text-text-muted">
                    Typical reply within 24 hours · Confidential &amp; NDA friendly
                  </p>
                </div>
              )}
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div className="rounded-3xl border border-white/12 bg-[#06241E]/95 p-6 shadow-signature md:p-8">
              <ContactComposer defaultType="project" pageContext="Homepage" />
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
