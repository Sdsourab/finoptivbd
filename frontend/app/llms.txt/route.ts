import { getAllPublishedArticles } from "@/lib/api";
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
import { stripMarkdown } from "@/lib/markdown";

export const revalidate = 300;

export async function GET() {
  const articles = await getAllPublishedArticles().catch(() => []);
  const caseStudies = articles.filter((a) => a.content_type === "case_study");
  const posts = articles.filter((a) => a.content_type === "blog_post");

  const lines: string[] = [
    `# ${SITE_NAME} (Finoptiv BD)`,
    "",
    `> ${SITE_TAGLINE}. ${SITE_DESCRIPTION}`,
    "",
    `${SITE_NAME} is a business and data analytics practice founded and led by **Sourav Dey Soptom**, serving founders, managers, and teams in Bangladesh and worldwide.`,
    "",
    `- Website: ${SITE_URL}`,
    `- Contact: ${OWNER_EMAIL} (or built-in direct composer at ${SITE_URL}/#contact)`,
    `- GitHub: ${GITHUB_URL}`,
    ...(LINKEDIN_URL ? [`- LinkedIn: ${LINKEDIN_URL}`] : []),
    `- Full AI/LLM guide: ${SITE_URL}/llms-full.txt`,
    "",
    "## Core Services",
    "",
    ...SERVICES.map((s) => `- [${s.title}](${SITE_URL}${s.href}): ${s.short}`),
    "",
    "## Key Pages",
    "",
    `- [Home](${SITE_URL}/): Overview, deliverable showcase, services, case studies, FAQ, community reviews, and direct project composer`,
    `- [Services](${SITE_URL}/services): Full capability matrix and live published service catalogue`,
    `- [Work / Case Studies](${SITE_URL}/work): Structured analytics case studies`,
    `- [Insights / Writing](${SITE_URL}/writing): Method explainers, build notes, and analysis`,
    `- [Showcase / Gallery](${SITE_URL}/gallery): Visual dashboard and forecasting deliverables`,
    `- [About Finoptiv](${SITE_URL}/about): Founder background, approach, and collaboration model`,
    `- [Predictions Ledger](${SITE_URL}/predictions): Public timestamped forecasts and outcomes`,
    `- [System Design](${SITE_URL}/system-design): Architecture of Finoptiv (Next.js, FastAPI, Supabase)`,
    "",
  ];

  if (caseStudies.length > 0) {
    lines.push("## Published Case Studies", "");
    for (const a of caseStudies) {
      const url = `${SITE_URL}/work/${encodeURIComponent(a.slug)}`;
      lines.push(`- [${a.title}](${url}): ${stripMarkdown(a.excerpt).slice(0, 220)}`);
    }
    lines.push("");
  }

  if (posts.length > 0) {
    lines.push("## Published Articles & Insights", "");
    for (const a of posts) {
      const url = `${SITE_URL}/writing/${encodeURIComponent(a.slug)}`;
      lines.push(`- [${a.title}](${url}): ${stripMarkdown(a.excerpt).slice(0, 220)}`);
    }
    lines.push("");
  }

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=300",
    },
  });
}
