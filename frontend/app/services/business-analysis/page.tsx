import { ServiceDetail } from "@/components/ServiceDetail";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Business Analysis Services",
  description:
    "Structured business analysis by Finoptiv covering problem framing, requirements discovery, KPI mapping, process optimization, and data-backed recommendations.",
  path: "/services/business-analysis",
  keywords: ["business analysis", "requirements analysis", "KPI mapping", "Finoptiv", "Bangladesh"],
});

export default function Page() {
  return (
    <ServiceDetail
      slug="business-analysis"
      title="Business Analysis"
      description="Connect business goals to measurable requirements, processes, data, and decisions."
      deliverables={[
        "Problem framing and requirement discovery",
        "Process and KPI mapping",
        "Decision-support analysis",
        "Business recommendations and documentation",
      ]}
      bestFor={[
        "A business process feels unclear or inefficient",
        "Stakeholders have different definitions of success",
        "You need analysis that connects management goals to data",
      ]}
      pageTitle="Business Analysis"
    />
  );
}
