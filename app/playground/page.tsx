"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BackButton } from "@/components/back-button";
import { getTopicProjectById, type TopicProject } from "@/lib/topic-content";
import { trackDetails } from "@/lib/content";

type Language = "sql" | "python";
type SqlResult = { columns: string[]; values: unknown[][] };
type SqlDatabase = {
  exec: (query: string) => SqlResult[];
  close: () => void;
  run: (query: string) => void;
};
type SqlEngine = (options: { locateFile: (file: string) => string }) => Promise<{
  Database: new () => SqlDatabase;
}>;
type CodeEditorInstance = {
  getValue: () => string;
  setValue: (value: string) => void;
  setOption: (option: string, value: unknown) => void;
  on: (event: "change", listener: () => void) => void;
  addKeyMap: (keys: Record<string, () => void>) => void;
  getWrapperElement: () => HTMLElement;
  toTextArea: () => void;
};
type CodeEditorFactory = {
  fromTextArea: (element: HTMLTextAreaElement, options: Record<string, unknown>) => CodeEditorInstance;
};

declare global {
  interface Window {
    initSqlJs?: SqlEngine;
    CodeMirror?: CodeEditorFactory;
  }
}

const sqlExample = "SELECT region, SUM(amount) AS revenue\nFROM sales\nGROUP BY region\nORDER BY revenue DESC;";
const pythonExample = "sales = [1200, 850, 1640, 920]\naverage = sum(sales) / len(sales)\nprint(f\"Average sale: ${average:,.2f}\")";
const sampleSales = [
  [1, "North", "Laptop", 1200, "Q1"],
  [2, "South", "Monitor", 450, "Q1"],
  [3, "West", "Laptop", 1640, "Q2"],
  [4, "North", "Keyboard", 120, "Q2"],
  [5, "South", "Laptop", 980, "Q2"],
  [6, "West", "Monitor", 520, "Q1"],
] as const;
const sampleRegionalTargets = [
  ["North", 1300],
  ["South", 1000],
  ["West", 2000],
] as const;
const sqlExamples = [
  { label: "Revenue by region", code: sqlExample },
  { label: "Top orders", code: "SELECT id, product, amount\nFROM sales\nORDER BY amount DESC\nLIMIT 5;" },
  { label: "Product totals", code: "SELECT product, COUNT(*) AS orders, ROUND(SUM(amount), 2) AS revenue\nFROM sales\nGROUP BY product\nORDER BY revenue DESC;" },
  { label: "Compare with targets", code: "SELECT s.region, ROUND(SUM(s.amount), 2) AS revenue, t.target_amount\nFROM sales AS s\nLEFT JOIN regional_targets AS t ON s.region = t.region\nGROUP BY s.region, t.target_amount\nORDER BY revenue DESC;" },
];
const sqlCdn = "https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/";
const pythonCdn = "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/";
const editorCdn = "https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.16/";
const scriptLoads = new Map<string, Promise<void>>();

