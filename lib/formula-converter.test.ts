import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";

const require = createRequire(import.meta.url);
const { convertExcelFormula } = require("./formula-converter.js") as {
  convertExcelFormula: (formula: string, target: string) => { output: string; notes: string[] };
};

describe("convertExcelFormula", () => {
  it("converts SUM formulas into SQL", () => {
    const result = convertExcelFormula("=SUM(A2:A10)", "sql");
    expect(result.output).toBe("SUM(a)");
    expect(result.notes).toEqual(expect.any(Array));
  });

  it("converts IF formulas into pandas", () => {
    const result = convertExcelFormula('=IF(B2>100,"High","Low")', "pandas");
    expect(result.output).toBe('np.where(df["b"] > 100, "High", "Low")');
  });

  it("converts arithmetic formulas into DAX", () => {
    const result = convertExcelFormula("=A2+B2", "dax");
    expect(result.output).toBe("Table[a] + Table[b]");
  });
});
