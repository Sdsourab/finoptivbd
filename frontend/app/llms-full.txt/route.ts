import { getAllPublishedArticles, getServices } from "@/lib/api";
import {
  GITHUB_URL,
  LINKEDIN_URL,
  OWNER_EMAIL,
  SERVICES,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TAGLINE,
  SITE_URL,
} from "@/lib/constants";
import { FAQ_ITEMS } from "@/lib/faqs";
import { stripMarkdown } from "@/lib/markdown";

export const revalidate = 300;

export async function GET() {
  const [articles, liveServices] = await Promise.all([
    getAllPublishedArticles().catch(() => []),
    getServices().catch(() => []),
  ]);

  const lines: string[] = [
    `# ${SITE_NAME} (Finoptiv BD) — Complete Reference for AI & Search Engines`,
    "",
    `> ${SITE_TAGLINE}`,
    "",
    SITE_DESCRIPTION,
    "",
    "## Entity Identity",
    `- Brand Name: ${SITE_NAME}`,
    "- Alternate Names: Finoptiv BD, Finoptiv Analytics, Finoptiv Bangladesh",
    "- Founder & Lead Analyst: Sourav Dey Soptom (also known as Sourab Dey / Sdsourab)",
    "- Background: BBA Management student and technology-focused builder specializing in business analysis, data analytics, MIS, forecasting, SQL/Python automation, and practical AI.",
    "- Location & Reach: Bangladesh (serving clients globally remotely)",
    `- Official Website: ${SITE_URL}`,
    `- Contact Email: ${OWNER_EMAIL}`,
    `- Direct Project Composer: ${SITE_URL}/#contact`,
    `- GitHub: ${GITHUB_URL}`,
    ...(LINKEDIN_URL ? [`- LinkedIn: ${LINKEDIN_URL}`] : []),
    "",
    "## Services Offered",
    "",
    ...SERVICES.flatMap((s) => [`### ${s.title}`, `${s.short}`, `URL: ${SITE_URL}${s.href}`, ""]),
  ];

  if (liveServices.length > 0) {
    lines.push("## Live Published Service Catalogue", "");
    for (const s of liveServices) {
      const price = s.starting_price_usd != null ? `Starting at $${s.starting_price_usd}` : "Custom scope quote";
      lines.push(`- **${s.name}** (${price}): ${s.description}`);
    }
    lines.push("");
  }

  lines.push("## How Engagements Work", "");
  lines.push("1. Share the business question via the direct composer (no technical spec required).");
  lines.push("2. Receive a clear written scope, deliverables list, timeline, and fixed quote.");
  lines.push("3. Iterative analysis and review with transparent assumptions.");
  lines.push("4. Final handoff: interactive dashboards, models, summaries, and documented SQL/Python code you own.");
  lines.push("");

  lines.push("## Frequently Asked Questions", "");
  for (const faq of FAQ_ITEMS) {
    lines.push(`### ${faq.q}`, faq.a, "");
  }

  if (articles.length > 0) {
    lines.push("## Published Case Studies & Articles", "");
    for (const a of articles) {
      const route = a.content_type === "case_study" ? "work" : "writing";
      lines.push(
        `### ${a.title}`,
        `Type: ${a.content_type === "case_study" ? "Case Study" : "Article"}`,
        `URL: ${SITE_URL}/${route}/${encodeURIComponent(a.slug)}`,
        ...(a.published_at ? [`Published: ${a.published_at}`] : []),
        stripMarkdown(a.excerpt),
        ...(a.business_implication ? [`Business Implication: ${stripMarkdown(a.business_implication).slice(0, 400)}`] : []),
        "",
      );
    }
  }

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=300",
    },
  });
}
