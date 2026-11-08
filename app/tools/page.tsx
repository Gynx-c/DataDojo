"use client";

import { ChangeEvent, DragEvent, useMemo, useState } from "react";
import { BackButton } from "@/components/back-button";
import { convertExcelFormula } from "@/lib/formula-converter";

const sampleCsv = `customer_id,region,orders,revenue
101,North,12,4200
102,South,8,3100
103,West,15,5600
104,North,9,3500
105,South,11,4300`;

function parseCsv(text: string) {
  const rows: string[][] = [];
  let row: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    const nextCharacter = text[index + 1];

    if (character === '"') {
      if (inQuotes && nextCharacter === '"') {
        current += '"';
        index += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (character === "," && !inQuotes) {
      row.push(current);
      current = "";
      continue;
    }

    if ((character === "\n" || character === "\r") && !inQuotes) {
      if (character === "\r" && nextCharacter === "\n") {
        index += 1;
      }
      if (current || row.length) {
        row.push(current);
        rows.push(row);
        row = [];
        current = "";
      }
      continue;
    }

    current += character;
  }

  if (current || row.length) {
    row.push(current);
    rows.push(row);
  }

  const normalized = rows.filter((line) => line.some((cell) => cell.trim().length > 0));
  if (!normalized.length) return { headers: [], rows: [] };

  const headers = normalized[0].map((cell) => cell.trim());
  const body = normalized.slice(1).map((line) => {
    const padded = [...line];
    while (padded.length < headers.length) padded.push("");
    return padded.slice(0, headers.length).map((cell) => cell.trim());
  });

  return { headers, rows: body };
}

export default function ToolsPage() {
  const [activeTab, setActiveTab] = useState<"csv" | "formula" | "playground">("csv");
  const [csvInput, setCsvInput] = useState(sampleCsv);
  const [formula, setFormula] = useState("=SUM(A2:A10)");
  const [target, setTarget] = useState<"sql" | "dax" | "pandas">("sql");
  const [dragActive, setDragActive] = useState(false);

  const csvTable = useMemo(() => parseCsv(csvInput), [csvInput]);
  const convertedFormula = useMemo(() => convertExcelFormula(formula, target), [formula, target]);

  const generatedSql = useMemo(() => {
    if (!csvTable.headers.length) return "SELECT *\nFROM dataset;";
    const numericColumns = csvTable.headers.filter((header) =>
      csvTable.rows.some((row) => row[csvTable.headers.indexOf(header)] && !Number.isNaN(Number(row[csvTable.headers.indexOf(header)]))),
    );
    const aggTarget = numericColumns.includes("revenue") ? "revenue" : numericColumns[0] ?? "value";
    const groupColumn = csvTable.headers.find((header) => header.toLowerCase().includes("region")) ?? csvTable.headers[1] ?? csvTable.headers[0] ?? "category";
    return `SELECT\n  ${groupColumn} AS segment,\n  SUM(${aggTarget}) AS total_${aggTarget}\nFROM dataset\nGROUP BY ${groupColumn}\nORDER BY total_${aggTarget} DESC;`;
  }, [csvTable]);

  const handleCsvFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === "string" ? reader.result : "";
      if (text.trim()) setCsvInput(text);
    };
    reader.readAsText(file);
  };

  const onFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) handleCsvFile(file);
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragActive(false);
    const file = event.dataTransfer.files?.[0];
    if (file) handleCsvFile(file);
  };

  return (
    <main className="min-h-screen bg-[color:var(--background)] px-4 py-10 text-[color:var(--foreground)] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <BackButton label="← Back" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-stone-600 transition hover:text-stone-950 dark:text-stone-300 dark:hover:text-white" />

        <header className="mb-8 border-b border-stone-300 pb-6 dark:border-stone-700">
          <p className="section-kicker">Data tools</p>
          <h1 className="mt-2 text-4xl font-black tracking-tight">Data tools</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-stone-600 dark:text-stone-300">
            Preview CSV files or convert Excel formulas to SQL, DAX, or pandas.
          </p>
        </header>

        <div>
          <div className="mb-6 flex flex-wrap gap-2 border-b border-stone-300 dark:border-stone-700" role="tablist" aria-label="Data tools">
            <button
              id="csv-tab"
              type="button"
              role="tab"
              aria-selected={activeTab === "csv"}
              aria-controls="csv-panel"
              onClick={() => setActiveTab("csv")}
              className={`border-b-2 px-4 py-3 text-sm font-semibold transition ${activeTab === "csv" ? "border-emerald-700 text-stone-950 dark:border-emerald-400 dark:text-white" : "border-transparent text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100"}`}
            >
              CSV viewer
            </button>
            <button
              id="formula-tab"
              type="button"
              role="tab"
              aria-selected={activeTab === "formula"}
              aria-controls="formula-panel"
              onClick={() => setActiveTab("formula")}
              className={`border-b-2 px-4 py-3 text-sm font-semibold transition ${activeTab === "formula" ? "border-emerald-700 text-stone-950 dark:border-emerald-400 dark:text-white" : "border-transparent text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100"}`}
            >
              Formula converter
            </button>
            <button
              id="playground-tab"
              type="button"
              role="tab"
              aria-selected={activeTab === "playground"}
              aria-controls="playground-panel"
              onClick={() => setActiveTab("playground")}
              className={`border-b-2 px-4 py-3 text-sm font-semibold transition ${activeTab === "playground" ? "border-emerald-700 text-stone-950 dark:border-emerald-400 dark:text-white" : "border-transparent text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100"}`}
            >
              Playground
            </button>
          </div>

          {activeTab === "csv" ? <section id="csv-panel" role="tabpanel" aria-labelledby="csv-tab" className="glass-card p-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="section-kicker">CSV viewer</p>
                <h2 className="mt-2 text-2xl font-black tracking-tight">Paste or upload CSV data</h2>
              </div>
            </div>

            <div
              onDragOver={(event) => {
                event.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={onDrop}
              className={`mt-4 rounded-xl border-2 border-dashed p-3 transition ${dragActive ? "border-emerald-600 bg-emerald-50 dark:bg-emerald-950/30" : "border-stone-300 bg-white dark:border-stone-700 dark:bg-stone-950"}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-stone-500 dark:text-stone-400">Your CSV data</p>
                <label className="cursor-pointer rounded-md bg-stone-900 px-3 py-2 text-xs font-semibold text-white hover:bg-stone-700 dark:bg-stone-100 dark:text-stone-900">
                  Upload CSV
                  <input type="file" accept=".csv,text/csv" onChange={onFileChange} className="hidden" />
                </label>
              </div>
              <textarea
                value={csvInput}
                onChange={(event) => setCsvInput(event.target.value)}
                spellCheck={false}
                className="mt-3 h-52 w-full rounded-lg border border-stone-200 bg-transparent p-3 font-mono text-xs text-stone-800 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20 dark:border-stone-700 dark:text-stone-100"
              />
            </div>

            <div className="mt-5 rounded-xl border border-stone-200 bg-stone-50 p-4 dark:border-stone-700 dark:bg-stone-900/80">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-stone-500 dark:text-stone-400">Suggested SQL</p>
              <pre className="mt-3 overflow-x-auto whitespace-pre-wrap font-mono text-xs text-stone-800 dark:text-stone-100">{generatedSql}</pre>
            </div>

            <div className="mt-5 overflow-x-auto rounded-xl border border-stone-200 dark:border-stone-700">
              <table className="min-w-full border-collapse text-left text-xs">
                <thead className="bg-stone-100 dark:bg-stone-900/80">
                  <tr>
                    {csvTable.headers.map((header) => (
                      <th key={header} className="whitespace-nowrap border-b border-stone-200 px-3 py-2 font-semibold text-stone-700 dark:border-stone-700 dark:text-stone-200">
                        {header || "column"}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {csvTable.rows.length ? (
                    csvTable.rows.map((row, rowIndex) => (
                      <tr key={`${rowIndex}-${row.join('-')}`} className="border-b border-stone-200 last:border-b-0 dark:border-stone-700">
                        {row.map((value, columnIndex) => (
                          <td key={`${rowIndex}-${columnIndex}`} className="whitespace-nowrap px-3 py-2 text-stone-600 dark:text-stone-300">
                            {value || "—"}
                          </td>
                        ))}
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={Math.max(csvTable.headers.length || 1, 1)} className="px-3 py-6 text-center text-stone-500 dark:text-stone-400">
                        Add CSV data above to see a table preview.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section> : null}

          {activeTab === "formula" ? <section id="formula-panel" role="tabpanel" aria-labelledby="formula-tab" className="glass-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="section-kicker">Formula converter</p>
                <h2 className="mt-2 text-2xl font-black tracking-tight">Convert an Excel formula</h2>
              </div>
              <label className="flex items-center gap-2 text-sm text-stone-600 dark:text-stone-300">
                <span>Convert to</span>
                <select
                  value={target}
                  onChange={(event) => setTarget(event.target.value as "sql" | "dax" | "pandas")}
                  className="rounded-md border border-stone-300 bg-white px-2 py-1.5 text-sm outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20 dark:border-stone-700 dark:bg-stone-900"
                >
                  <option value="sql">SQL</option>
                  <option value="dax">DAX</option>
                  <option value="pandas">Pandas</option>
                </select>
              </label>
            </div>

            <textarea
              value={formula}
              onChange={(event) => setFormula(event.target.value)}
              spellCheck={false}
              className="mt-4 h-28 w-full rounded-xl border border-stone-300 bg-white p-3 font-mono text-sm text-stone-800 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
            />

            <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/30">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-300">Converted output</p>
              <pre className="mt-3 overflow-x-auto whitespace-pre-wrap font-mono text-sm text-emerald-900 dark:text-emerald-100">{convertedFormula.output}</pre>
            </div>

            <div className="mt-5 rounded-xl border border-stone-200 bg-stone-50 p-4 dark:border-stone-700 dark:bg-stone-900/80">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-stone-500 dark:text-stone-400">About this result</p>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-stone-600 dark:text-stone-300">
                {convertedFormula.notes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {[
                "=SUM(A2:A10)",
                "=IF(B2>100,\"High\",\"Low\")",
                "=A2+B2",
                "=COUNTIF(A:A,\">10\")",
              ].map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => setFormula(example)}
                  className="rounded-full border border-stone-300 px-3 py-1.5 text-xs font-semibold text-stone-700 transition hover:border-stone-500 dark:border-stone-700 dark:text-stone-200"
                >
                  {example}
                </button>
              ))}
            </div>
          </section> : null}

          {activeTab === "playground" ? (
            <section id="playground-panel" role="tabpanel" aria-labelledby="playground-tab">
              <iframe
                title="SQL and Python code playground"
                src="/playground?embedded=1"
                className="min-h-[1100px] w-full border-0"
              />
            </section>
          ) : null}
        </div>
      </div>
    </main>
  );
}
