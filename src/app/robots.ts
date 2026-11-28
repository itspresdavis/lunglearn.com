import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin",
        "/account",
        "/api/",
        "/learn",
        "/study",
        "/sign-in",
        "/sign-up",
        "/report",
      ],
    },
    sitemap: `${process.env.NEXT_PUBLIC_SITE_URL || "https://lunglearn.com"}/sitemap.xml`,
  };
}
