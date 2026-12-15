import type { Metadata } from "next";
import { HomeRouter } from "@/components/home-router";
import AppHome from "@/components/app-home";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "DataDojo — Learn Data Skills with Practice",
  description: "Learn SQL, Excel, Python, Power BI, statistics, and data cleaning through short quizzes, practical challenges, datasets, and learning guides for all levels.",
  path: "/",
});

export default function HomePage() {
  return <HomeRouter guestHome={<AppHome />} />;
}
