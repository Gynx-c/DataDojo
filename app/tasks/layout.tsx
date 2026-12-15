import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Learning Tasks | DataDojo",
  description: "See your saved quiz tasks, challenge tasks, timers, and completion status in one focused workspace for daily practice and steady progress with confidence.",
  path: "/tasks",
  indexable: false,
});

export default function TasksLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
