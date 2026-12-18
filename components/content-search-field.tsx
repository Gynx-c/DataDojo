"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type FocusEvent, type KeyboardEvent } from "react";
import type { SearchResult } from "@/lib/content-search";

type ContentSearchFieldProps = {
  variant: "header" | "page";
  query?: string;
  onQueryChange?: (query: string) => void;
};

export function ContentSearchField({ variant, query: controlledQuery, onQueryChange }: ContentSearchFieldProps) {
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const instanceId = useId().replace(/:/g, "");
  const [localQuery, setLocalQuery] = useState("");
  const [suggestions, setSuggestions] = useState<SearchResult[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [focused, setFocused] = useState(false);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [suggestionError, setSuggestionError] = useState("");
  const query = controlledQuery ?? localQuery;
  const isHeader = variant === "header";
  const showSuggestions = focused && Boolean(query.trim());
  const suggestionListId = `content-search-suggestions-${instanceId}`;

  useEffect(() => {
    let active = true;
    if (!query.trim()) {
      setSuggestions([]);
      setSuggestionError("");
      setLoadingSuggestions(false);
      return () => { active = false; };
    }

    setLoadingSuggestions(true);
    setSuggestionError("");
    void import("@/lib/content-search")
      .then(({ searchContent }) => {
        if (active) setSuggestions(searchContent(query).slice(0, 6));
      })
      .catch(() => {
        if (active) setSuggestionError("Suggestions couldn’t be loaded. Press Enter to see search results.");
      })
      .finally(() => {
        if (active) setLoadingSuggestions(false);
      });

    return () => { active = false; };
  }, [query]);

  useEffect(() => {
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setFocused(false);
    };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, []);

  const updateQuery = (value: string) => {
    if (onQueryChange) onQueryChange(value);
    else setLocalQuery(value);
    setActiveIndex(-1);
  };

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      setFocused(false);
      setActiveIndex(-1);
      return;
    }
    if (!suggestions.length) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setFocused(true);
      setActiveIndex((index) => Math.min(index + 1, suggestions.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setFocused(true);
      setActiveIndex((index) => index <= 0 ? suggestions.length - 1 : index - 1);
    } else if (event.key === "Enter" && focused && activeIndex >= 0) {
      event.preventDefault();
      router.push(suggestions[activeIndex].href);
      setFocused(false);
    }
  };

  const rootClassName = isHeader ? "relative w-full" : "relative w-full";
  const formClassName = isHeader
    ? "flex h-10 items-center rounded-full border border-stone-300 bg-white/80 p-1 transition focus-within:border-emerald-700 focus-within:ring-2 focus-within:ring-emerald-700/20 dark:border-stone-700 dark:bg-stone-900/80"
    : "flex flex-col gap-2 rounded-2xl border border-stone-300 bg-white p-2 shadow-sm transition focus-within:border-emerald-700 focus-within:ring-4 focus-within:ring-emerald-700/10 dark:border-stone-700 dark:bg-stone-900 sm:flex-row";

  return (
    <div ref={rootRef} className={rootClassName} onBlur={handleBlur}>
      <form action="/search" role="search" className={formClassName}>
        <label htmlFor={`content-search-${variant}-${instanceId}`} className="sr-only">Search DataDojo content</label>
        <div className="relative min-w-0 flex-1">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={`pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 ${isHeader ? "text-stone-400" : "text-stone-500"}`}>
            <circle cx="10.8" cy="10.8" r="6.8" />
            <path d="m16 16 4.5 4.5" />
          </svg>
          <input
            id={`content-search-${variant}-${instanceId}`}
            type="search"
            name="q"
            value={query}
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={showSuggestions}
            aria-controls={showSuggestions ? suggestionListId : undefined}
            aria-activedescendant={showSuggestions && activeIndex >= 0 ? `${suggestionListId}-${activeIndex}` : undefined}
            onFocus={() => setFocused(true)}
            onChange={(event) => updateQuery(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={isHeader ? "Search DataDojo" : "Search topics, tools, or datasets"}
            autoComplete="off"
            className={isHeader
              ? "h-8 w-full rounded-full border-0 bg-transparent py-1 pl-10 pr-8 text-sm outline-none focus:ring-0 dark:text-stone-50"
              : "h-12 w-full rounded-xl border-0 bg-transparent py-3 pl-11 pr-11 text-base outline-none focus:ring-0 dark:text-stone-50"}
          />
          {query ? (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => updateQuery("")}
              className="absolute right-1 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-stone-500 transition hover:bg-stone-100 hover:text-stone-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700 dark:hover:bg-stone-800 dark:hover:text-white"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
                <path d="m6 6 12 12M18 6 6 18" />
              </svg>
            </button>
          ) : null}
        </div>
        <button
          type="submit"
          aria-label="Search all content"
          className={isHeader
            ? "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-stone-600 transition hover:bg-stone-100 hover:text-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700 dark:text-stone-300 dark:hover:bg-stone-800 dark:hover:text-emerald-300"
            : "inline-flex min-h-12 items-center justify-center rounded-xl bg-emerald-800 px-6 text-sm font-bold text-white transition hover:bg-emerald-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500"}
        >
          {isHeader ? (
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
              <circle cx="10.8" cy="10.8" r="6.8" />
              <path d="m16 16 4.5 4.5" />
            </svg>
          ) : "Search"}
        </button>
      </form>

      {showSuggestions ? (
        <ul
          id={suggestionListId}
          role="listbox"
          aria-label="Search suggestions"
          className={`absolute left-0 right-0 z-[60] mt-2 max-h-[min(70vh,28rem)] overflow-y-auto rounded-2xl border border-stone-200 bg-white p-2 shadow-[0_20px_60px_rgba(17,17,17,0.18)] dark:border-stone-700 dark:bg-stone-900 ${isHeader ? "min-w-72" : ""}`}
        >
          {loadingSuggestions ? (
            <li className="px-3 py-4 text-sm text-stone-500 dark:text-stone-400" role="status">Finding matching topics and resources…</li>
          ) : suggestionError ? (
            <li className="px-3 py-4 text-sm text-rose-700 dark:text-rose-300" role="alert">{suggestionError}</li>
          ) : suggestions.length ? suggestions.map((result, index) => (
            <li
              key={result.id}
              id={`${suggestionListId}-${index}`}
              role="option"
              aria-selected={activeIndex === index}
              className={`rounded-xl ${activeIndex === index ? "bg-emerald-50 dark:bg-emerald-950/50" : ""}`}
            >
              <Link
                href={result.href}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => setFocused(false)}
                className="block rounded-xl px-3 py-2.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700"
              >
                <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-800 dark:text-emerald-300">{result.category} · {result.details}</span>
                <span className="mt-1 block truncate text-sm font-semibold text-stone-900 dark:text-stone-50">{result.title}</span>
                <span className="mt-0.5 block truncate text-xs text-stone-500 dark:text-stone-400">{result.description}</span>
              </Link>
            </li>
          )) : (
            <li className="px-3 py-4 text-sm text-stone-600 dark:text-stone-300" role="status">No suggestions. Press Enter to view the full search.</li>
          )}
        </ul>
      ) : null}
    </div>
  );
}
