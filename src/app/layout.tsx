import type { Metadata } from "next";
import { Suspense } from "react";
import { HydratedTopicTrail } from "@/components/learning/topic-trail";
import { topicContexts } from "@/content/topic-paths";
import { Instrument_Serif, Inter } from "next/font/google";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { FeatureAvailability } from "@/components/feature-availability";
import { GuestLearningProvider } from "@/components/learning/guest-learning";
import { initializeSiteTheme } from "@/lib/site-theme";
import { accountsAvailable } from "@/server/runtime-store";
import "./globals.css";

const sans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});
const display = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://lunglearn.com",
  ),
  title: { default: "Lung Learn", template: "%s · Lung Learn" },
  description:
    "Free respiratory therapy courses, anatomy atlas, and blood gas practice.",
  openGraph: {
    title: "Lung Learn",
    description:
      "Respiratory therapy lessons, anatomy, and practice questions.",
    siteName: "Lung Learn",
    type: "website",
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
      className={`${sans.variable} ${display.variable}`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: initializeSiteTheme }} />
      </head>
      <body>
        <a className="skip" href="#content">
          Skip to content
        </a>
        <GuestLearningProvider>
          <FeatureAvailability accounts={accountsAvailable()}>
            <SiteHeader />
            <main id="content">
              <Suspense fallback={null}>
                <HydratedTopicTrail topics={topicContexts} />
              </Suspense>
              {children}
              <Suspense fallback={null}>
                <HydratedTopicTrail topics={topicContexts} footer />
              </Suspense>
            </main>
            <SiteFooter />
          </FeatureAvailability>
        </GuestLearningProvider>
      </body>
    </html>
  );
}
