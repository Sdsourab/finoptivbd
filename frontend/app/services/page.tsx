import { ServicesGrid } from "@/components/ServicesGrid";
import { HireMeButton } from "@/components/HireMeButton";
import { ScrollPathDivider } from "@/components/ScrollMotion";
import { getServices } from "@/lib/api";
import { SERVICES, SITE_NAME, SITE_URL } from "@/lib/constants";
import { safeJsonLd } from "@/lib/jsonLd";
import { breadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export const revalidate = 60;

export const metadata = buildPageMetadata({
  title: "Business & Data Analytics Services",
  description:
    "Explore Finoptiv services for data analysis, business analysis, executive KPI dashboards, demand forecasting, SQL/Python analytics, and practical AI automation.",
  path: "/services",
  keywords: ["Finoptiv services", "business analytics", "data analysis", "Power BI dashboards", "forecasting", "AI automation"],
});

export default async function ServicesPage() {
  const services = await getServices().catch(() => []);
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: `${SITE_NAME} — Business & Data Analytics Services`,
        url: `${SITE_URL}/services`,
        mainEntity: {
          "@type": "ItemList",
          itemListElement: SERVICES.map((s, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            name: s.title,
            url: `${SITE_URL}${s.href}`,
          })),
        },
      },
      breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Services", path: "/services" },
      ]),
    ],
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 md:px-6 md:py-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <div className="max-w-3xl">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-lime-accent">
          Services
        </p>
        <h1 className="mt-4 font-display text-display-2 font-semibold text-white">
          Focused capabilities, zero agency bloat.
        </h1>
        <p className="mt-5 text-[17px] leading-relaxed text-text-secondary">
          Practical support for teams that need cleaner data, clearer reporting, reliable
          forecasts, and recommendations they can act on immediately.
        </p>
      </div>

      <ServicesGrid />

      {services.length > 0 && (
        <section className="mt-20">
          <ScrollPathDivider variant="a" />
          <p className="mt-10 font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-lime-accent">
            Live catalogue
          </p>
          <h2 className="mt-3 font-display text-display-3 font-semibold text-white">
            Published service offerings
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {services.map((service) => (
              <div
                key={service.id}
                className="flex flex-col rounded-2xl border border-white/10 bg-bg-card p-7"
              >
                <h3 className="font-display text-xl font-semibold text-white">{service.name}</h3>
                <p className="mt-2.5 text-small leading-6 text-text-secondary">
                  {service.description}
                </p>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-6">
                  <span className="font-mono text-small tabular-nums text-lime-accent">
                    {service.starting_price_usd != null
                      ? `From $${service.starting_price_usd}`
                      : "Custom scope quote"}
                  </span>
                  {service.related_case_study_slug && (
                    <Link
                      href={`/work/${encodeURIComponent(service.related_case_study_slug)}`}
                      className="inline-flex items-center gap-1 text-caption font-semibold text-white/80 hover:text-lime-accent"
                    >
                      Related case study
                      <ArrowUpRight size={13} aria-hidden />
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="mt-20 rounded-3xl border border-white/10 bg-[#072620] p-8 md:p-12">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-lime-accent">
          Start with a brief
        </p>
        <h2 className="mt-3 max-w-2xl font-display text-display-3 font-semibold text-white">
          Have a specific business question?
        </h2>
        <p className="mt-3 max-w-2xl text-body leading-relaxed text-text-secondary">
          Open the direct composer to share your goal and data—you will receive a clear written
          scope, deliverables list, and fixed quote before committing.
        </p>
        <div className="mt-7">
          <HireMeButton pageTitle="Services" label="Write a project brief" />
        </div>
      </section>
    </div>
  );
}
