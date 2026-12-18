"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { BookmarkButton } from "@/components/bookmark-button";
import { ContentSearchField } from "@/components/content-search-field";
import { normalizeSearchText, searchContent, type SearchCategory } from "@/lib/content-search";

type CategoryFilter = "all" | SearchCategory;

const categories: Array<{ value: CategoryFilter; label: string; heading: string }> = [
  { value: "all", label: "All", heading: "Results" },
  { value: "Quiz", label: "Quiz topics", heading: "Quiz topics" },
  { value: "Challenge", label: "Challenges", heading: "Challenges" },
  { value: "Dataset", label: "Datasets", heading: "Datasets" },
];

export function ContentSearch({ initialQuery }: { initialQuery: string }) {
  const [query, setQuery] = useState(initialQuery);
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("all");
  useEffect(() => setQuery(initialQuery), [initialQuery]);
  const normalizedQuery = normalizeSearchText(query);
  const matchingResults = useMemo(() => searchContent(query), [query]);

  const visibleResults = categoryFilter === "all"
    ? matchingResults
    : matchingResults.filter((result) => result.category === categoryFilter);

  return (
    <main className="mx-auto min-h-[65vh] max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <header className="mx-auto mb-8 max-w-3xl text-center">
        <p className="section-kicker">Explore DataDojo</p>
        <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">Find your next step</h1>
        <p className="mt-3 text-sm leading-6 text-stone-600 dark:text-stone-300 sm:text-base">
          Search quiz topics, practical challenges, and sample datasets.
        </p>
      </header>

      <div className="mx-auto mb-8 max-w-3xl">
        <ContentSearchField
          variant="page"
          query={query}
          onQueryChange={(value) => {
            setQuery(value);
            setCategoryFilter("all");
          }}
        />
      </div>

      {!normalizedQuery ? (
        <section className="mx-auto max-w-3xl rounded-2xl border border-stone-200 bg-stone-50/80 p-5 dark:border-stone-800 dark:bg-stone-900/60" aria-label="Suggested searches">
          <p className="text-sm font-semibold">Try a search</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {["SQL joins", "data cleaning", "sales dataset"].map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => setQuery(suggestion)}
                className="rounded-full border border-stone-300 bg-white px-3 py-2 text-sm font-medium text-stone-700 transition hover:border-emerald-700 hover:text-emerald-800 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-200 dark:hover:text-emerald-300"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </section>
      ) : (
        <>
          <div className="mx-auto mb-6 flex max-w-6xl flex-col gap-4 border-b border-stone-200 pb-5 dark:border-stone-800 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-stone-600 dark:text-stone-300" aria-live="polite">
              {visibleResults.length} {visibleResults.length === 1 ? "match" : "matches"} for <span className="font-semibold text-stone-900 dark:text-stone-50">“{query.trim()}”</span>
            </p>
            <div className="flex flex-wrap gap-2" aria-label="Filter search results">
              {categories.map((category) => {
                const count = category.value === "all"
                  ? matchingResults.length
                  : matchingResults.filter((result) => result.category === category.value).length;
                return (
                  <button
                    key={category.value}
                    type="button"
                    aria-pressed={categoryFilter === category.value}
                    onClick={() => setCategoryFilter(category.value)}
                    className={`rounded-full border px-3 py-2 text-sm font-semibold transition ${
                      categoryFilter === category.value
                        ? "border-emerald-800 bg-emerald-800 text-white dark:border-emerald-600 dark:bg-emerald-600"
                        : "border-stone-300 text-stone-700 hover:border-stone-500 dark:border-stone-700 dark:text-stone-200"
                    }`}
                  >
                    {category.label} <span className="ml-1 opacity-75">{count}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {visibleResults.length ? (
            <div className="grid gap-8 md:grid-cols-2">
              {categories.filter((category) => category.value !== "all").map((category) => {
                if (categoryFilter !== "all" && categoryFilter !== category.value) return null;
                const group = visibleResults.filter((result) => result.category === category.value);
                if (!group.length) return null;

                return (
                  <section key={category.value} className="min-w-0" aria-labelledby={`search-${category.value.toLowerCase()}-heading`}>
                    <div className="mb-3 flex items-baseline justify-between gap-3">
                      <h2 id={`search-${category.value.toLowerCase()}-heading`} className="text-lg font-bold">{category.heading}</h2>
                      <span className="text-xs font-medium text-stone-500 dark:text-stone-400">{group.length}</span>
                    </div>
                    <ul className="grid gap-3">
                      {group.map((result) => (
                        <li key={result.id}>
                          <article className="flex h-full items-start gap-3 rounded-2xl border border-stone-200 bg-white/80 p-4 shadow-sm transition hover:border-stone-300 dark:border-stone-800 dark:bg-stone-900/70 dark:hover:border-stone-700">
                            <Link href={result.href} className="min-w-0 flex-1 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700">
                              <span className="text-xs font-semibold uppercase tracking-wide text-emerald-800 dark:text-emerald-300">{result.details}</span>
                              <h3 className="mt-2 font-bold leading-snug text-stone-900 dark:text-stone-50">{result.title}</h3>
                              <p className="mt-1.5 text-sm leading-6 text-stone-600 dark:text-stone-300">{result.description}</p>
                            </Link>
                            <BookmarkButton itemType={result.savedItemType} itemId={result.savedItemId} title={result.title} />
                          </article>
                        </li>
                      ))}
                    </ul>
                  </section>
                );
              })}
            </div>
          ) : (
            <section className="mx-auto max-w-2xl rounded-2xl border border-dashed border-stone-300 px-5 py-10 text-center dark:border-stone-700" role="status">
              <h2 className="text-lg font-bold">No matching content</h2>
              <p className="mt-2 text-sm leading-6 text-stone-600 dark:text-stone-300">
                Try fewer words or search for a skill, topic, or dataset name.
              </p>
            </section>
          )}
        </>
      )}
    </main>
  );
}
