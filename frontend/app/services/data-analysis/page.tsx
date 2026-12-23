import { ServiceDetail } from "@/components/ServiceDetail";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Data Analysis Services",
  description:
    "Business data analysis by Finoptiv: data cleaning, exploratory analysis, customer and revenue segmentation, KPI diagnostics, and decision-ready insights.",
  path: "/services/data-analysis",
  keywords: ["data analysis", "KPI analysis", "exploratory data analysis", "Finoptiv", "Bangladesh"],
});

export default function Page() {
  return (
    <ServiceDetail
      slug="data-analysis"
      title="Data Analysis"
      description="Turn raw tables into clear evidence: clean the data, explore patterns, segment the business, and explain what matters."
      deliverables={[
        "Data cleaning and validation",
        "Exploratory analysis and KPI diagnostics",
        "Customer, product, and region segmentation",
        "Charts, summaries, and decision-ready findings",
      ]}
      bestFor={[
        "You have business data but not a clear answer",
        "Reports exist but decisions still feel uncertain",
        "You need structured analysis before a dashboard or forecast",
      ]}
      pageTitle="Data Analysis"
    />
  );
}
