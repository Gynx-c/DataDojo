import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Sample Datasets for Data Practice | DataDojo",
  description: "Explore and download small sample datasets for retail, finance, HR, marketing, operations, and support analysis, then use them for hands-on practice today.",
  path: "/datasets",
});

export default function DatasetsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
