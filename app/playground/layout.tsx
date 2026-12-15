import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "SQL and Python Playground | DataDojo",
  description: "Run SQL and Python code in a browser-based playground, test ideas quickly, and explore sample data with instant results for practical learning and confidence.",
  path: "/playground",
});

export default function PlaygroundLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
