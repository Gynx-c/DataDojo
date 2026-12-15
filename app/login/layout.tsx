import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Sign In to DataDojo",
  description: "Sign in to DataDojo to save quiz progress, challenge completions, learning paths, and account preferences across devices for steady progress and confidence.",
  path: "/login",
});

export default function LoginLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
