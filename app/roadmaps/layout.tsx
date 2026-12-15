import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Structured Learning Paths | DataDojo",
  description: "Browse structured learning paths that organize data skills into manageable stages and connect concepts with focused practice and confidence at your own pace.",
  path: "/roadmaps",
});

export default function RoadmapsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
