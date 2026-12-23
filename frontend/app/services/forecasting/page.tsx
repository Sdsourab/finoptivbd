import { ServiceDetail } from "@/components/ServiceDetail";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Demand & Sales Forecasting Services",
  description:
    "Sales, demand, revenue, and scenario forecasting by Finoptiv using time-series modeling and sensitivity analysis for confident business planning.",
  path: "/services/forecasting",
  keywords: ["sales forecasting", "demand forecasting", "time series forecasting", "Finoptiv", "revenue modeling"],
});

export default function Page() {
  return (
    <ServiceDetail
      slug="forecasting"
      title="Forecasting"
      description="Use historical patterns and business context to estimate what may happen next and plan around uncertainty."
      deliverables={[
        "Demand and sales forecasting",
        "Time-series analysis",
        "Scenario and sensitivity analysis",
        "Forecast evaluation and communication",
      ]}
      bestFor={[
        "You need better planning from historical data",
        "Demand changes are hard to anticipate",
        "Management wants scenarios, not just a single number",
      ]}
      pageTitle="Forecasting"
    />
  );
}
