import { GalleryGrid } from "@/components/GalleryGrid";
import { BrandProof } from "@/components/BrandProof";
import { HireMeButton } from "@/components/HireMeButton";
import { getGallery } from "@/lib/api";

export const revalidate = 60;

export const metadata = {
  title: "Showcase",
  description:
    "Visual examples from Finoptiv: executive KPI dashboards, forecasting models, automated data pipelines, and published project visuals.",
};

export default async function GalleryPage() {
  const items = await getGallery().catch(() => []);

  return (
    <div className="pb-20">
      <div className="mx-auto max-w-6xl px-4 pt-16 md:px-6 md:pt-24">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-lime-accent">
          Showcase
        </p>
        <h1 className="mt-4 font-display text-display-2 font-semibold text-white">
          Analytics you can actually see.
        </h1>
        <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-text-secondary">
          Sample deliverable styles across executive reporting, demand forecasting, and automated
          data pipelines—built for clarity and executive trust.
        </p>
      </div>

      <BrandProof />

      {items.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-12 md:px-6">
          <h2 className="font-display text-display-3 font-semibold text-white">
            Published gallery
          </h2>
          <div className="mt-8">
            <GalleryGrid items={items} />
          </div>
        </section>
      )}

      <section className="mx-auto mt-10 max-w-6xl px-4 md:px-6">
        <div className="rounded-3xl border border-white/10 bg-[#072620] p-8 md:p-10">
          <h2 className="font-display text-display-3 font-semibold text-white">
            Want reporting like this for your business?
          </h2>
          <p className="mt-3 max-w-xl text-small leading-6 text-text-secondary">
            Send your metrics or exports and we will map out the cleanest dashboard or workflow for
            your team.
          </p>
          <div className="mt-6">
            <HireMeButton pageTitle="Showcase" label="Start a project" />
          </div>
        </div>
      </section>
    </div>
  );
}
