import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { FeatureAvailability } from "@/components/feature-availability";
import { accountsAvailable } from "@/server/runtime-store";
import "./globals.css";

const sans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://lunglearn.com",
  ),
  title: { default: "Lung Learn", template: "%s · Lung Learn" },
  description:
    "The home of respiratory education. Learn anatomy. Understand disease. Master respiratory care.",
  openGraph: {
    title: "Lung Learn",
    description: "Learn anatomy. Understand disease. Master respiratory care.",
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
        <FeatureAvailability accounts={accountsAvailable()}>
          <SiteHeader />
          <main id="content">{children}</main>
          <SiteFooter />
        </FeatureAvailability>
      </body>
    </html>
  );
}
