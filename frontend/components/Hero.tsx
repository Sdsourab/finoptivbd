import Link from "next/link";
import { Check } from "lucide-react";
import { HireMeButton } from "./HireMeButton";

const TRUST_POINTS = [
  "Clear scope & fixed timeline upfront",
  "Reproducible SQL & Python files",
  "Direct work with the analyst",
];

export function Hero() {
  return (
    <section className="hero-ambient relative overflow-hidden border-b border-white/[0.08]">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 md:px-6 md:py-24 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14 lg:py-28">
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-lime-accent">
            Business &amp; Data Analytics
          </p>

          <h1 className="mt-5 font-display text-display-1 font-semibold text-white">
            Turn messy business data into confident decisions.
          </h1>

          <p className="mt-6 max-w-xl text-[17px] leading-[1.68] text-text-secondary md:text-[18px]">
            Decision-ready dashboards, accurate forecasts, and clean SQL/Python workflows—built
            directly for founders and teams who need answers they can act on.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <HireMeButton pageTitle="Homepage Hero" label="Start a project" />
            <Link
              href="/work"
              className="inline-flex h-11 items-center justify-center rounded-lg border border-white/15 bg-white/[0.03] px-5 text-small font-semibold text-white transition-colors hover:border-white/30 hover:bg-white/[0.08]"
            >
              View case studies
            </Link>
          </div>

          <ul className="mt-9 flex flex-col gap-2.5 text-small text-white/75 sm:flex-row sm:flex-wrap sm:gap-x-6 sm:gap-y-2">
            {TRUST_POINTS.map((point) => (
              <li key={point} className="flex items-center gap-2">
                <Check size={15} className="shrink-0 text-lime-accent" aria-hidden />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative">
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#041A16] shadow-signature">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/hero-showcase.webp"
              alt="Finoptiv modern business and financial analytics dashboard showing revenue growth curves and KPI visuals"
              width={1344}
              height={756}
              decoding="async"
              fetchPriority="high"
              className="block h-auto w-full object-cover"
            />
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 px-1 text-caption text-text-muted">
            <span className="font-mono uppercase tracking-[0.12em]">Deliverable preview</span>
            <span>Dashboards · Forecasting · Automated reporting</span>
          </div>
        </div>
      </div>
    </section>
  );
}
