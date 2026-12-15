import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Create a DataDojo Account",
  description: "Create a DataDojo account to save quiz progress, challenge completions, learning paths, and preferences across devices for steady progress and confidence.",
  path: "/signup",
});

export default function SignupLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
