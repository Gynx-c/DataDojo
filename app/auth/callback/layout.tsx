import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Completing Sign In | DataDojo",
  description: "Finish the secure sign-in callback and return to DataDojo with your account session ready for saved progress, learning paths, and preferences across devices.",
  path: "/auth/callback",
  indexable: false,
});

export default function AuthCallbackLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
