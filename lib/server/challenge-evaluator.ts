import "server-only";

import { Worker } from "node:worker_threads";
import type { ChallengeFeedbackDetail } from "@/lib/challenge-submissions";

export type EvaluationResult = {
  status: "passed" | "failed";
  score: number;
  checksPassed: number;
  checksTotal: number;
  feedback: string;
  feedbackDetails: ChallengeFeedbackDetail[];
  evaluator: string;
  evaluatorVersion: number;
};

type Row = Array<string | number | null>;

type SqlSpec = {
  dataset: Row[];
  expectedColumns: string[];
  expectedRows: Row[];
  passFeedback: string;
  failHint: string;
};

// Server-only datasets and expected results. The cleanup dataset contains
// the invalid and duplicate rows its scenario describes; the segmentation
// dataset is the clean sample orders. Expected rows are the correct answer
// for each prompt, in the required order.
const SQL_SPECS: Record<string, SqlSpec> = {
  "sales-cleanup": {
    dataset: [
      [1, "North", "Laptop", 1200, "Q1"],
      [2, "South", "Monitor", 450, "Q1"],
      [3, "West", "Laptop", 1640, "Q2"],
      [4, "North", "Keyboard", 120, "Q2"],
      [5, "South", "Laptop", 980, "Q2"],
      [6, "West", "Monitor", 520, "Q1"],
      [2, "South", "Monitor", 450, "Q1"],
      [7, "East", "Keyboard", null, "Q2"],
      [8, "East", "Monitor", -300, "Q2"],
    ],
    expectedColumns: ["region", "total_sales"],
    expectedRows: [
      ["West", 2160],
      ["South", 1430],
      ["North", 1320],
    ],
    passFeedback:
      "Correct. Your query totals only valid sales per region, highest first, with duplicates and invalid amounts excluded.",
    failHint:
      "Check that duplicate order IDs count once, missing or negative amounts are excluded, and regions are sorted by total sales from highest to lowest.",
  },
  "sql-customer-segmentation": {
    dataset: [
      [1, "North", "Laptop", 1200, "Q1"],
      [2, "South", "Monitor", 450, "Q1"],
      [3, "West", "Laptop", 1640, "Q2"],
      [4, "North", "Keyboard", 120, "Q2"],
      [5, "South", "Laptop", 980, "Q2"],
      [6, "West", "Monitor", 520, "Q1"],
    ],
    expectedColumns: ["region", "product", "orders", "revenue"],
    expectedRows: [
      ["West", "Laptop", 1, 1640],
      ["North", "Laptop", 1, 1200],
      ["South", "Laptop", 1, 980],
      ["West", "Monitor", 1, 520],
      ["South", "Monitor", 1, 450],
      ["North", "Keyboard", 1, 120],
    ],
    passFeedback:
      "Correct. Your query groups orders by region and product with counts and revenue, sorted by revenue from highest to lowest.",
    failHint:
      "Check that you group by both region and product, count the orders, sum the amount as revenue, and sort by revenue from highest to lowest.",
  },
};

export function hasAutomatedChecker(challengeId: string): boolean {
  return challengeId in SQL_SPECS;
}

const FORBIDDEN =
  /\b(insert|update|delete|drop|alter|create|replace|truncate|attach|detach|pragma|vacuum|reindex|grant|revoke)\b/i;

/** One read-only SELECT/WITH statement only; anything else fails safely. */
export function validateReadOnlySql(sql: string): string | null {
  const trimmed = sql.trim().replace(/;+\s*$/, "");
  if (!trimmed) return "Write a SELECT query before submitting.";
  if (trimmed.includes(";"))
    return "Submit one query only, without extra statements.";
  if (!/^(select|with)\b/i.test(trimmed))
    return "Submit a SELECT query that returns the result.";
  if (FORBIDDEN.test(trimmed))
    return "Only a read-only SELECT query is checked here.";
  return null;
}

