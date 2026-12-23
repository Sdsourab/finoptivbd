"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { FAQ_ITEMS } from "@/lib/faqs";

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="divide-y divide-white/10 border-y border-white/10">
      {FAQ_ITEMS.map((item, idx) => {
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
