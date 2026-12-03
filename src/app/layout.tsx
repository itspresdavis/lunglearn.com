import type { Metadata } from "next";
import { Suspense } from "react";
import { TopicTrail } from "@/components/learning/topic-trail";
import { topicContexts } from "@/content/topic-paths";
import { Inter } from "next/font/google";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { FeatureAvailability } from "@/components/feature-availability";
import { GuestLearningProvider } from "@/components/learning/guest-learning";
import { publicSiteOrigin } from "@/lib/site-origin";
import { accountsAvailable } from "@/server/runtime-store";
import "./globals.css";

const sans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(publicSiteOrigin()),
  title: { default: "Lung Learn", template: "%s · Lung Learn" },
  description:
    "Free respiratory education: connected lessons, anatomy, practice and reference resources.",
  openGraph: {
    title: "Lung Learn",
    description:
      "Connected respiratory education for patients, students and professionals.",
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
    <html lang="en" className={sans.variable} data-scroll-behavior="smooth">
      <body>
        <a className="skip" href="#content">
          Skip to content
        </a>
        <GuestLearningProvider>
          <FeatureAvailability accounts={accountsAvailable()}>
            <SiteHeader />
            <main id="content">
              <Suspense fallback={null}>
                <TopicTrail topics={topicContexts} />
              </Suspense>
              {children}
              <Suspense fallback={null}>
                <TopicTrail topics={topicContexts} footer />
              </Suspense>
            </main>
            <SiteFooter />
          </FeatureAvailability>
        </GuestLearningProvider>
      </body>
    </html>
  );
}
