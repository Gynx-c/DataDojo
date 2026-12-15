import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Learning Dashboard | DataDojo",
  description: "Review your saved data-learning progress, quiz history, challenge completions, achievements, and current skill development in one clear, focused view today.",
  path: "/dashboard",
  indexable: false,
});

export default function DashboardLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
