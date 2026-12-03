import type { Metadata } from "next";

export function audienceMetadata(
  path: string,
  title: string,
  description: string,
): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: `${title} · Lung Learn`,
      description,
      siteName: "Lung Learn",
      type: "website",
      url: path,
      images: [{ url: "/opengraph-image", alt: "Lung Learn" }],
    },
  };
}
