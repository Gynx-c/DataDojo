import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import {
  evaluateSqlChallenge,
  validateReadOnlySql,
} from "@/lib/server/challenge-evaluator";

describe("SQL challenge evaluator", () => {
  it("passes a correct cleanup query that dedupes and excludes invalid rows", async () => {
    const result = await evaluateSqlChallenge(
      "sales-cleanup",
      `SELECT region, SUM(amount) AS total_sales FROM (
         SELECT DISTINCT id, region, amount FROM sales
         WHERE amount IS NOT NULL AND amount >= 0
       ) GROUP BY region ORDER BY total_sales DESC`,
    );
    expect(result?.status).toBe("passed");
    expect(result?.score).toBe(100);
  });

  it("passes a correct answer written a different way with different aliases", async () => {
    const result = await evaluateSqlChallenge(
      "sales-cleanup",
      `WITH clean AS (
         SELECT id, region, amount,
                ROW_NUMBER() OVER (PARTITION BY id ORDER BY amount DESC) AS rn
         FROM sales WHERE amount > 0
       )
       SELECT region AS area, ROUND(SUM(amount), 2) AS revenue
       FROM clean WHERE rn = 1
       GROUP BY region ORDER BY revenue DESC`,
    );
    expect(result?.status).toBe("passed");
  });

  it("fails a cleanup query that double-counts duplicates", async () => {
    const result = await evaluateSqlChallenge(
      "sales-cleanup",
      "SELECT region, SUM(amount) AS total_sales FROM sales WHERE amount >= 0 GROUP BY region ORDER BY total_sales DESC",
    );
    expect(result?.status).toBe("failed");
  });

  it("passes a correct segmentation query", async () => {
    const result = await evaluateSqlChallenge(
      "sql-customer-segmentation",
      "SELECT region, product, COUNT(*) AS orders, SUM(amount) AS revenue FROM sales GROUP BY region, product ORDER BY revenue DESC",
    );
    expect(result?.status).toBe("passed");
  });

  it("rejects write statements and multiple statements", () => {
    expect(validateReadOnlySql("DELETE FROM sales")).not.toBeNull();
    expect(validateReadOnlySql("SELECT 1; SELECT 2")).not.toBeNull();
    expect(validateReadOnlySql("SELECT region FROM sales;")).toBeNull();
  });

  it("returns null for challenges without a checker yet", async () => {
    expect(await evaluateSqlChallenge("spreadsheet-reconciliation", "x")).toBeNull();
  });
});
