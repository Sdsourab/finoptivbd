import { ServiceDetail } from "@/components/ServiceDetail";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "AI & Workflow Automation Services",
  description:
    "Practical AI, predictive analytics, document automation, and reporting workflows engineered by Finoptiv for modern business teams.",
  path: "/services/ai-automation",
  keywords: ["AI automation", "predictive analytics", "workflow automation", "business AI", "Finoptiv"],
});

export default function Page() {
  return (
    <ServiceDetail
      slug="ai-automation"
      title="AI & Automation"
      description="Use AI where it removes real friction: repetitive reporting, classification, prediction, research support, and workflow automation."
      deliverables={[
        "AI-assisted reporting workflows",
        "Predictive analytics prototypes",
        "Document and knowledge automation",
        "Business-focused AI experiments and evaluation",
      ]}
      bestFor={[
        "Teams repeat the same analysis or reporting every week",
        "You want to test AI without losing business control",
        "A practical prototype is needed before a larger build",
      ]}
      pageTitle="AI & Automation"
    />
  );
}
