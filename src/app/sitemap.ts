import type { MetadataRoute } from "next";
import { indexablePaths } from "@/lib/catalog";
import { isPreviewDeployment, publicSiteOrigin } from "@/lib/site-origin";

export default function sitemap(): MetadataRoute.Sitemap {
  if (isPreviewDeployment()) return [];
  const base = publicSiteOrigin();
  return indexablePaths().map((path) => ({
    url: `${base}${path}`,
    changeFrequency: "weekly" as const,
    priority: path === "/" ? 1 : 0.6,
  }));
}

export const revalidate = 3600;
