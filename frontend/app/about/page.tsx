import Link from "next/link";
import { Check } from "lucide-react";
import { HireMeButton } from "@/components/HireMeButton";
import { SITE_NAME, SITE_URL } from "@/lib/constants";
import { safeJsonLd } from "@/lib/jsonLd";
import { breadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "About Finoptiv & Sourav Dey Soptom",
  description:
    "About Finoptiv (Finoptiv BD) and founder Sourav Dey Soptom — a business and data analytics practice combining management thinking, data craft, and technology.",
  path: "/about",
  keywords: ["Finoptiv", "Finoptiv BD", "Sourav Dey Soptom", "Sourab Dey", "Sdsourab", "data analyst Bangladesh"],
});

export default function AboutPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "AboutPage",
        name: `About ${SITE_NAME}`,
        url: `${SITE_URL}/about`,
        mainEntity: { "@id": `${SITE_URL}/#founder` },
      },
      breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "About", path: "/about" },
      ]),
    ],
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 md:px-6 md:py-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-lime-accent">
        About
      </p>
      <h1 className="mt-4 max-w-3xl font-display text-display-2 font-semibold text-white">
        Business thinking, data craft, and technology under one roof.
      </h1>
      <p className="mt-5 max-w-3xl text-[17px] leading-relaxed text-text-secondary">
        Finoptiv is a focused analytics practice led by Sourav Dey Soptom—built to turn business
        questions into clear analysis, executive dashboards, realistic forecasts, and repeatable
        workflows.
      </p>

      <div className="mt-12 grid gap-8 md:grid-cols-2">
        <section className="rounded-2xl border border-white/10 bg-bg-card p-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-lime-accent">
            The approach
          </p>
          <h2 className="mt-3 font-display text-xl font-semibold text-white">
            Start from the decision.
          </h2>
          <p className="mt-3 text-small leading-6 text-text-secondary">
            Strong analytics isn&apos;t a pile of charts. Every project begins with what you need to
            decide, then works backward to the data, method, validation, and recommendation.
          </p>
        </section>

        <section className="rounded-2xl border border-white/10 bg-bg-card p-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-lime-accent">
            The toolkit
          </p>
          <h2 className="mt-3 font-display text-xl font-semibold text-white">
            Business × Data × Technology.
          </h2>
          <p className="mt-3 text-small leading-6 text-text-secondary">
            SQL, Python, BI dashboards, forecasting, statistical analysis, and practical AI
            automation—applied only where they measurably improve the outcome.
          </p>
        </section>
      </div>

      <section className="mt-10 rounded-3xl border border-white/10 bg-[#072620] p-8 md:p-12">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-lime-accent">
          Founder / Lead Analyst
        </p>
        <h2 className="mt-3 font-display text-display-2 font-semibold text-white">
          Sourav Dey Soptom
        </h2>
        <p className="mt-4 max-w-3xl text-body leading-relaxed text-text-secondary">
          A BBA Management student and technology-focused builder working across business analysis,
          data analytics, management information systems, AI automation, and practical digital
          products.
        </p>

        <ul className="mt-6 grid gap-3 text-small text-white/85 sm:grid-cols-2">
          {[
            "Direct collaboration with zero agency hand-offs",
            "Transparent assumptions and reproducible code",
            "Clear scope, pricing & timeline before starting",
            "Confidential data handling & NDA friendly",
          ].map((item) => (
            <li key={item} className="flex items-center gap-2.5">
              <Check size={15} className="shrink-0 text-lime-accent" aria-hidden />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="mt-8 flex flex-wrap items-center gap-4">
          <HireMeButton pageTitle="About" label="Start a project" />
          <Link
            href="/work"
            className="inline-flex h-11 items-center rounded-lg border border-white/15 px-5 text-small font-semibold text-white hover:bg-white/5"
          >
            Explore the work →
          </Link>
        </div>
      </section>
    </div>
  );
}
