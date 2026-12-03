import type { NextConfig } from "next";
import { isPreviewDeployment, publicSiteOrigin } from "./src/lib/site-origin";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  async headers() {
    const hostname = new URL(publicSiteOrigin()).hostname;
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          {
            key: "Content-Security-Policy",
            value:
              "base-uri 'self'; object-src 'none'; frame-ancestors 'none'; frame-src https://www.youtube-nocookie.com; form-action 'self'",
          },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
        ],
      },
      {
        source: "/:path*",
        ...(isPreviewDeployment()
          ? {}
          : {
              missing: [
                {
                  type: "host" as const,
                  value: hostname.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
                },
              ],
            }),
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
  async redirects() {
    const origin = publicSiteOrigin();
    if (isPreviewDeployment() || new URL(origin).hostname !== "lunglearn.com")
      return [];
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www\\.lunglearn\\.com" }],
        destination: `${origin}/:path*`,
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
