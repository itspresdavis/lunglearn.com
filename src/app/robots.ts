import type { MetadataRoute } from "next";
import { isPreviewDeployment, publicSiteOrigin } from "@/lib/site-origin";

export default function robots(): MetadataRoute.Robots {
  if (isPreviewDeployment()) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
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
    sitemap: `${publicSiteOrigin()}/sitemap.xml`,
  };
}
