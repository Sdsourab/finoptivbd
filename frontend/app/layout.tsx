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

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/logo-icon-square.png`,
      description: SITE_DESCRIPTION,
      ...(OWNER_EMAIL ? { email: OWNER_EMAIL } : {}),
      sameAs,
    },
    {
      "@type": "Person",
      name: "Sourav Dey Soptom",
      url: `${SITE_URL}/about`,
      jobTitle: "Business & Data Analytics Specialist",
      worksFor: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
      sameAs,
    },
    {
      "@type": "WebSite",
      name: SITE_NAME,
      url: SITE_URL,
      description: SITE_DESCRIPTION,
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
  keywords: [
    "Finoptiv",
    "business analytics",
    "data analysis",
    "business analysis",
    "data analytics",
    "dashboard development",
    "SQL",
    "Python",
    "forecasting",
    "AI automation",
    "Bangladesh",
  ],
  alternates: { canonical: "/" },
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