function loadScript(src: string, loaded: () => boolean) {
  if (loaded()) return Promise.resolve();
  const existingLoad = scriptLoads.get(src);
  if (existingLoad) return existingLoad;
  const load = new Promise<void>((resolve, reject) => {
    const existingScript = document.querySelector<HTMLScriptElement>(`script[src="${src}"]`);
    if (existingScript) {
      existingScript.addEventListener("load", () => resolve(), { once: true });
      existingScript.addEventListener("error", () => reject(new Error("We couldn’t load the code tools. Check your internet connection and try again.")), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("We couldn’t load the code tools. Check your internet connection and try again."));
    document.head.appendChild(script);
  });
  scriptLoads.set(src, load);
  return load;
}

function loadStylesheet(href: string) {
  if (document.querySelector(`link[href="${href}"]`)) return Promise.resolve();
  return new Promise<void>((resolve, reject) => {
    const stylesheet = document.createElement("link");
    stylesheet.rel = "stylesheet";
    stylesheet.href = href;
    stylesheet.onload = () => resolve();
    stylesheet.onerror = () => reject(new Error("Could not load editor styles."));
    document.head.appendChild(stylesheet);
  });
}

function CodeEditor({ value, language, onChange, onRun }: { value: string; language: Language; onChange: (value: string) => void; onRun: () => void }) {
  const textarea = useRef<HTMLTextAreaElement>(null);
  const editor = useRef<CodeEditorInstance | null>(null);
  const onChangeRef = useRef(onChange);
  const onRunRef = useRef(onRun);
  const languageRef = useRef(language);
  onChangeRef.current = onChange;
  onRunRef.current = onRun;
  languageRef.current = language;

  useEffect(() => {
    let active = true;
    const setup = async () => {
      try {
        await Promise.all([
          loadStylesheet(`${editorCdn}codemirror.min.css`),
          loadStylesheet(`${editorCdn}theme/material-darker.min.css`),
          loadScript(`${editorCdn}codemirror.min.js`, () => Boolean(window.CodeMirror)),
        ]);
        await Promise.all([
          loadScript(`${editorCdn}mode/sql/sql.min.js`, () => false),
          loadScript(`${editorCdn}mode/python/python.min.js`, () => false),
          loadScript(`${editorCdn}addon/edit/matchbrackets.min.js`, () => false),
        ]);
        if (!active || !textarea.current || !window.CodeMirror) return;
        const instance = window.CodeMirror.fromTextArea(textarea.current, {
          mode: languageRef.current === "sql" ? "text/x-sql" : "python",
          theme: "material-darker",
          lineNumbers: true,
          matchBrackets: true,
          indentUnit: 4,
          tabSize: 4,
          lineWrapping: false,
          extraKeys: { "Ctrl-Enter": () => onRunRef.current(), "Cmd-Enter": () => onRunRef.current() },
        });
        editor.current = instance;
        const wrapper = instance.getWrapperElement();
        wrapper.setAttribute("role", "textbox");
        wrapper.setAttribute("aria-multiline", "true");
        wrapper.setAttribute("aria-label", languageRef.current === "sql" ? "SQL query editor" : "Python code editor");
        instance.on("change", () => onChangeRef.current(instance.getValue()));
      } catch {
        // Keep the native textarea available if the optional editor CDN is unavailable.
      }
    };
    void setup();
    return () => {
      active = false;
      editor.current?.toTextArea();
      editor.current = null;
    };
  }, []);

  useEffect(() => {
    editor.current?.setOption("mode", language === "sql" ? "text/x-sql" : "python");
    const wrapper = editor.current?.getWrapperElement();
    wrapper?.setAttribute("role", "textbox");
    wrapper?.setAttribute("aria-multiline", "true");
    wrapper?.setAttribute("aria-label", language === "sql" ? "SQL query editor" : "Python code editor");
  }, [language]);

  useEffect(() => {
    if (editor.current && editor.current.getValue() !== value) editor.current.setValue(value);
  }, [value]);

  return <textarea ref={textarea} value={value} onChange={(event) => onChange(event.target.value)} spellCheck={false} autoCapitalize="off" autoCorrect="off" aria-label={language === "sql" ? "SQL query editor" : "Python code editor"} className="playground-editor block min-h-[300px] w-full resize-y bg-[#130f1b] p-5 font-mono text-sm leading-6 text-[#f3ede0] outline-none focus:ring-2 focus:ring-inset focus:ring-emerald-600 sm:min-h-[390px]" />;
}

function createPythonWorker() {
  const workerSource = `
    importScripts("${pythonCdn}pyodide.js");
    let runtime;
    self.onmessage = async (event) => {
      let output = "";
      try {
        runtime ||= await loadPyodide({ indexURL: "${pythonCdn}" });
        runtime.setStdout({ batched: (text) => { output += text + "\\n"; } });
        const result = await runtime.runPythonAsync(event.data.code);
        self.postMessage({ output, value: result == null ? "" : String(result) });
      } catch (error) {
        self.postMessage({ error: String(error), output });
      }
    };
  `;
  const url = URL.createObjectURL(new Blob([workerSource], { type: "text/javascript" }));
  return { worker: new Worker(url), url };
}

function downloadCsv(results: SqlResult[]) {
  const csv = results.map((result) => [
    result.columns,
    ...result.values,
  ].map((row) => row.map((value) => {
    const text = value === null ? "" : String(value);
    return `"${text.replaceAll('"', '""')}"`;
  }).join(",")).join("\r\n")).join("\r\n\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "datadojo-query-results.csv";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function PlaygroundPage() {
  const [language, setLanguage] = useState<Language>("sql");
  const [sqlCode, setSqlCode] = useState(sqlExample);
  const [pythonCode, setPythonCode] = useState(pythonExample);
  const [output, setOutput] = useState("Run your code to see results here.");
  const [sqlResults, setSqlResults] = useState<SqlResult[]>([]);
  const [status, setStatus] = useState<"idle" | "running" | "success" | "error">("idle");
  const [duration, setDuration] = useState<number | null>(null);
  const [draftsLoaded, setDraftsLoaded] = useState(false);
  const [embedded, setEmbedded] = useState(false);
  const [project, setProject] = useState<TopicProject | null>(null);
  const [projectError, setProjectError] = useState("");
  const database = useRef<SqlDatabase | null>(null);
  const worker = useRef<Worker | null>(null);
  const workerUrl = useRef<string | null>(null);
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setEmbedded(params.get("embedded") === "1");
    const projectId = params.get("project");
    const selectedProject = projectId ? getTopicProjectById(projectId) : null;
    setProject(selectedProject);
    if (projectId && !selectedProject) {
      setProjectError("That practice project could not be found. Choose a topic again to open a valid project.");
    }

    if (selectedProject) {
      setLanguage(selectedProject.language);
      if (selectedProject.language === "sql") setSqlCode(selectedProject.starterCode);
      else setPythonCode(selectedProject.starterCode);
    }

    try {
      const savedSql = window.localStorage.getItem("datadojo-playground-sql");
      const savedPython = window.localStorage.getItem("datadojo-playground-python");
      const requestedLanguage = params.get("lang");
      const starterCode = params.get("code");
      if (!selectedProject) {
        if (savedSql) setSqlCode(savedSql);
        if (savedPython) setPythonCode(savedPython);
        if (requestedLanguage === "sql" || requestedLanguage === "python") setLanguage(requestedLanguage);
        if (starterCode !== null && requestedLanguage === "sql") setSqlCode(starterCode);
        if (starterCode !== null && requestedLanguage === "python") setPythonCode(starterCode);
      }
    } catch {
      // The editor remains usable when browser storage is unavailable.
    }
    setDraftsLoaded(true);
  }, []);

  useEffect(() => {
    if (!draftsLoaded) return;
    try {
      window.localStorage.setItem("datadojo-playground-sql", sqlCode);
      window.localStorage.setItem("datadojo-playground-python", pythonCode);
    } catch {
      // Storage can be disabled by browser privacy settings.
    }
  }, [draftsLoaded, sqlCode, pythonCode]);

  useEffect(() => () => {
    database.current?.close();
    worker.current?.terminate();
    if (workerUrl.current) URL.revokeObjectURL(workerUrl.current);
    if (timeout.current) clearTimeout(timeout.current);
  }, []);

  const runSql = async () => {
    await loadScript(`${sqlCdn}sql-wasm.js`, () => Boolean(window.initSqlJs));
    if (!window.initSqlJs) throw new Error("We couldn’t start the SQL tools. Refresh the page and try again.");
    if (!database.current) {
      const SQL = await window.initSqlJs({ locateFile: (file) => `${sqlCdn}${file}` });
      database.current = new SQL.Database();
      database.current.run("CREATE TABLE sales (id INTEGER, region TEXT, product TEXT, amount REAL, quarter TEXT);");
      const values = sampleSales.map((row) => `(${row.map((value) => typeof value === "number" ? value : `'${value.replaceAll("'", "''")}'`).join(", ")})`).join(", ");
      database.current.run(`INSERT INTO sales VALUES ${values};`);
      database.current.run("CREATE TABLE regional_targets (region TEXT, target_amount REAL);");
      const targetValues = sampleRegionalTargets.map(([region, target]) => `('${region}', ${target})`).join(", ");
      database.current.run(`INSERT INTO regional_targets VALUES ${targetValues};`);
    }
    setSqlResults(database.current.exec(sqlCode));
    setOutput("Query ran. It didn’t return any rows.");
  };

  const runPython = () => new Promise<void>((resolve, reject) => {
    if (!worker.current) {
      const created = createPythonWorker();
      worker.current = created.worker;
      workerUrl.current = created.url;
    }
    const currentWorker = worker.current;
    const finish = (action: () => void) => {
      if (timeout.current) clearTimeout(timeout.current);
      timeout.current = null;
      currentWorker.removeEventListener("message", onMessage);
      currentWorker.removeEventListener("error", onError);
      action();
    };
    const onMessage = (event: MessageEvent<{ output?: string; value?: string; error?: string }>) => finish(() => {
      if (event.data.error) {
        setOutput(`${event.data.output ?? ""}${event.data.error}`);
        reject(new Error("Python execution failed."));
      } else {
        setOutput([event.data.output?.trimEnd(), event.data.value].filter(Boolean).join("\n") || "Code ran, but didn’t print anything.");
        resolve();
      }
    });
    const onError = () => finish(() => reject(new Error("We couldn’t start Python. Check your internet connection and try again.")));
    currentWorker.addEventListener("message", onMessage);
    currentWorker.addEventListener("error", onError);
    timeout.current = setTimeout(() => finish(() => {
      currentWorker.terminate();
      worker.current = null;
      reject(new Error("Your code stopped after 15 seconds."));
    }), 15000);
    currentWorker.postMessage({ code: pythonCode });
  });

  const runCode = async () => {
    const startedAt = performance.now();
    setStatus("running");
    setDuration(null);
    setSqlResults([]);
    setOutput(language === "sql" ? "Preparing your sample data..." : "Loading Python. The first run may take a few seconds.");
    try {
      if (language === "sql") await runSql();
      else await runPython();
      setStatus("success");
      setDuration(Math.round(performance.now() - startedAt));
    } catch (error) {
      if (language === "sql" || (error instanceof Error && error.message !== "Python execution failed.")) {
        setOutput(error instanceof Error ? error.message : "We couldn’t run your code.");
      }
      setStatus("error");
    }
  };

  const code = language === "sql" ? sqlCode : pythonCode;
  const setCode = language === "sql" ? setSqlCode : setPythonCode;
  const onCodeChange = (value: string) => {
    setCode(value);
    setStatus("idle");
    setDuration(null);
    setSqlResults([]);
    setOutput("Code updated. Run it to see the new results.");
  };
  const totalRows = sqlResults.reduce((count, result) => count + result.values.length, 0);

  return (
    <main className={`${embedded ? "" : "min-h-screen px-4 py-8 sm:px-6 lg:px-8"} bg-[color:var(--background)] text-[color:var(--foreground)]`}>
      <div className="mx-auto max-w-7xl">
        <header className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-stone-300 pb-5 dark:border-stone-700">
          <div>
            {!embedded ? <BackButton label="← Back" className="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-stone-600 transition hover:text-stone-950 dark:text-stone-300 dark:hover:text-white" ariaLabel="Go back to the previous page" /> : null}
            <p className="section-kicker">DataDojo / Practice</p>
            <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">{project ? project.title : "Code playground"}</h1>
          </div>
          <div className="flex gap-2" role="tablist" aria-label="Programming language">
            {(["sql", "python"] as const).map((item) => (
              <button key={item} type="button" role="tab" aria-selected={language === item} onClick={() => { setLanguage(item); setOutput("Run your code to see results here."); setStatus("idle"); }} className={`rounded-md px-4 py-2 text-sm font-bold capitalize transition ${language === item ? "bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900" : "border border-stone-300 text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-800"}`}>
                {item}
              </button>
            ))}
          </div>
        </header>

        {project ? (
          <section className="mb-6 rounded-lg border border-sky-200 bg-sky-50 p-5 dark:border-sky-900 dark:bg-sky-950/30" aria-labelledby="project-task-heading">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="max-w-3xl">
                <p className="text-xs font-bold uppercase tracking-wider text-sky-800 dark:text-sky-300">
                  {trackDetails[project.track].label} project · {language.toUpperCase()}
                </p>
                <h2 id="project-task-heading" className="mt-2 text-lg font-bold text-sky-950 dark:text-sky-100">Your task</h2>
                <p className="mt-2 text-sm leading-6 text-sky-900 dark:text-sky-100">{project.task}</p>
              </div>
              <Link href={`/quizzes/${project.track}/${project.level}?topic=${encodeURIComponent(project.topicId)}`} className="text-sm font-semibold text-sky-800 underline underline-offset-2 dark:text-sky-200">
                Return to the topic quiz
              </Link>
            </div>
            <p className="mt-3 text-xs text-sky-800/80 dark:text-sky-200/80">A topic-specific starter is loaded in the editor. Your code runs in your browser.</p>
          </section>
        ) : null}
        {projectError ? <p className="mb-6 rounded-lg border border-rose-300 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200" role="alert">{projectError}</p> : null}

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
          <section className="min-w-0 overflow-hidden rounded-lg border border-stone-300 bg-white shadow-sm dark:border-stone-700 dark:bg-stone-900">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 px-4 py-3 dark:border-stone-700">
              <div className="flex items-center gap-3">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                <span className="text-sm font-semibold">{language === "sql" ? "query.sql" : "main.py"}</span>
                <span className="hidden text-xs text-stone-500 dark:text-stone-400 sm:inline">Runs in your browser</span>
              </div>
              <div className="flex items-center gap-3">
                <span className={`text-xs ${status === "error" ? "text-rose-600 dark:text-rose-300" : status === "success" ? "text-emerald-700 dark:text-emerald-300" : "text-stone-500 dark:text-stone-400"}`} role="status">{status === "running" ? "Running..." : status === "success" ? `${language === "sql" ? `${totalRows} rows` : "Finished"}${duration === null ? "" : ` · ${duration} ms`}` : status === "error" ? "Error" : draftsLoaded ? "Draft saved in this browser" : "Loading draft..."}</span>
                <button type="button" onClick={() => void runCode()} disabled={status === "running"} className="inline-flex items-center gap-2 rounded-md bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-wait disabled:opacity-60"><span aria-hidden="true">▶</span> Run</button>
              </div>
            </div>
            <CodeEditor value={code} language={language} onChange={onCodeChange} onRun={() => void runCode()} />
            <div className="border-t border-stone-200 dark:border-stone-700">
              <div className="flex items-center justify-between border-b border-stone-200 px-4 py-2.5 dark:border-stone-700">
                <h2 className="text-xs font-bold uppercase tracking-wider">{language === "sql" ? "Results" : "Console"}</h2>
                {language === "sql" && sqlResults.length ? <button type="button" onClick={() => downloadCsv(sqlResults)} className="ml-auto mr-4 text-xs font-semibold text-emerald-800 hover:text-emerald-600 dark:text-emerald-300">Export CSV</button> : null}
                <button type="button" onClick={() => { setOutput("Run your code to see results here."); setSqlResults([]); setStatus("idle"); }} className="text-xs font-medium text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-white">Clear</button>
              </div>
              {language === "sql" && sqlResults.length ? (
                <div className="max-h-80 overflow-auto p-4">
                  {sqlResults.map((result, resultIndex) => (
                    <div key={`${resultIndex}-${result.columns.join("-")}`} className="mb-4 last:mb-0">
                      {sqlResults.length > 1 ? <p className="mb-2 text-xs font-semibold text-stone-500 dark:text-stone-400">Result {resultIndex + 1}</p> : null}
                      <table className="min-w-full border-collapse text-left font-mono text-xs" aria-label="SQL query result">
                        <thead><tr>{result.columns.map((column) => <th key={column} className="whitespace-nowrap border-b border-stone-300 px-3 py-2 font-semibold dark:border-stone-600">{column}</th>)}</tr></thead>
                        <tbody>{result.values.map((row, rowIndex) => <tr key={rowIndex} className="even:bg-stone-100/70 dark:even:bg-stone-800/70">{row.map((value, columnIndex) => <td key={columnIndex} className="whitespace-nowrap border-b border-stone-200 px-3 py-2 dark:border-stone-700">{value === null ? <span className="italic text-stone-400">NULL</span> : String(value)}</td>)}</tr>)}</tbody>
                      </table>
                    </div>
                  ))}
                </div>
              ) : <pre className={`max-h-72 min-h-24 overflow-auto whitespace-pre-wrap p-4 font-mono text-xs leading-5 ${status === "error" ? "text-rose-700 dark:text-rose-300" : "text-stone-700 dark:text-stone-200"}`}>{output}</pre>}
            </div>
          </section>

          <aside className="space-y-5">
            {language === "sql" ? (
              <section className="rounded-lg border border-stone-300 bg-white p-5 dark:border-stone-700 dark:bg-stone-900">
                <p className="section-kicker">Available data</p>
                <h2 className="mt-2 text-lg font-bold">sales</h2>
                <p className="mt-1 text-sm text-stone-600 dark:text-stone-300">Six sample orders in a temporary SQLite database.</p>
                <dl className="mt-4 divide-y divide-stone-200 text-sm dark:divide-stone-700">
                  {[["id", "integer"], ["region", "text"], ["product", "text"], ["amount", "real"], ["quarter", "text"]].map(([name, type]) => <div key={name} className="flex justify-between gap-3 py-2"><dt className="font-mono">{name}</dt><dd className="text-stone-500 dark:text-stone-400">{type}</dd></div>)}
                </dl>
                <div className="mt-4 border-t border-stone-200 pt-4 dark:border-stone-700">
                  <h3 className="text-sm font-bold">regional_targets</h3>
                  <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">region (text), target_amount (real)</p>
                </div>
                <div className="mt-5 border-t border-stone-200 pt-4 dark:border-stone-700">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">Try an example</p>
                  <div className="flex flex-wrap gap-2">
                    {sqlExamples.map((example) => <button key={example.label} type="button" onClick={() => { setSqlCode(example.code); setSqlResults([]); setOutput("Run your code to see results here."); setStatus("idle"); }} className="rounded-md border border-stone-300 px-2.5 py-1.5 text-left text-xs font-medium text-stone-700 hover:border-emerald-600 hover:text-emerald-800 dark:border-stone-700 dark:text-stone-200 dark:hover:text-emerald-300">{example.label}</button>)}
                  </div>
                </div>
              </section>
            ) : (
              <section className="rounded-lg border border-stone-300 bg-white p-5 dark:border-stone-700 dark:bg-stone-900">
                <p className="section-kicker">Python</p>
                <h2 className="mt-2 text-lg font-bold">Run Python in your browser</h2>
                <p className="mt-2 text-sm leading-6 text-stone-600 dark:text-stone-300">Your code runs on your device and isn’t sent to DataDojo.</p>
                <p className="mt-3 text-xs text-stone-500 dark:text-stone-400">Python loads the first time you run code. Each run can take up to 15 seconds.</p>
              </section>
            )}
            {language === "sql" ? (
              <section className="overflow-hidden rounded-lg border border-stone-300 bg-white dark:border-stone-700 dark:bg-stone-900">
                <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4 dark:border-stone-700">
                  <div><p className="section-kicker">Dataset</p><h2 className="mt-1 font-bold">Sales preview</h2></div>
                  <button type="button" onClick={() => { setSqlCode("SELECT * FROM sales LIMIT 10;"); setSqlResults([]); setStatus("idle"); setOutput("Code updated. Run it to see the new results."); }} className="text-xs font-semibold text-emerald-800 hover:text-emerald-600 dark:text-emerald-300">Show all rows</button>
                </div>
                <div className="overflow-x-auto">
                  <table className="min-w-full text-left font-mono text-[11px]">
                    <thead><tr className="text-stone-500 dark:text-stone-400">{["id", "region", "product", "amount", "quarter"].map((column) => <th key={column} className="px-3 py-2 font-semibold">{column}</th>)}</tr></thead>
                    <tbody>{sampleSales.map((row) => <tr key={row[0]} className="border-t border-stone-200 dark:border-stone-700">{row.map((value, index) => <td key={index} className="whitespace-nowrap px-3 py-2">{value}</td>)}</tr>)}</tbody>
                  </table>
                </div>
                <div className="border-t border-stone-200 px-5 py-3 text-xs text-stone-500 dark:border-stone-700 dark:text-stone-400">6 rows · SQLite · resets when you leave</div>
              </section>
            ) : null}
          </aside>
        </div>
      </div>
    </main>
  );
}