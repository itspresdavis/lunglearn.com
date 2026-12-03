export function publicSiteOrigin() {
  return new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://lunglearn.com")
    .origin;
}

export function isPreviewDeployment() {
  const environment = process.env.VERCEL_ENV;
  return (
    process.env.NODE_ENV === "development" ||
    (environment !== undefined && environment !== "production")
  );
}
