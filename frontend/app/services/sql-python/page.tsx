import { ServiceDetail } from "@/components/ServiceDetail";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "SQL & Python Analytics Services",
  description:
    "SQL and Python analytics workflows by Finoptiv for data extraction, cleaning, transformation, statistical analysis, and automated reporting.",
  path: "/services/sql-python",
  keywords: ["SQL analytics", "Python data analysis", "data automation", "Pandas", "Finoptiv"],
});

export default function Page() {
  return (
    <ServiceDetail
      slug="sql-python"
      title="SQL & Python Analytics"
      description="Build the analytical layer that turns scattered business records into reusable, testable workflows."
      deliverables={[
        "SQL queries, joins, filters, and aggregations",
        "Data transformation and validation",
        "Python analysis and automation",
        "Reusable analytical scripts and outputs",
      ]}
      bestFor={[
        "Data lives across multiple tables or systems",
        "Manual spreadsheet work is repetitive",
        "You want a repeatable analytical workflow rather than one-off calculations",
      ]}
      pageTitle="SQL & Python"
    />
  );
}
