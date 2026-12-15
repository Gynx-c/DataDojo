import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Data Challenges | DataDojo",
  description: "Complete SQL, Excel, Python, and statistics challenges that turn data concepts into clear, repeatable problem-solving habits for real work and analysis.",
  path: "/challenges",
});

export default function ChallengesLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
