import Link from "next/link";
import { Check } from "lucide-react";
import { HireMeButton } from "./HireMeButton";
import { SITE_NAME, SITE_URL } from "@/lib/constants";
import { safeJsonLd } from "@/lib/jsonLd";
import { breadcrumbJsonLd } from "@/lib/seo";

export function ServiceDetail({
  title,
  description,
  deliverables,
  bestFor,
  pageTitle,
  slug,
}: {
  title: string;
  description: string;
  deliverables: string[];
  bestFor: string[];
  pageTitle: string;
  slug?: string;
}) {
  const servicePath = slug ? `/services/${slug}` : "/services";
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: `${title} — ${SITE_NAME}`,
        serviceType: title,
        description,
        url: `${SITE_URL}${servicePath}`,
        provider: { "@id": `${SITE_URL}/#organization` },
        areaServed: [{ "@type": "Country", name: "Bangladesh" }, { "@type": "Place", name: "Worldwide" }],
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: `${title} Deliverables`,
          itemListElement: deliverables.map((item) => ({
            "@type": "Offer",
            itemOffered: { "@type": "Service", name: item },
          })),
        },
      },
      breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Services", path: "/services" },
        { name: title, path: servicePath },
      ]),
    ],
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 md:px-6 md:py-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <nav aria-label="Breadcrumb" className="text-small text-text-muted">
        <Link href="/" className="hover:text-lime-accent">Home</Link>
        <span className="mx-2">/</span>
        <Link href="/services" className="hover:text-lime-accent">Services</Link>
        <span className="mx-2">/</span>
        <span className="text-lime-accent">{title}</span>
      </nav>

      <div className="mt-8 max-w-3xl">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-lime-accent">
          Finoptiv service
        </p>
        <h1 className="mt-3 font-display text-display-2 font-semibold text-white">{title}</h1>
        <p className="mt-5 text-[17px] leading-relaxed text-text-secondary">{description}</p>
      </div>

      <div className="mt-12 grid gap-8 md:grid-cols-2">
        <section className="rounded-2xl border border-white/10 bg-bg-card p-8">
          <h2 className="font-display text-xl font-semibold text-white">Typical deliverables</h2>
          <ul className="mt-6 space-y-3.5 text-small leading-6 text-text-secondary">
            {deliverables.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <Check size={16} className="mt-0.5 shrink-0 text-lime-accent" aria-hidden />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-white/10 bg-bg-card p-8">
          <h2 className="font-display text-xl font-semibold text-white">A strong fit when…</h2>
          <ul className="mt-6 space-y-3.5 text-small leading-6 text-text-secondary">
            {bestFor.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <Check size={16} className="mt-0.5 shrink-0 text-emerald-green" aria-hidden />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="mt-10 rounded-3xl border border-white/10 bg-[#072620] p-8 md:p-10">
        <h2 className="font-display text-display-3 font-semibold text-white">
          Scope this clearly before you commit.
        </h2>
        <p className="mt-3 max-w-2xl text-small leading-6 text-text-secondary">
          Send a quick email with your goal and available data, and get a concrete plan, timeline,
          and quote.
        </p>
        <div className="mt-7 flex flex-wrap items-center gap-4">
          <HireMeButton pageTitle={pageTitle} label="Start a project" />
          <Link
            href="/work"
            className="inline-flex h-11 items-center rounded-lg border border-white/15 px-5 text-small font-semibold text-white hover:bg-white/5"
          >
            See case studies →
          </Link>
        </div>
      </section>
    </div>
  );
}
