import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Free Data Tools | DataDojo",
  description: "Use free data tools to convert formulas, prepare queries, and work with sample data without leaving your browser for faster learning and practice today.",
  path: "/tools",
});

export default function ToolsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
