import { ServiceDetail } from "@/components/ServiceDetail";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Dashboards & BI Services",
  description:
    "Executive KPI dashboards and business intelligence reporting built by Finoptiv using Power BI, Looker Studio, and modern analytics stacks.",
  path: "/services/dashboard-analytics",
  keywords: ["Power BI dashboard", "KPI dashboard", "business intelligence", "Finoptiv", "Looker Studio"],
});

export default function Page() {
  return (
    <ServiceDetail
      slug="dashboard-analytics"
      title="Dashboards & BI"
      description="Build dashboards that answer management questions quickly—KPIs first, visuals second."
      deliverables={[
        "KPI framework and metric definitions",
        "Executive and operational dashboard layouts",
        "Interactive charts and drill-down views",
        "Reporting-ready insights and recommendations",
      ]}
      bestFor={[
        "Management spends too much time compiling reports",
        "Important KPIs are scattered across files",
        "A team needs one clearer view of business performance",
      ]}
      pageTitle="Dashboards & BI"
    />
  );
}
