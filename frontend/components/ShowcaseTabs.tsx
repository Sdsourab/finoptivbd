"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Check } from "lucide-react";

const TABS = [
  {
    id: "dashboards",
    label: "KPI Dashboards",
    eyebrow: "Executive Reporting",
    title: "See revenue, margins, and retention on one calm screen.",
    description:
      "Replace fragile multi-tab spreadsheets with a structured dashboard designed around the exact decisions your leadership checks every week.",
    deliverables: [
      "Cleaned KPI definitions and metric dictionary",
      "Executive overview plus drill-down segments",
      "Hand-off documentation your team can refresh",
    ],
    image: "/brand/bi-dashboard.webp",
    alt: "Clean executive business intelligence dashboard mockup with emerald and lime charts",
    href: "/services/dashboard-analytics",
    cta: "Explore Dashboards & BI",
    surface: "bg-[#F4F7F6]",
  },
  {
    id: "forecasting",
    label: "Forecasting",
    eyebrow: "Scenario Planning",
    title: "Plan inventory, cash flow, and growth with realistic ranges.",
    description:
      "Go beyond a single optimistic guess. Every forecast pairs historical trends with clear upper and lower scenarios so risk stays visible.",
    deliverables: [
      "Baseline plus conservative/upside scenarios",
      "Model accuracy checks on past holdout periods",
      "Plain-English assumptions and sensitivity notes",
    ],
    image: "/brand/forecast-chart.webp",
    alt: "Demand and revenue forecasting chart with emerald confidence interval band",
    href: "/services/forecasting",
    cta: "Explore Forecasting",
    surface: "bg-[#062E27]",
  },
  {
    id: "automation",
    label: "Data Pipelines",
    eyebrow: "SQL, Python & Automation",
    title: "Turn scattered exports into repeatable, audit-ready reports.",
    description:
      "Stop cleaning the same CSV files manually every Monday. Automate extraction, validation, and executive report formatting cleanly.",
    deliverables: [
      "Validated SQL queries or documented Python scripts",
      "Automated duplicate, missing-value & outlier checks",
      "Portable deliverables you own outright",
    ],
    image: "/brand/data-workflow.webp",
    alt: "Isometric illustration of raw spreadsheets flowing into an automated executive analytics report",
    href: "/services/sql-python",
    cta: "Explore SQL & Python",
    surface: "bg-[#F4F7F6]",
  },
] as const;

export function ShowcaseTabs() {
  const [activeId, setActiveId] = useState<(typeof TABS)[number]["id"]>("dashboards");
  const active = TABS.find((tab) => tab.id === activeId) ?? TABS[0];

  return (
    <div>
      <div
        role="tablist"
        aria-label="Deliverable previews"
        className="inline-flex flex-wrap gap-1 rounded-xl border border-[#062E27]/10 bg-white p-1.5 shadow-[0_1px_2px_rgba(4,24,20,0.04)]"
      >
        {TABS.map((tab) => {
          const isSelected = tab.id === activeId;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveId(tab.id)}
              className={[
                "rounded-lg px-4 py-2 text-small font-semibold transition-all duration-200",
                isSelected
                  ? "bg-[#062E27] text-white shadow-sm"
                  : "text-[#475E59] hover:bg-[#F4F7F6] hover:text-[#062E27]",
              ].join(" ")}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="mt-8 grid items-center gap-10 rounded-3xl border border-[#062E27]/10 bg-white p-6 shadow-editorial md:p-10 lg:grid-cols-[1.08fr_0.92fr]">
        <div className={`overflow-hidden rounded-2xl border border-[#062E27]/10 ${active.surface}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={active.image}
            alt={active.alt}
            width={1152}
            height={864}
            loading="lazy"
            className="block aspect-[4/3] h-auto w-full object-cover"
          />
        </div>

        <div className="lg:pl-2">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-[#0B8E4C]">
            {active.eyebrow}
          </p>
          <h3 className="mt-3 font-display text-display-3 font-semibold text-[#062E27]">
            {active.title}
          </h3>
          <p className="mt-4 text-body leading-relaxed text-[#455B56]">
            {active.description}
          </p>

          <ul className="mt-6 space-y-3 border-t border-[#062E27]/10 pt-6">
            {active.deliverables.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-small text-[#1F3530]">
                <Check size={16} className="mt-0.5 shrink-0 text-[#0B8E4C]" aria-hidden />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <Link
            href={active.href}
            className="group mt-7 inline-flex items-center gap-1.5 text-small font-semibold text-[#062E27] transition-colors hover:text-[#0B8E4C]"
          >
            {active.cta}
            <ArrowUpRight
              size={16}
              className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden
            />
          </Link>
        </div>
      </div>
    </div>
  );
}
