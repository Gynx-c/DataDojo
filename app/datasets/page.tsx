"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { BackButton } from "@/components/back-button";

type Dataset = {
  id: string;
  title: string;
  industry: string;
  format: string;
  description: string;
  columns: string[];
  rows: Array<Array<string | number>>;
};

const datasets: Dataset[] = [
  {
    id: "retail-sales",
    title: "Retail sales snapshot",
    industry: "E-commerce",
    format: "CSV",
    description: "Sales amounts, products, regions, and quarters from a small shop.",
    columns: ["order_id", "region", "product", "amount", "quarter"],
    rows: [[1001, "North", "Laptop", 1200, "Q1"], [1002, "South", "Monitor", 450, "Q1"], [1003, "West", "Laptop", 1640, "Q2"], [1004, "North", "Keyboard", 120, "Q2"], [1005, "South", "Laptop", 980, "Q2"]],
  },
  {
    id: "hr-attrition",
    title: "Employee retention sample",
    industry: "Human resources",
    format: "CSV",
    description: "Sample employee tenure, departments, satisfaction, and whether employees left.",
    columns: ["employee_id", "department", "tenure_years", "satisfaction", "attrition"],
    rows: [[201, "Sales", 1.2, 2, "Yes"], [202, "Engineering", 5.8, 4, "No"], [203, "Support", 2.1, 3, "No"], [204, "Sales", 0.7, 1, "Yes"], [205, "Finance", 7.4, 4, "No"]],
  },
  {
    id: "lending-trends",
    title: "Bank lending trends",
    industry: "Finance",
    format: "CSV",
    description: "Sample loan applications with loan amounts, interest rates, terms, and decisions.",
    columns: ["loan_id", "segment", "principal", "apr", "term_months", "status"],
    rows: [[301, "Personal", 8000, 8.4, 36, "Approved"], [302, "Auto", 18500, 6.2, 60, "Approved"], [303, "Small business", 42000, 11.1, 48, "Review"], [304, "Personal", 3500, 14.2, 24, "Declined"], [305, "Auto", 22000, 5.9, 72, "Approved"]],
  },
  {
    id: "web-funnel",
    title: "Website funnel analysis",
    industry: "Marketing",
    format: "CSV",
    description: "Daily visits, sign-ups, and purchases from different marketing channels.",
    columns: ["date", "channel", "sessions", "signups", "purchases"],
    rows: [["2026-05-01", "Search", 1200, 96, 31], ["2026-05-01", "Email", 540, 81, 42], ["2026-05-02", "Social", 980, 49, 12], ["2026-05-02", "Search", 1320, 105, 38], ["2026-05-03", "Email", 610, 91, 47]],
  },
  {
    id: "inventory-health",
    title: "Inventory health",
    industry: "Operations",
    format: "CSV",
    description: "How much stock is available, when to reorder, and how long suppliers take to deliver.",
    columns: ["sku", "category", "on_hand", "reorder_at", "lead_days"],
    rows: [["A-104", "Audio", 18, 20, 9], ["B-228", "Office", 74, 30, 5], ["C-019", "Computer", 6, 12, 14], ["D-510", "Audio", 42, 15, 7], ["E-332", "Office", 11, 18, 4]],
  },
  {
    id: "support-queue",
    title: "Customer support queue",
    industry: "Support",
    format: "CSV",
    description: "Support requests, their response and resolution times, and customer ratings.",
    columns: ["ticket_id", "issue", "priority", "first_response_min", "resolution_hr", "csat"],
    rows: [[501, "Billing", "High", 12, 2.4, 5], [502, "Login", "Medium", 38, 5.1, 4], [503, "Delivery", "Low", 95, 22, 3], [504, "Billing", "Medium", 24, 3.2, 5], [505, "Technical", "High", 8, 1.7, 4]],
  },
];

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
  const filteredDatasets = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    if (!normalizedSearch) return datasets;
    return datasets.filter((dataset) => `${dataset.title} ${dataset.industry} ${dataset.description}`.toLowerCase().includes(normalizedSearch));
  }, [search]);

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

        <p className="mb-4 text-xs font-medium text-stone-500 dark:text-stone-400" aria-live="polite">{filteredDatasets.length} {filteredDatasets.length === 1 ? "dataset" : "datasets"}</p>
        {filteredDatasets.length ? (
          <div className="divide-y divide-stone-300 border-y border-stone-300 dark:divide-stone-700 dark:border-stone-700">
            {filteredDatasets.map((dataset) => {
              const isOpen = openDataset === dataset.id;
              return (
                <article key={dataset.id} className="py-5">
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
