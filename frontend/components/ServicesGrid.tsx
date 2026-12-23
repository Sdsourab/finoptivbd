"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  BarChart3,
  Bot,
  BriefcaseBusiness,
  Code2,
  LineChart,
  PieChart,
} from "lucide-react";
import { useContactModal } from "./ContactProvider";
import { Reveal } from "./ScrollMotion";

const CAPABILITIES = [
  {
    index: "01",
    title: "Data Analysis",
    description:
      "Clean messy spreadsheets, diagnose KPI shifts, segment customers, and surface the drivers that actually explain performance.",
    tags: ["KPI Diagnosis", "Segmentation", "EDA"],
    href: "/services/data-analysis",
    icon: BarChart3,
    featured: true,
    metric: "Raw exports → Clear findings",
  },
  {
    index: "02",
    title: "Business Analysis",
    description:
      "Frame complex business problems into structured requirements, break-even models, and executive-ready decision memos.",
    tags: ["Requirements", "Unit Economics", "Decision Memos"],
    href: "/services/business-analysis",
    icon: BriefcaseBusiness,
    featured: false,
    metric: "Ambiguity → Clear action plan",
  },
  {
    index: "03",
    title: "Dashboards & BI",
    description:
      "Build calm, single-screen KPI dashboards so founders and managers check revenue, margin, and retention in seconds.",
    tags: ["Executive BI", "Power BI / Looker", "KPI Dictionary"],
    href: "/services/dashboard-analytics",
    icon: PieChart,
    featured: true,
    metric: "10 tabs → 1 live dashboard",
  },
  {
    index: "04",
    title: "Forecasting",
    description:
      "Estimate demand, sales, and cash-flow scenarios with honest confidence intervals instead of single optimistic guesses.",
    tags: ["Time Series", "Scenarios", "Risk Bands"],
    href: "/services/forecasting",
    icon: LineChart,
    featured: false,
    metric: "History → Scenario ranges",
  },
  {
    index: "05",
    title: "SQL & Python",
    description:
      "Automate repeatable data cleaning, validation checks, and weekly reporting scripts you own outright with clean documentation.",
    tags: ["SQL Queries", "Pandas / ETL", "QA Checks"],
    href: "/services/sql-python",
    icon: Code2,
    featured: false,
    metric: "Manual work → Automated script",
  },
  {
    index: "06",
    title: "AI & Automation",
    description:
      "Apply practical predictive models, document triage, and workflow automation only where they measurably save team hours.",
    tags: ["Predictive Models", "AI Workflows", "Automation"],
    href: "/services/ai-automation",
    icon: Bot,
    featured: false,
    metric: "Repetitive ops → Smart workflows",
  },
] as const;

export function ServicesGrid() {
  const { openContact } = useContactModal();

  return (
    <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {CAPABILITIES.map((item, idx) => {
        const Icon = item.icon;
        return (
          <Reveal key={item.href} delay={idx * 65} className="h-full">
            <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/[0.09] bg-gradient-to-b from-[#083028] to-[#051F1A] p-6 transition-all duration-300 hover:-translate-y-1.5 hover:border-lime-accent/40 hover:shadow-[0_24px_70px_-24px_rgba(183,224,0,0.18)]">
              {/* Animated SVG top accent path drawing on hover */}
              <svg
                aria-hidden="true"
                viewBox="0 0 320 4"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-x-0 top-0 h-[3px] w-full"
              >
                <line
                  x1="0"
                  y1="2"
                  x2="320"
                  y2="2"
                  stroke="#B7E000"
                  strokeWidth="3"
                  strokeDasharray="320"
                  strokeDashoffset="320"
                  className="transition-[stroke-dashoffset] duration-500 ease-out group-hover:[stroke-dashoffset:0]"
                />
              </svg>

              {/* Header row: sculpted icon + index */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-lime-accent/20 bg-lime-accent/[0.08] text-lime-accent transition-transform duration-300 group-hover:scale-105 group-hover:bg-lime-accent group-hover:text-[#041814]">
                  <Icon size={22} strokeWidth={1.9} aria-hidden />
                </div>
                <span className="font-mono text-caption tabular-nums text-white/35 transition-colors group-hover:text-lime-accent">
                  {item.index}
                </span>
              </div>

              {/* Outcome chip */}
              <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.12em] text-emerald-green">
                {item.metric}
              </p>

              <h3 className="mt-2 font-display text-xl font-semibold text-white transition-colors group-hover:text-lime-accent">
                {item.title}
              </h3>

              <p className="mt-2.5 text-small leading-relaxed text-text-secondary">
                {item.description}
              </p>

              {/* Deliverable tags */}
              <div className="mt-5 flex flex-wrap gap-1.5">
                {item.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-[11px] font-medium text-white/75"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {/* Action row */}
              <div className="mt-auto flex items-center justify-between gap-3 border-t border-white/[0.08] pt-5" style={{ marginTop: "1.5rem" }}>
                <Link
                  href={item.href}
                  className="inline-flex items-center gap-1 text-caption font-semibold text-white transition-colors hover:text-lime-accent"
                >
                  Details
                  <ArrowUpRight size={14} aria-hidden />
                </Link>
                <button
                  type="button"
                  onClick={() =>
                    openContact({
                      type: "project",
                      pageContext: item.title,
                      subject: `Project inquiry — ${item.title}`,
                    })
                  }
                  className="text-caption font-medium text-lime-accent/90 underline-offset-4 transition-colors hover:text-lime-accent hover:underline"
                >
                  Order / ask →
                </button>
              </div>
            </article>
          </Reveal>
        );
      })}
    </div>
  );
}
