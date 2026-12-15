import type { Metadata } from "next";

export const siteUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export function absoluteUrl(path: string) {
  return new URL(path, `${siteUrl.replace(/\/+$/, "")}/`).toString();
}

type PageMetadataOptions = {
  title: string;
  description: string;
  path: string;
  indexable?: boolean;
};

export function createPageMetadata({
  title,
  description,
  path,
  indexable = true,
}: PageMetadataOptions): Metadata {
  const url = absoluteUrl(path);

  return {
    title,
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title,
      description,
      type: "website",
      url,
    },
    ...(!indexable ? { robots: { index: false, follow: false } } : {}),
  };
}
