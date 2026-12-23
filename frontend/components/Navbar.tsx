"use client";

import Link from "next/link";
import { useState } from "react";
import { HireMeButton } from "./HireMeButton";

const NAV_LINKS = [
  { href: "/work", label: "Work" },
  { href: "/services", label: "Services" },
  { href: "/gallery", label: "Showcase" },
  { href: "/writing", label: "Insights" },
  { href: "/about", label: "About" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#041814]/90 backdrop-blur-glass">
        <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between px-4 md:px-6">
          <Link href="/" className="flex shrink-0 items-center" aria-label="Finoptiv home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo-wordmark-white.png"
              alt="Finoptiv"
              width={150}
              height={30}
              decoding="async"
              className="h-7 w-auto md:h-[30px]"
            />
          </Link>

          <nav className="hidden items-center gap-8 md:flex" aria-label="Primary">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-[13.5px] font-medium text-white/75 transition-colors hover:text-white"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="hidden md:block">
            <HireMeButton size="small" label="Hire Me" />
          </div>

          <button
            type="button"
            className="rounded-lg border border-white/10 p-2.5 text-white md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            <div className="flex h-3.5 w-4 flex-col justify-between">
              <span
                className={`h-[1.5px] w-full bg-current transition-transform ${open ? "translate-y-[6px] rotate-45" : ""}`}
              />
              <span className={`h-[1.5px] w-full bg-current transition-opacity ${open ? "opacity-0" : ""}`} />
              <span
                className={`h-[1.5px] w-full bg-current transition-transform ${open ? "-translate-y-[6px] -rotate-45" : ""}`}
              />
            </div>
          </button>
        </div>

        {open && (
          <nav className="border-t border-white/[0.08] bg-[#041814] px-4 py-5 md:hidden" aria-label="Primary mobile">
            <ul className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="block rounded-lg px-3 py-2.5 text-body font-medium text-white/80 transition-colors hover:bg-white/[0.05] hover:text-white"
                    onClick={() => setOpen(false)}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </header>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#041814]/95 p-3 backdrop-blur-md md:hidden">
        <HireMeButton fullWidth label="Start a project" />
      </div>
    </>
  );
}
