import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { HireMeButton } from "@/components/HireMeButton";
import { getServices } from "@/lib/api";
import { SERVICES } from "@/lib/constants";

export const revalidate = 60;

export const metadata = {
  title: "Business & Data Analytics Services",
  description:
    "Explore Finoptiv services for data analysis, business analysis, dashboards, forecasting, SQL/Python, and AI-enabled analytics.",
};

export default async function ServicesPage() {
  const services = await getServices().catch(() => []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 md:px-6 md:py-24">
      <div className="max-w-3xl">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-lime-accent">
          Services
        </p>
        <h1 className="mt-4 font-display text-display-2 font-semibold text-white">
          Business &amp; Data Analytics solutions designed around outcomes.
        </h1>
        <p className="mt-5 text-[17px] leading-relaxed text-text-secondary">
          Practical support for teams that need cleaner data, clearer reporting, reliable
          forecasts, and recommendations they can act on immediately.
        </p>
      </div>

      <div className="mt-14 grid divide-y divide-white/10 border-y border-white/10 md:grid-cols-2 md:gap-x-12 md:divide-y-0">
        {SERVICES.map((service, index) => (
          <Link
            key={service.href}
            href={service.href}
            className="group flex items-start justify-between gap-6 border-white/10 py-8 transition-colors hover:bg-white/[0.02] md:border-b md:px-3"
          >
            <div className="flex gap-5">
              <span className="mt-1 font-mono text-caption tabular-nums text-lime-accent">
                0{index + 1}
              </span>
              <div>
                <h2 className="font-display text-xl font-semibold text-white transition-colors group-hover:text-lime-accent">
                  {service.title}
                </h2>
                <p className="mt-2 max-w-md text-small leading-6 text-text-secondary">
                  {service.short}
                </p>
              </div>
            </div>
            <ArrowUpRight
              size={18}
              aria-hidden
              className="mt-1 shrink-0 text-white/40 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-lime-accent"
            />
          </Link>
        ))}
      </div>

      {services.length > 0 && (
        <section className="mt-20">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-lime-accent">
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
          Share the problem and whatever data you already have. You will receive a clear written
          scope, deliverables list, and fixed quote before committing.
        </p>
        <div className="mt-7">
          <HireMeButton pageTitle="Services" label="Request a scope" />
        </div>
      </section>
    </div>
  );
}
