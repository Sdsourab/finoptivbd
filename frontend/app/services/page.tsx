import Link from "next/link";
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
    <div className="mx-auto max-w-6xl px-4 py-16 md:px-6 md:py-20">
      <div className="max-w-3xl">
        <p className="font-mono text-caption uppercase tracking-[0.18em] text-lime-accent">Services</p>
        <h1 className="mt-3 font-display text-display-2 font-semibold">
          Business &amp; Data Analytics solutions.
        </h1>
        <p className="mt-4 text-body leading-7 text-text-secondary">
          Practical support for teams that need cleaner data, clearer reporting, stronger analysis, and better decisions.
        </p>
      </div>

      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {SERVICES.map((service, index) => (
          <Link
            key={service.href}
            href={service.href}
            className="group rounded-2xl border border-white/10 bg-bg-card p-6 transition-all hover:-translate-y-0.5 hover:border-lime-accent/40 hover:bg-bg-hover"
          >
            <div className="font-mono text-caption text-lime-accent">0{index + 1}</div>
            <h2 className="mt-8 font-display text-display-4 font-medium group-hover:text-lime-accent">
              {service.title}
            </h2>
            <p className="mt-3 text-small leading-6 text-text-secondary">{service.short}</p>
            <div className="mt-6 text-caption font-semibold text-white/70 group-hover:text-white">
              Learn more →
            </div>
          </Link>
        ))}
      </div>

      {services.length > 0 && (
        <section className="mt-20">
          <p className="font-mono text-caption uppercase tracking-[0.18em] text-lime-accent">
            Live catalogue
          </p>
          <h2 className="mt-3 font-display text-display-3 font-medium">
            Published service offerings
          </h2>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {services.map((service) => (
              <div key={service.id} className="rounded-2xl border border-white/10 bg-bg-card p-6">
                <h3 className="font-display text-display-4 font-medium">{service.name}</h3>
                <p className="mt-2 text-small text-text-secondary">{service.description}</p>
                <div className="mt-5 font-mono text-small text-lime-accent">
                  {service.starting_price_usd != null
                    ? `From $${service.starting_price_usd}`
                    : "Contact for pricing"}
                </div>
                {service.related_case_study_slug && (
                  <Link
                    href={`/work/${encodeURIComponent(service.related_case_study_slug)}`}
                    className="mt-3 inline-block text-caption text-text-secondary hover:text-lime-accent hover:underline"
                  >
                    See related case study →
                  </Link>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="mt-16 rounded-3xl border border-lime-accent/20 bg-bg-card p-8 md:p-10">
        <h2 className="font-display text-display-3 font-medium">
          Have a specific business problem?
        </h2>
        <p className="mt-3 max-w-2xl text-small leading-6 text-text-secondary">
          Start with the problem and the data you already have. We can scope the analysis around the decision you actually need to make.
        </p>
        <div className="mt-6">
          <HireMeButton pageTitle="Services" />
        </div>
      </section>
    </div>
  );
}
