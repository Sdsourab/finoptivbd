import Link from "next/link";
import { HireMeButton } from "./HireMeButton";

export function ServiceDetail({
  title,
  description,
  deliverables,
  bestFor,
  pageTitle,
}: {
  title: string;
  description: string;
  deliverables: string[];
  bestFor: string[];
  pageTitle: string;
}) {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16 md:px-6 md:py-20">
      <Link href="/services" className="text-small text-lime-accent hover:underline">
        ← All services
      </Link>

      <div className="mt-8 max-w-3xl">
        <p className="font-mono text-caption uppercase tracking-[0.18em] text-lime-accent">
          Finoptiv service
        </p>
        <h1 className="mt-3 font-display text-display-2 font-semibold">{title}</h1>
        <p className="mt-5 text-lg leading-8 text-text-secondary">{description}</p>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-white/10 bg-bg-card p-7">
          <h2 className="font-display text-display-3 font-medium">Typical deliverables</h2>
          <ul className="mt-5 space-y-3 text-small leading-6 text-text-secondary">
            {deliverables.map((item) => (
              <li key={item} className="flex gap-3">
                <span className="text-lime-accent">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-white/10 bg-bg-card p-7">
          <h2 className="font-display text-display-3 font-medium">A strong fit when…</h2>
          <ul className="mt-5 space-y-3 text-small leading-6 text-text-secondary">
            {bestFor.map((item) => (
              <li key={item} className="flex gap-3">
                <span className="text-lime-accent">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="mt-8 rounded-3xl border border-lime-accent/20 bg-gradient-to-br from-bg-card to-bg-main p-8 md:p-10">
        <h2 className="font-display text-display-3 font-medium">
          Let&apos;s make the next decision easier.
        </h2>
        <p className="mt-3 max-w-2xl text-small leading-6 text-text-secondary">
          Send an email directly or copy the address to start scoping your project.
        </p>
        <div className="mt-6 flex flex-wrap gap-4">
          <HireMeButton pageTitle={pageTitle} />
          <Link
            href="/work"
            className="inline-flex items-center rounded-md border border-white/15 px-5 py-2.5 text-small font-semibold hover:bg-white/5"
          >
            See the work →
          </Link>
        </div>
      </section>
    </div>
  );
}
