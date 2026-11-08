const test = require('node:test');
const assert = require('node:assert/strict');
const { convertExcelFormula } = require('./formula-converter.js');

test('converts SUM formulas into SQL', () => {
  const result = convertExcelFormula('=SUM(A2:A10)', 'sql');
  assert.equal(result.output, 'SUM(a)');
  assert.ok(Array.isArray(result.notes));
});

test('converts IF formulas into pandas', () => {
  const result = convertExcelFormula('=IF(B2>100,"High","Low")', 'pandas');
  assert.equal(result.output, 'np.where(df["b"] > 100, "High", "Low")');
});

test('converts arithmetic formulas into DAX', () => {
  const result = convertExcelFormula('=A2+B2', 'dax');
  assert.equal(result.output, 'Table[a] + Table[b]');
});
