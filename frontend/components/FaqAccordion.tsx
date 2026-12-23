"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

const FAQS = [
  {
    q: "What do I need to send to get started?",
    a: "Just a short note using the composer below describing your business question, what data you currently have (Excel, CSV, SQL, or exports), and your preferred timeline. You don't need a technical specification.",
  },
  {
    q: "How are projects scoped and priced?",
    a: "Every engagement receives a clear written scope, exact deliverables, timeline, and fixed quote before any work begins—so there are no surprise hours or vague retainers.",
  },
  {
    q: "Is my business data kept confidential?",
    a: "Yes. Your files and metrics are used strictly for your engagement, never published without written permission, and anonymized before any portfolio mention. NDAs are welcome.",
  },
  {
    q: "What formats will I actually receive at the end?",
    a: "Depending on the project: an interactive dashboard, a clean Excel/Sheets model, an executive PDF/slide summary, and well-documented SQL or Python files you own and can rerun anytime.",
  },
];

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="divide-y divide-white/10 border-y border-white/10">
      {FAQS.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={item.q}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              className="flex w-full items-center justify-between gap-6 py-5 text-left transition-colors hover:text-lime-accent"
            >
              <span className="font-display text-lg font-semibold text-white">
                {item.q}
              </span>
              <Plus
                size={19}
                aria-hidden
                className={[
                  "shrink-0 text-lime-accent transition-transform duration-200",
                  isOpen ? "rotate-45" : "",
                ].join(" ")}
              />
            </button>
            {isOpen && (
              <p className="max-w-3xl pb-6 text-body leading-relaxed text-text-secondary">
                {item.a}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
