"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import type { InquiryType } from "@/lib/types";
import { ContactComposer } from "./ContactComposer";

interface ContactModalOptions {
  type?: InquiryType;
  subject?: string;
  pageContext?: string;
}

interface ContactContextValue {
  openContact: (options?: ContactModalOptions) => void;
  closeContact: () => void;
}

const ContactContext = createContext<ContactContextValue | null>(null);

export function useContactModal() {
  const ctx = useContext(ContactContext);
  if (!ctx) {
    return {
      openContact: () => {},
      closeContact: () => {},
    };
  }
  return ctx;
}

export function ContactProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [options, setOptions] = useState<ContactModalOptions>({});

  const openContact = useCallback((opts?: ContactModalOptions) => {
    setOptions(opts || {});
    setOpen(true);
  }, []);

  const closeContact = useCallback(() => {
    setOpen(false);
  }, []);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <ContactContext.Provider value={{ openContact, closeContact }}>
      {children}

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="contact-modal-title"
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#020D0B]/85 p-4 backdrop-blur-sm"
          onClick={closeContact}
        >
          <div
            className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-lime-accent/25 bg-[#06241E] p-6 shadow-signature md:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-6 flex items-start justify-between gap-4 border-b border-white/10 pb-5">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-lime-accent">
                  Direct composer
                </p>
                <h2
                  id="contact-modal-title"
                  className="mt-1.5 font-display text-2xl font-semibold text-white"
                >
                  Write directly to Sourav
                </h2>
                <p className="mt-1 text-small text-text-secondary">
                  Send a project inquiry, custom email, or honest feedback right from here—no mail
                  app required.
                </p>
              </div>
              <button
                type="button"
                onClick={closeContact}
                aria-label="Close message composer"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/12 text-text-secondary transition-colors hover:border-white/30 hover:text-white"
              >
                <X size={18} aria-hidden />
              </button>
            </div>

            <ContactComposer
              defaultType={options.type ?? "project"}
              defaultSubject={options.subject}
              pageContext={options.pageContext}
              compact
            />
          </div>
        </div>
      )}
    </ContactContext.Provider>
  );
}
