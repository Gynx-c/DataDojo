import type { Metadata } from "next";
import { ContentSearch } from "@/components/content-search";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Search DataDojo | Quizzes, Challenges & Datasets",
  description: "Search DataDojo quizzes, hands-on challenges, and sample datasets.",
  path: "/search",
});

type SearchPageProps = {
  searchParams: Promise<{ q?: string | string[] }>;
};

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q } = await searchParams;
  return <ContentSearch initialQuery={Array.isArray(q) ? q[0] ?? "" : q ?? ""} />;
}
