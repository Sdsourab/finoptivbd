import Image from "next/image";

export function BrandProof() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-20 md:px-6">
      <div className="max-w-2xl">
        <p className="font-mono text-caption uppercase tracking-[0.18em] text-lime-accent">Visual proof</p>
        <h2 className="mt-3 font-display text-display-2 font-semibold text-white">
          A brand built around analysis, dashboards, and real business communication.
        </h2>
        <p className="mt-4 text-body text-text-secondary">
          The visual system is designed to make complex work feel structured, credible, and easy to understand.
        </p>
      </div>

      <div className="mt-10 grid gap-5 lg:grid-cols-[1.25fr_0.875fr]">
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-white p-6 shadow-signature md:p-10">
          <Image
            src="/brand/wordmark-light.webp"
            alt="Finoptiv wordmark"
            width={1400}
            height={438}
            sizes="(min-width: 1024px) 620px, 100vw"
            className="h-auto w-full object-contain"
          />
        </div>

        <div className="grid grid-cols-2 gap-5">
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-bg-card p-4">
            <Image
              src="/brand/sample-01.webp"
              alt="Finoptiv analytics dashboard visual sample"
              width={1000}
              height={667}
              sizes="(min-width: 1024px) 240px, 50vw"
              className="h-full w-full object-cover"
            />
          </div>

          <div className="overflow-hidden rounded-2xl border border-white/10 bg-bg-card p-4">
            <Image
              src="/brand/sample-02.webp"
              alt="Finoptiv branded research visual sample"
              width={1000}
              height={667}
              sizes="(min-width: 1024px) 240px, 50vw"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>

      <div className="mt-5 overflow-hidden rounded-2xl border border-white/10 bg-bg-card p-2 shadow-signature">
        <Image
          src="/proof-wall.webp"
          alt="Finoptiv analytics dashboards, charts, research visuals, and business communication examples"
          width={1200}
          height={420}
          sizes="(min-width: 1024px) 1136px, 100vw"
          className="h-auto w-full rounded-xl object-cover"
        />
      </div>
    </section>
  );
}
