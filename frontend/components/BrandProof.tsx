import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const DELIVERABLES = [
  {
    src: "/brand/bi-dashboard.webp",
    tag: "Dashboards & BI",
    title: "Executive KPI Reporting",
    description:
      "Clean, single-page performance dashboards highlighting revenue, margin, churn, and segment trends at a glance.",
    href: "/services/dashboard-analytics",
    alt: "Clean executive business intelligence dashboard mockup with emerald and lime charts",
  },
  {
    src: "/brand/forecast-chart.webp",
    tag: "Forecasting",
    title: "Demand & Revenue Scenarios",
    description:
      "Time-series projections with confidence bands so teams can plan inventory, cash flow, and growth targets realistically.",
    href: "/services/forecasting",
    alt: "Revenue forecasting line chart with confidence interval fan band on dark emerald background",
  },
  {
    src: "/brand/data-workflow.webp",
    tag: "Automation",
    title: "Repeatable Data Pipelines",
    description:
      "Messy exports turned into clean, validated SQL and Python workflows that refresh executive reports automatically.",
    href: "/services/sql-python",
    alt: "Isometric illustration showing raw spreadsheets flowing into an automated executive analytics report",
  },
];

export function BrandProof() {
  return (
    <section className="mx-auto max-w-6xl space-y-12 px-4 py-12 md:px-6">
      {/* Original Finoptiv brand identity assets (restored locally as optimized WebPs) */}
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-lime-accent">
          Finoptiv Brand Identity
        </p>
        <div className="mt-5 grid gap-5 lg:grid-cols-[1.45fr_0.55fr]">
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#041A16] shadow-signature">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/finoptiv-banner.webp"
              alt="Finoptiv official brand banner — Data Driven. Insight Focused. Future Ready."
              width={1400}
              height={583}
              loading="lazy"
              className="block h-auto w-full object-cover"
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#062E27]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/brand/finoptiv-mark.webp"
                alt="Finoptiv official bar-chart emblem and wordmark"
                width={900}
                height={600}
                loading="lazy"
                className="block h-full w-full object-cover"
              />
            </div>

            <div className="flex items-center justify-center rounded-2xl border border-white/10 bg-[#EDF2F0] px-8 py-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/brand/finoptiv-wordmark-dark.webp"
                alt="Finoptiv dark wordmark logo"
                width={1000}
                height={313}
                loading="lazy"
                className="h-auto w-full max-w-[260px] object-contain"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Deliverable visual showcase */}
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-lime-accent">
          Deliverable Styles
        </p>
        <div className="mt-5 grid gap-6 md:grid-cols-3">
          {DELIVERABLES.map((item) => (
            <Link
              key={item.src}
              href={item.href}
              className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-bg-card transition-all duration-300 hover:-translate-y-1 hover:border-lime-accent/35"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#041A16]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.src}
                  alt={item.alt}
                  width={1152}
                  height={864}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-1 flex-col p-6">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-lime-accent">
                  {item.tag}
                </p>
                <h3 className="mt-2 font-display text-xl font-semibold text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-small leading-6 text-text-secondary">
                  {item.description}
                </p>
                <span className="mt-auto inline-flex items-center gap-1 pt-5 text-caption font-semibold text-white/80 group-hover:text-lime-accent">
                  Explore service
                  <ArrowUpRight size={14} aria-hidden />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
