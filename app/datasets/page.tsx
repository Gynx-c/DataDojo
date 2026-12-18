"use client";

import Link from "next/link";
import { useState } from "react";
import { BackButton } from "@/components/back-button";
import { datasets, type Dataset } from "@/lib/datasets";
import { BookmarkButton } from "@/components/bookmark-button";

type SortOrder = "newest" | "topic" | "alphabetical";

function getLocationValues(dataset: Dataset) {
  const locationColumnIndex = dataset.columns.findIndex((column) => ["country", "region"].includes(column.toLowerCase()));
  if (locationColumnIndex < 0) return [];

  const column = dataset.columns[locationColumnIndex].toLowerCase();
  return Array.from(new Set(dataset.rows.map((row) => `${column}:${row[locationColumnIndex]}`)));
}

function downloadCsv(dataset: Dataset) {
  const escapeCsv = (value: string | number) => `"${String(value).replaceAll('"', '""')}"`;
  const content = [dataset.columns, ...dataset.rows].map((row) => row.map(escapeCsv).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([content], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${dataset.id}.csv`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function DatasetsPage() {
  const [search, setSearch] = useState("");
  const [openDataset, setOpenDataset] = useState<string | null>(null);
  const [topic, setTopic] = useState("all");
  const [location, setLocation] = useState("all");
  const [sortOrder, setSortOrder] = useState<SortOrder>("newest");
  const topics = Array.from(new Set(datasets.map((dataset) => dataset.industry))).sort((a, b) => a.localeCompare(b));
  const locations = Array.from(new Set(datasets.flatMap(getLocationValues))).sort((a, b) => a.localeCompare(b));
  const normalizedSearch = search.trim().toLowerCase();
  const filteredDatasets = datasets.filter((dataset) => {
    const matchesSearch = !normalizedSearch || `${dataset.title} ${dataset.industry} ${dataset.description}`.toLowerCase().includes(normalizedSearch);
    const matchesTopic = topic === "all" || dataset.industry === topic;
    const matchesLocation = location === "all" || getLocationValues(dataset).includes(location);
    return matchesSearch && matchesTopic && matchesLocation;
  }).sort((first, second) => {
    if (sortOrder === "topic") return first.industry.localeCompare(second.industry) || first.title.localeCompare(second.title);
    if (sortOrder === "alphabetical") return first.title.localeCompare(second.title);
    return datasets.indexOf(second) - datasets.indexOf(first);
  });

  return (
    <main className="min-h-screen bg-[color:var(--background)] px-4 py-10 text-[color:var(--foreground)] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <BackButton
          label="← Back"
          className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-stone-600 transition hover:text-stone-950 dark:text-stone-300 dark:hover:text-white"
        />
        <header className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-stone-300 pb-6 dark:border-stone-700">
          <div>
            <p className="section-kicker">Practice resources</p>
            <h1 className="mt-2 text-4xl font-black tracking-tight">Dataset library</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-stone-600 dark:text-stone-300">Explore small sample datasets. Preview the rows, download a CSV, or try a query in the playground.</p>
          </div>
          <label className="w-full sm:w-72">
            <span className="sr-only">Search sample datasets</span>
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search datasets" className="w-full rounded-md border border-stone-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20 dark:border-stone-700 dark:bg-stone-900" />
          </label>
        </header>

        <div className="mb-5 grid gap-3 sm:grid-cols-3">
          <label className="text-sm font-semibold">
            Topic
            <select value={topic} onChange={(event) => setTopic(event.target.value)} className="mt-1.5 w-full rounded-md border border-stone-300 bg-white px-3 py-2.5 text-sm font-normal dark:border-stone-700 dark:bg-stone-900">
              <option value="all">All topics</option>
              {topics.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label className="text-sm font-semibold">
            Country / region
            <select value={location} onChange={(event) => setLocation(event.target.value)} className="mt-1.5 w-full rounded-md border border-stone-300 bg-white px-3 py-2.5 text-sm font-normal dark:border-stone-700 dark:bg-stone-900">
              <option value="all">All locations</option>
              {locations.map((item) => {
                const [field, value] = item.split(":");
                return <option key={item} value={item}>{value} ({field})</option>;
              })}
            </select>
          </label>
          <label className="text-sm font-semibold">
            Sort by
            <select value={sortOrder} onChange={(event) => setSortOrder(event.target.value as SortOrder)} className="mt-1.5 w-full rounded-md border border-stone-300 bg-white px-3 py-2.5 text-sm font-normal dark:border-stone-700 dark:bg-stone-900">
              <option value="newest">Newest (catalog order)</option>
              <option value="topic">Topic</option>
              <option value="alphabetical">Alphabetical</option>
            </select>
          </label>
        </div>

        <p className="mb-4 text-xs font-medium text-stone-500 dark:text-stone-400" aria-live="polite">{filteredDatasets.length} {filteredDatasets.length === 1 ? "dataset" : "datasets"}</p>
        {filteredDatasets.length ? (
          <div className="divide-y divide-stone-300 border-y border-stone-300 dark:divide-stone-700 dark:border-stone-700">
            {filteredDatasets.map((dataset) => {
              const isOpen = openDataset === dataset.id;
              return (
                <article key={dataset.id} id={dataset.id} className="py-5">
                  <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <h2 className="text-xl font-bold">{dataset.title}</h2>
                        <span className="text-xs font-semibold uppercase text-emerald-800 dark:text-emerald-300">{dataset.format} · {dataset.rows.length} sample rows</span>
                      </div>
                      <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">{dataset.industry}</p>
                      <p className="mt-2 text-sm leading-6 text-stone-600 dark:text-stone-300">{dataset.description}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <BookmarkButton itemType="dataset" itemId={dataset.id} title={dataset.title} />
                      <button type="button" aria-expanded={isOpen} onClick={() => setOpenDataset(isOpen ? null : dataset.id)} className="rounded-md border border-stone-300 px-3 py-2 text-sm font-semibold hover:border-stone-500 dark:border-stone-700">
                        {isOpen ? "Close preview" : "Preview data"}
                      </button>
                      <button type="button" onClick={() => downloadCsv(dataset)} className="rounded-md bg-stone-900 px-3 py-2 text-sm font-semibold text-white hover:bg-stone-700 dark:bg-stone-100 dark:text-stone-900">
                        Download CSV
                      </button>
                    </div>
                  </div>
                  {isOpen ? (
                    <div className="mt-4 overflow-x-auto rounded-md border border-stone-300 dark:border-stone-700">
                      <table className="min-w-full text-left text-xs">
                        <thead className="bg-stone-100 dark:bg-stone-800"><tr>{dataset.columns.map((column) => <th key={column} className="whitespace-nowrap px-3 py-2 font-semibold">{column}</th>)}</tr></thead>
                        <tbody>{dataset.rows.map((row, rowIndex) => <tr key={rowIndex} className="border-t border-stone-200 dark:border-stone-700">{row.map((value, columnIndex) => <td key={columnIndex} className="whitespace-nowrap px-3 py-2">{value}</td>)}</tr>)}</tbody>
                      </table>
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>
        ) : (
          <p className="py-12 text-center text-sm text-stone-600 dark:text-stone-300">No datasets found for “{search}”. Try a different search.</p>
        )}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-b border-stone-300 pb-6 dark:border-stone-700">
          <p className="text-sm text-stone-600 dark:text-stone-300">Ready to try a query?</p>
          <Link href="/playground" className="rounded-md bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800">Open the playground</Link>
        </div>
      </div>
    </main>
  );
}
