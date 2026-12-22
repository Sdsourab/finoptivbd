import Image from "next/image";
import Link from "next/link";
import { HireMeButton } from "./HireMeButton";
import { GITHUB_URL, LINKEDIN_URL, OWNER_EMAIL, SITE_TAGLINE } from "@/lib/constants";

const API_ORIGIN = process.env.NEXT_PUBLIC_API_URL || "";
const API_DOCS_URL = API_ORIGIN ? API_ORIGIN + "/api/backend/docs" : "/api/backend/docs";

export function Footer() {
  return (
    <footer className="border-t border-white/5 bg-bg-main">
      <div className="mx-auto max-w-6xl px-4 py-12 md:px-6">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <Image
              src="/logo-wordmark-white.png"
              alt="Finoptiv"
              width={141}
              height={28}
              className="h-6 w-auto"
            />

            <p className="mt-3 text-small text-text-muted">{SITE_TAGLINE}</p>

            {OWNER_EMAIL && (
              <a
                href={`mailto:${OWNER_EMAIL}`}
                className="mt-3 inline-block text-small text-text-secondary hover:text-lime-accent"
              >
                {OWNER_EMAIL}
              </a>
            )}
          </div>

          <nav className="flex flex-wrap gap-x-8 gap-y-3 text-small text-text-secondary" aria-label="Footer">
            <Link href="/work" className="hover:text-text-primary">Work</Link>
            <Link href="/services" className="hover:text-text-primary">Services</Link>
            <Link href="/gallery" className="hover:text-text-primary">Gallery</Link>
            <Link href="/writing" className="hover:text-text-primary">Insights</Link>
            <Link href="/predictions" className="hover:text-text-primary">Predictions</Link>
            <Link href="/system-design" className="hover:text-text-primary">System Design</Link>
            <Link href="/about" className="hover:text-text-primary">About</Link>

            <a
              href={API_DOCS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono hover:text-text-primary"
            >
              API /docs
            </a>

            {GITHUB_URL && (
              <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="hover:text-text-primary">
                GitHub
              </a>
            )}

            {LINKEDIN_URL && (
              <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className="hover:text-text-primary">
                LinkedIn
              </a>
            )}
          </nav>

          <HireMeButton size="small" />
        </div>

        <p className="mt-10 text-caption text-text-muted">
          © {new Date().getFullYear()} Finoptiv. Business & Data Analytics by Sourav Dey Soptom.
        </p>
      </div>
    </footer>
  );
}
