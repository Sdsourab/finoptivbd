import Link from "next/link";
import { HireMeButton } from "./HireMeButton";
import { GITHUB_URL, LINKEDIN_URL, OWNER_EMAIL, SITE_TAGLINE } from "@/lib/constants";

const API_ORIGIN = process.env.NEXT_PUBLIC_API_URL || "";
const API_DOCS_URL = API_ORIGIN ? API_ORIGIN + "/api/backend/docs" : "/api/backend/docs";

export function Footer() {
  return (
    <footer className="border-t border-white/[0.08] bg-[#03120F]">
      <div className="mx-auto max-w-6xl px-4 py-16 md:px-6">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_1fr_auto]">
          <div className="max-w-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo-wordmark-white.png"
              alt="Finoptiv"
              width={141}
              height={28}
              className="h-6 w-auto"
            />
            <p className="mt-4 text-small leading-6 text-text-muted">{SITE_TAGLINE}</p>
            {OWNER_EMAIL && (
              <a
                href={`mailto:${OWNER_EMAIL}`}
                className="mt-4 inline-block text-small font-medium text-white/85 transition-colors hover:text-lime-accent"
              >
                {OWNER_EMAIL}
              </a>
            )}
          </div>

          <nav
            className="grid grid-cols-2 gap-x-8 gap-y-3 text-small text-text-secondary sm:grid-cols-3"
            aria-label="Footer"
          >
            <Link href="/work" className="transition-colors hover:text-white">Work</Link>
            <Link href="/services" className="transition-colors hover:text-white">Services</Link>
            <Link href="/gallery" className="transition-colors hover:text-white">Showcase</Link>
            <Link href="/writing" className="transition-colors hover:text-white">Insights</Link>
            <Link href="/predictions" className="transition-colors hover:text-white">Predictions</Link>
            <Link href="/about" className="transition-colors hover:text-white">About</Link>
            <Link href="/system-design" className="transition-colors hover:text-white">Architecture</Link>
            <a
              href={API_DOCS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-[13px] transition-colors hover:text-white"
            >
              API /docs
            </a>
            {GITHUB_URL && (
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-white"
              >
                GitHub
              </a>
            )}
            {LINKEDIN_URL && (
              <a
                href={LINKEDIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-white"
              >
                LinkedIn
              </a>
            )}
          </nav>

          <div className="lg:text-right">
            <p className="mb-3 text-caption font-medium uppercase tracking-[0.14em] text-text-muted">
              Have a project?
            </p>
            <HireMeButton size="small" label="Start a project" />
          </div>
        </div>

        <div className="mt-12 flex flex-col justify-between gap-3 border-t border-white/[0.06] pt-6 text-caption text-text-muted sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Finoptiv. Business &amp; Data Analytics by Sourav Dey Soptom.</p>
          <p>Built for clarity, accuracy &amp; measurable decisions.</p>
        </div>
      </div>
    </footer>
  );
}
