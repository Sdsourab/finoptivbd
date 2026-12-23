import { Suspense } from "react";
import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ContactProvider } from "@/components/ContactProvider";
import { ScrollProgressRail } from "@/components/ScrollMotion";
import { AnalyticsTracker } from "@/components/AnalyticsTracker";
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
import { safeJsonLd } from "@/lib/jsonLd";

const spaceGrotesk = localFont({
  src: "./fonts/SpaceGrotesk-Latin.woff2",
  weight: "500 700",
  style: "normal",
  variable: "--font-display",
  display: "swap",
});

const inter = localFont({
  src: "./fonts/Inter-Latin.woff2",
  weight: "400 700",
  style: "normal",
  variable: "--font-body",
  display: "swap",
});

const jetbrainsMono = localFont({
  src: "./fonts/JetBrainsMono-Latin.woff2",
  weight: "400 700",
  style: "normal",
  variable: "--font-mono",
  display: "swap",
});

const sameAs = [GITHUB_URL, LINKEDIN_URL].filter(Boolean) as string[];
const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim();
const bingVerification = process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION?.trim();

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["Organization", "ProfessionalService"],
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      alternateName: ["Finoptiv BD", "Finoptiv Analytics", "Finoptiv Bangladesh"],
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/logo-icon-square.png`,
        width: 512,
        height: 512,
      },
      image: `${SITE_URL}/brand/finoptiv-banner.webp`,
      description: SITE_DESCRIPTION,
      slogan: SITE_TAGLINE,
      ...(OWNER_EMAIL ? { email: OWNER_EMAIL } : {}),
      founder: { "@id": `${SITE_URL}/#founder` },
      areaServed: [{ "@type": "Country", name: "Bangladesh" }, { "@type": "Place", name: "Worldwide" }],
      knowsAbout: [
        "Business Analysis",
        "Data Analytics",
        "Power BI & Looker Dashboards",
        "Demand & Sales Forecasting",
        "SQL & Python Automation",
        "AI Workflow Automation",
        "Management Information Systems",
      ],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Finoptiv Analytics Services",
        itemListElement: SERVICES.map((service) => ({
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: service.title,
            description: service.short,
            url: `${SITE_URL}${service.href}`,
          },
        })),
      },
      sameAs,
    },
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#founder`,
      name: "Sourav Dey Soptom",
      alternateName: ["Sourab Dey", "Sdsourab"],
      url: `${SITE_URL}/about`,
      jobTitle: "Founder & Business and Data Analytics Specialist",
      worksFor: { "@id": `${SITE_URL}/#organization` },
      knowsAbout: [
        "Business Analytics",
        "Data Analysis",
        "Executive Dashboards",
        "Forecasting",
        "SQL",
        "Python",
        "AI Automation",
      ],
      sameAs,
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE_NAME,
      alternateName: "Finoptiv BD",
      url: SITE_URL,
      description: SITE_DESCRIPTION,
      inLanguage: "en",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} | Business & Data Analytics Solutions`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  category: "Business & Data Analytics",
  authors: [{ name: "Sourav Dey Soptom", url: `${SITE_URL}/about` }],
  creator: "Sourav Dey Soptom",
  publisher: SITE_NAME,
  keywords: [
    "Finoptiv",
    "Finoptiv BD",
    "Finoptiv Analytics",
    "Sourav Dey Soptom",
    "business analytics",
    "data analysis",
    "business analysis",
    "data analytics Bangladesh",
    "dashboard development",
    "Power BI dashboard",
    "SQL",
    "Python",
    "demand forecasting",
    "AI automation",
    "Bangladesh",
  ],
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/logo-icon-square.png",
    apple: "/logo-icon-square.png",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: SITE_NAME,
    title: `${SITE_NAME} | Business & Data Analytics Solutions`,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    images: [
      {
        url: "/api/og",
        width: 1200,
        height: 630,
        alt: `${SITE_NAME} — ${SITE_TAGLINE}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} | Business & Data Analytics Solutions`,
    description: SITE_DESCRIPTION,
    images: ["/api/og"],
  },
  ...(googleVerification || bingVerification
    ? {
        verification: {
          ...(googleVerification ? { google: googleVerification } : {}),
          ...(bingVerification ? { other: { "msvalidate.01": bingVerification } } : {}),
        },
      }
    : {}),
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="flex min-h-screen flex-col bg-bg-main font-body text-text-primary">
        <Suspense fallback={null}>
          <AnalyticsTracker />
        </Suspense>
        <ContactProvider>
          <ScrollProgressRail />
          <Navbar />
          <main className="flex-1 pb-20 md:pb-0">{children}</main>
          <Footer />
        </ContactProvider>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
        />
      </body>
    </html>
  );
}
