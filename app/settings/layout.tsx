import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Account Settings | DataDojo",
  description: "Manage account details, guest mode, saved progress, and learning preferences for your DataDojo data-skills workspace with clear controls and simple options.",
  path: "/settings",
  indexable: false,
});

export default function SettingsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