const WORKER_CODE = `
const { parentPort, workerData } = require("node:worker_threads");
try {
  const { DatabaseSync } = require("node:sqlite");
  const db = new DatabaseSync(":memory:");
  db.exec("CREATE TABLE sales (id INTEGER, region TEXT, product TEXT, amount REAL, quarter TEXT)");
  const insert = db.prepare("INSERT INTO sales VALUES (?, ?, ?, ?, ?)");
  for (const row of workerData.dataset) insert.run(...row);
  const statement = db.prepare(workerData.sql);
  const columns = statement.columns().map((c) => c.name);
  const rows = statement.all().slice(0, 101).map((r) => columns.map((c) => r[c]));
  parentPort.postMessage({ ok: true, columns, rows });
  db.close();
} catch (error) {
  parentPort.postMessage({ ok: false, error: String(error && error.message || error) });
}
`;

function runSql(
  sql: string,
  dataset: Row[],
): Promise<{ columns: string[]; rows: Row[] }> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(WORKER_CODE, {
      eval: true,
      workerData: { sql, dataset },
    });
    const timer = setTimeout(() => {
      void worker.terminate();
      reject(new Error("Query took too long and was stopped."));
    }, 3000);
    worker.once("message", (message: { ok: boolean; columns?: string[]; rows?: Row[]; error?: string }) => {
      clearTimeout(timer);
      void worker.terminate();
      if (message.ok) resolve({ columns: message.columns ?? [], rows: message.rows ?? [] });
      else reject(new Error(message.error ?? "Query could not run."));
    });
    worker.once("error", (error) => {
      clearTimeout(timer);
      reject(error);
    });
  });
}

function cellsMatch(actual: string | number | null, expected: string | number | null): boolean {
  if (typeof expected === "number") {
    return typeof actual === "number" && Math.abs(actual - expected) < 0.01;
  }
  return String(actual ?? "").trim().toLowerCase() === String(expected).toLowerCase();
}

export async function evaluateSqlChallenge(
  challengeId: string,
  submittedAnswer: string,
): Promise<EvaluationResult | null> {
  const spec = SQL_SPECS[challengeId];
  if (!spec) return null;

  const details: ChallengeFeedbackDetail[] = [];
  const finish = (feedback: string): EvaluationResult => {
    const checksPassed = details.filter((d) => d.passed).length;
    const passed = checksPassed === details.length;
    return {
      status: passed ? "passed" : "failed",
      score: Math.round((checksPassed / details.length) * 10000) / 100,
      checksPassed,
      checksTotal: details.length,
      feedback,
      feedbackDetails: details,
      evaluator: "server_sql",
      evaluatorVersion: 1,
    };
  };

  const invalid = validateReadOnlySql(submittedAnswer);
  if (invalid) {
    details.push({ check_id: "runs", label: "Query runs", passed: false, message: invalid });
    return finish(invalid);
  }

  let result: { columns: string[]; rows: Row[] };
  try {
    result = await runSql(submittedAnswer.trim().replace(/;+\s*$/, ""), spec.dataset);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Query could not run.";
    details.push({ check_id: "runs", label: "Query runs", passed: false, message });
    return finish(`Your query could not run: ${message}`);
  }
  details.push({ check_id: "runs", label: "Query runs", passed: true, message: "Your query ran without errors." });

  // Column aliases are the learner's choice; what matters is returning the
  // right values in the right positions. Names are shown, not graded.
  const columnsOk = result.columns.length === spec.expectedColumns.length;
  details.push({
    check_id: "columns",
    label: "Columns",
    passed: columnsOk,
    message: columnsOk
      ? `Returned ${spec.expectedColumns.length} columns (${spec.expectedColumns.join(", ")}).`
      : `Expected ${spec.expectedColumns.length} columns (${spec.expectedColumns.join(", ")}); got ${result.columns.length}.`,
  });

  const rowsOk =
    result.rows.length === spec.expectedRows.length &&
    result.rows.every((row, i) =>
      row.every((cell, j) => cellsMatch(cell, spec.expectedRows[i][j])),
    );
  details.push({
    check_id: "rows",
    label: "Rows and order",
    passed: rowsOk,
    message: rowsOk
      ? "Every row matches the expected result, in order."
      : `Expected ${spec.expectedRows.length} rows in the required order; your query returned ${result.rows.length}. ${spec.failHint}`,
  });

  const passed = details.every((d) => d.passed);
  return finish(passed ? spec.passFeedback : `Not yet. ${spec.failHint}`);
}
