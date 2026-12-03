
function normalizeCellReference(rawValue) {
  const value = String(rawValue || '').replace(/\$/g, '').trim();
  if (!value) return value;
  const normalized = value.replace(/\d+/g, '').toLowerCase();
  return normalized;
}

function normalizeRange(rawRange) {
  const value = String(rawRange || '').replace(/\$/g, '').replace(/\s+/g, '');
  if (!value) return value;
  if (value.includes(':')) {
    const [start, end] = value.split(':');
    const startCol = normalizeCellReference(start);
    const endCol = normalizeCellReference(end);
    return startCol === endCol ? startCol : `${startCol}:${endCol}`;
  }
  return normalizeCellReference(value);
}

function convertConditionToSql(rawCondition) {
  return rawCondition
    .replace(/\$?([A-Z]+)\$?(\d+)/gi, (_, col) => normalizeCellReference(col))
    .replace(/\s*>=\s*/g, ' >= ')
    .replace(/\s*<=\s*/g, ' <= ')
    .replace(/\s*>\s*/g, ' > ')
    .replace(/\s*<\s*/g, ' < ')
    .replace(/\s*==\s*/g, ' = ')
    .replace(/\s*=\s*/g, ' = ');
}

function convertConditionToPandas(rawCondition) {
  return rawCondition
    .replace(/\$?([A-Z]+)\$?(\d+)/gi, (_, col) => `df["${normalizeCellReference(col)}"]`)
    .replace(/\s*>=\s*/g, ' >= ')
    .replace(/\s*<=\s*/g, ' <= ')
    .replace(/\s*>\s*/g, ' > ')
    .replace(/\s*<\s*/g, ' < ')
    .replace(/\s*==\s*/g, ' == ')
    .replace(/\s*=\s*/g, ' == ');
}

function convertConditionToDax(rawCondition) {
  return rawCondition
    .replace(/\$?([A-Z]+)\$?(\d+)/gi, (_, col) => `Table[${normalizeCellReference(col)}]`)
    .replace(/\s*>=\s*/g, ' >= ')
    .replace(/\s*<=\s*/g, ' <= ')
    .replace(/\s*>\s*/g, ' > ')
    .replace(/\s*<\s*/g, ' < ')
    .replace(/\s*==\s*/g, ' = ')
    .replace(/\s*=\s*/g, ' = ');
}

function toSqlLiteral(value) {
  const text = String(value || '').replace(/^['"]|['"]$/g, '');
  return `'${text.replace(/'/g, "''")}'`;
}

function convertExcelFormula(formula, target = 'sql') {
  const incoming = String(formula || '').trim();
  if (!incoming) {
    return { output: '', notes: ['Paste an Excel formula to convert.'] };
  }

  const cleaned = incoming.replace(/^=/, '').trim();
  const type = String(target || 'sql').toLowerCase();
  const notes = ['This uses common ways to convert Excel formulas to data tools.'];

  if (!cleaned) {
    return { output: '', notes: ['Paste an Excel formula to convert.'] };
  }

  let output = cleaned;

  if (/^SUM\(/i.test(cleaned)) {
    const match = cleaned.match(/^SUM\((.+)\)$/i);
    if (match) {
      const range = match[1].trim();
      const normalized = normalizeRange(range);
      if (type === 'sql') output = `SUM(${normalized})`;
      if (type === 'dax') output = `SUM(Table[${normalized}])`;
      if (type === 'pandas') output = `df["${normalized}"].sum()`;
      notes.push('In SQL and pandas, SUM() adds values in a column.');
      return { output, notes };
    }
  }

  if (/^AVERAGE\(/i.test(cleaned)) {
    const match = cleaned.match(/^AVERAGE\((.+)\)$/i);
    if (match) {
      const range = match[1].trim();
      const normalized = normalizeRange(range);
      if (type === 'sql') output = `AVG(${normalized})`;
      if (type === 'dax') output = `AVERAGE(Table[${normalized}])`;
      if (type === 'pandas') output = `df["${normalized}"].mean()`;
      notes.push('AVERAGE() becomes an average calculation in the selected tool.');
      return { output, notes };
    }
  }

  if (/^COUNTIF\(/i.test(cleaned)) {
    const match = cleaned.match(/^COUNTIF\(([^,]+),\s*(.+)\)$/i);
    if (match) {
      const column = normalizeRange(match[1].trim());
      const condition = match[2].trim();
      if (type === 'sql') {
        const operator = condition.startsWith('>') ? '>' : condition.startsWith('<') ? '<' : '=';
        const value = condition.replace(/^[><=]+\s*/, '').replace(/['"]/g, '');
        output = `COUNT(CASE WHEN ${column} ${operator} ${value} THEN 1 END)`;
      }
      if (type === 'dax') {
        output = `CALCULATE(COUNT(Table[${column}]), FILTER(Table, Table[${column}] ${condition.replace(/"/g, '')} ))`;
      }
      if (type === 'pandas') {
        const pdCondition = condition.replace(/"/g, '').replace(/>/g, ' > ').replace(/</g, ' < ');
        output = `df["${column}"].map(lambda x: x ${pdCondition}).sum()`;
      }
      notes.push('COUNTIF() counts only the values that match your condition.');
      return { output, notes };
    }
  }

  if (/^IF\(/i.test(cleaned)) {
    const match = cleaned.match(/^IF\((.+),\s*(.+),\s*(.+)\)$/i);
    if (match) {
      const condition = match[1].trim();
      const trueValue = match[2].trim();
      const falseValue = match[3].trim();

      if (type === 'sql') {
        output = `CASE WHEN ${convertConditionToSql(condition)} THEN ${toSqlLiteral(trueValue)} ELSE ${toSqlLiteral(falseValue)} END`;
      }
      if (type === 'dax') {
        output = `IF(${convertConditionToDax(condition)}, ${trueValue}, ${falseValue})`;
      }
      if (type === 'pandas') {
        output = `np.where(${convertConditionToPandas(condition)}, ${trueValue}, ${falseValue})`;
      }
      notes.push('IF() becomes a conditional expression in SQL, DAX, or pandas.');
      return { output, notes };
    }
  }

  if (type === 'sql') {
    output = cleaned
      .replace(/\$?([A-Z]+)\$?(\d+)/gi, (_, col) => normalizeCellReference(col))
      .replace(/\s*\+\s*/g, ' + ')
      .replace(/\s*-\s*/g, ' - ')
      .replace(/\s*\/\s*/g, ' / ')
      .replace(/\s*\*\s*/g, ' * ');
    notes.push('Excel cell references become column names in SQL.');
  }

  if (type === 'dax') {
    output = cleaned
      .replace(/\$?([A-Z]+)\$?(\d+)/gi, (_, col) => `Table[${normalizeCellReference(col)}]`)
      .replace(/\s*\+\s*/g, ' + ')
      .replace(/\s*-\s*/g, ' - ')
      .replace(/\s*\/\s*/g, ' / ')
      .replace(/\s*\*\s*/g, ' * ');
    notes.push('DAX refers to a table column with a name like Table[Column].');
  }

  if (type === 'pandas') {
    output = cleaned
      .replace(/\$?([A-Z]+)\$?(\d+)/gi, (_, col) => `df["${normalizeCellReference(col)}"]`)
      .replace(/\s*\+\s*/g, ' + ')
      .replace(/\s*-\s*/g, ' - ')
      .replace(/\s*\/\s*/g, ' / ')
      .replace(/\s*\*\s*/g, ' * ');
    notes.push('Pandas formulas usually read a column from a DataFrame, which is a table of data.');
  }

  return { output, notes };
}

module.exports = { convertExcelFormula };
