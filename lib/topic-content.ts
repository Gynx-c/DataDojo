import type { Level, QuizQuestion, Track } from "@/lib/content";
import { trackDetails } from "@/lib/content";

export type TopicProject = {
  id: string;
  topicId: string;
  track: Track;
  level: Level;
  title: string;
  task: string;
  language: "sql" | "python";
  starterCode: string;
};

export type LearningTopic = {
  id: string;
  track: Track;
  title: string;
  summary: string;
  level: Level;
  keywords: string[];
  questions: QuizQuestion[];
  project: TopicProject;
};

function makeQuestion(
  topicId: string,
  index: number,
  prompt: string,
  answer: string,
  distractors: [string, string, string],
  explanation: string,
): QuizQuestion {
  const options = [...distractors];
  options.splice((index + topicId.length) % 4, 0, answer);
  return {
    id: `topic-${topicId}-${index + 1}`,
    prompt,
    type: "multiple-choice",
    options,
    answer,
    explanation,
  };
}

function starterCodeFor(track: Track, topicId: string) {
  if (track === "sql") {
    const sqlStarters: Record<string, string> = {
      "sql-select": "SELECT product, region, amount\nFROM sales;",
      "sql-filtering": "SELECT *\nFROM sales\nWHERE amount BETWEEN 500 AND 1500;",
      "sql-ordering": "SELECT product, amount\nFROM sales\nORDER BY amount DESC\nLIMIT 3;",
      "sql-aggregation": "SELECT region, ROUND(SUM(amount), 2) AS revenue\nFROM sales\nGROUP BY region\nHAVING SUM(amount) > 500\nORDER BY revenue DESC;",
      "sql-joins": "SELECT s.region, ROUND(SUM(s.amount), 2) AS revenue, t.target_amount\nFROM sales AS s\nLEFT JOIN regional_targets AS t ON s.region = t.region\nGROUP BY s.region, t.target_amount;",
      "sql-subqueries": "SELECT product, amount\nFROM sales\nWHERE amount > (SELECT AVG(amount) FROM sales);",
      "sql-schema": "CREATE TABLE project_notes (\n  id INTEGER PRIMARY KEY,\n  note TEXT NOT NULL\n);\n\nINSERT INTO project_notes (note) VALUES ('Review the sales data');\nSELECT * FROM project_notes;",
    };
    return sqlStarters[topicId] ?? "SELECT *\nFROM sales\nLIMIT 10;";
  }

  if (track === "statistics") {
    return "control = [12, 14, 11, 15, 13, 12]\nvariant = [13, 16, 12, 15, 14, 18]\n\n# TODO: Compare the two groups using the selected statistics topic.\nprint(f\"Control observations: {len(control)}\")\nprint(f\"Variant observations: {len(variant)}\")";
  }

  if (track === "data-cleaning") {
    return "records = [\n    {\"sku\": \"A-104\", \"category\": \" Audio \", \"quantity\": 18},\n    {\"sku\": \"a-104\", \"category\": \"audio\", \"quantity\": 18},\n    {\"sku\": \"B-228\", \"category\": \"Office\", \"quantity\": None},\n    {\"sku\": \"C-019\", \"category\": \"Computer\", \"quantity\": 6},\n]\n\n# TODO: Apply the selected cleaning checks, then inspect the result.\nprint(records)";
  }

  if (track === "excel") {
    return "orders = [\n    {\"region\": \"North\", \"product\": \"Laptop\", \"amount\": 1200},\n    {\"region\": \"South\", \"product\": \"Monitor\", \"amount\": 450},\n    {\"region\": \"West\", \"product\": \"Laptop\", \"amount\": 1640},\n    {\"region\": \"North\", \"product\": \"Keyboard\", \"amount\": 120},\n]\n\n# TODO: Model the selected spreadsheet formula or analysis task.\nprint(f\"Rows to analyze: {len(orders)}\")";
  }

  if (track === "powerbi") {
    return "sales = [\n    {\"region\": \"North\", \"month\": \"2026-01\", \"amount\": 1200},\n    {\"region\": \"South\", \"month\": \"2026-01\", \"amount\": 450},\n    {\"region\": \"West\", \"month\": \"2026-02\", \"amount\": 1640},\n    {\"region\": \"North\", \"month\": \"2026-02\", \"amount\": 980},\n]\n\n# TODO: Model the selected Power BI or DAX calculation.\nprint(f\"Sales rows: {len(sales)}\")";
  }

  if (topicId === "python-functions") {
    return "sales = [1200, 450, 1640, 980]\n\n# TODO: Write a reusable function for the selected task.\nprint(f\"Sales rows: {len(sales)}\")";
  }

  if (topicId === "python-collections") {
    return "sales = [\n    {\"region\": \"North\", \"amount\": 1200},\n    {\"region\": \"South\", \"amount\": 450},\n    {\"region\": \"North\", \"amount\": 980},\n]\n\n# TODO: Use a list, set, tuple, or dictionary for the task.\nprint(sales)";
  }

  if (topicId === "python-files") {
    return "import json\n\nraw = '[{\"region\": \"North\", \"amount\": 1200}, {\"region\": \"South\", \"amount\": 450}]'\nrecords = json.loads(raw)\n\n# TODO: Safely process these records and handle invalid input.\nprint(records)";
  }

  if (topicId === "python-data-analysis") {
    return "sales = [\n    {\"region\": \"North\", \"amount\": 1200},\n    {\"region\": \"South\", \"amount\": 450},\n    {\"region\": \"West\", \"amount\": 1640},\n]\n\n# TODO: Filter or summarize the rows for your analysis.\nprint(f\"Total sales: {sum(row['amount'] for row in sales)}\")";
  }

  return "values = [12, 18, 7, 24, 15]\n\n# TODO: Complete the selected Python practice task.\nprint(f\"Number of values: {len(values)}\")";
}

function topic(
  track: Track,
  id: string,
  title: string,
  summary: string,
  level: Level,
  keywords: string[],
  questionData: Array<[string, string, [string, string, string], string]>,
  projectTask: string,
): LearningTopic {
  const questions = questionData.map(([prompt, answer, distractors, explanation], index) =>
    makeQuestion(id, index, prompt, answer, distractors, explanation),
  );
  const projectId = `project-${id}`;
  return {
    id,
    track,
    title,
    summary,
    level,
    keywords,
    questions,
    project: {
      id: projectId,
      topicId: id,
      track,
      level,
      title: `${title} mini project`,
      task: projectTask,
      language: track === "sql" ? "sql" : "python",
      starterCode: starterCodeFor(track, id),
    },
  };
}

export const learningTopics: LearningTopic[] = [
  topic("sql", "sql-select", "Select and distinct", "Choose columns, return rows, and remove repeated results.", "beginner", ["SQL intro", "syntax", "SELECT", "SELECT DISTINCT", "TOP", "LIMIT", "columns", "rows"], [
    ["Which SQL clause chooses the columns returned by a query?", "SELECT", ["WHERE", "ORDER BY", "GROUP BY"], "SELECT lists the columns or expressions to return."],
    ["What does SELECT DISTINCT do?", "Returns unique rows for the selected columns", ["Sorts rows alphabetically", "Keeps only rows with no NULL values", "Changes the table structure"], "DISTINCT removes duplicate result rows based on the selected expressions."],
    ["Why name the columns you need instead of using SELECT * in a report?", "It makes the result more focused and avoids returning unnecessary columns", ["It automatically groups the rows", "It updates the table faster", "It converts text columns to numbers"], "Selecting only needed columns makes a result clearer and can reduce unnecessary data transfer."],
  ], "Return a compact sales report with product, region, and amount. Add a second query that lists each region once."),
  topic("sql", "sql-filtering", "Filter rows", "Narrow results with WHERE, logical conditions, ranges, patterns, and NULL checks.", "beginner", ["WHERE", "AND", "OR", "NOT", "LIKE", "wildcards", "IN", "BETWEEN", "NULL", "IS NULL"], [
    ["Which clause filters individual rows before a query groups them?", "WHERE", ["HAVING", "ORDER BY", "SELECT"], "WHERE applies a condition to rows before grouping and aggregation."],
    ["How should a query test whether a column has no value?", "IS NULL", ["= NULL", "IS EMPTY", "NULL = TRUE"], "SQL uses IS NULL (or IS NOT NULL); NULL is not tested with ordinary equality."],
    ["In a LIKE pattern, what does the percent sign (%) match?", "Zero or more characters", ["Exactly one character", "Only a numeric digit", "A literal space only"], "In common SQL LIKE patterns, % matches any sequence of zero or more characters."],
  ], "Find sales between two amounts and explain how changing the range affects the rows returned."),
  topic("sql", "sql-ordering", "Sort, limit, and alias", "Present query results in a deliberate order and give calculated columns readable names.", "beginner", ["ORDER BY", "ASC", "DESC", "LIMIT", "TOP", "AS", "aliases", "SQL syntax"], [
    ["Which keyword sorts a result from highest value to lowest?", "DESC", ["ASC", "FIRST", "REVERSE"], "DESC requests descending order in an ORDER BY clause."],
    ["In SQLite, which clause limits the number of returned rows?", "LIMIT", ["TOP", "CAP", "FETCH FIRST only"], "SQLite supports LIMIT to cap the result row count."],
    ["What does AS revenue do in SELECT SUM(amount) AS revenue?", "Names the result column revenue", ["Filters values below revenue", "Creates a permanent table", "Sorts the sum alphabetically"], "AS assigns a readable alias to an output column."],
  ], "Build a top-three products report ordered by total sales, with clear aliases for each result column."),
  topic("sql", "sql-aggregation", "Aggregate and group data", "Summarize records with COUNT, SUM, AVG, MIN, MAX, GROUP BY, and HAVING.", "intermediate", ["aggregate functions", "COUNT", "SUM", "AVG", "MIN", "MAX", "GROUP BY", "HAVING"], [
    ["Which clause creates one summary row for each region?", "GROUP BY region", ["ORDER BY region", "WHERE region", "DISTINCT region"], "GROUP BY partitions rows into groups so aggregate functions can summarize each group."],
    ["Which clause filters grouped results using an aggregate condition?", "HAVING", ["WHERE", "LIMIT", "ON"], "HAVING is applied to groups and can test aggregate results such as SUM(amount)."],
    ["What does COUNT(*) count?", "Rows in the group, including rows with NULL in a column", ["Only distinct text values", "Only columns that contain numbers", "The sum of every numeric value"], "COUNT(*) counts rows, while COUNT(column) counts non-NULL values in that column."],
  ], "Summarize revenue by region, keep only regions above a chosen total, and order the report by revenue."),
  topic("sql", "sql-joins", "Join related tables", "Combine matching records using INNER, LEFT, RIGHT, FULL, and self joins.", "intermediate", ["JOIN", "INNER JOIN", "LEFT JOIN", "RIGHT JOIN", "FULL JOIN", "SELF JOIN", "keys"], [
    ["Which join keeps every row from the left table and matching rows from the right?", "LEFT JOIN", ["INNER JOIN", "CROSS JOIN", "UNION"], "A LEFT JOIN preserves all left-side rows and fills unmatched right-side columns with NULL."],
    ["What is the usual purpose of joining on a key?", "Match related records between tables", ["Sort both tables", "Remove every duplicate in both tables", "Convert columns into measures"], "A join condition relates rows, commonly through primary and foreign keys."],
    ["Why can a join unexpectedly increase the number of rows?", "A key matches multiple rows on the other side", ["SQL automatically duplicates every table", "ORDER BY copies matching values", "NULL values always match one another"], "A one-to-many match returns one output row for each matching pair."],
  ], "Compare sales totals with regional targets by joining the sales table to regional_targets on region."),
  topic("sql", "sql-subqueries", "Unions and subqueries", "Combine result sets and use nested queries or EXISTS to answer multi-step questions.", "pro", ["UNION", "UNION ALL", "subquery", "EXISTS", "ANY", "ALL", "nested SELECT"], [
    ["What does UNION do by default?", "Combines compatible result sets and removes duplicate rows", ["Joins columns using a key", "Keeps only rows from the first query", "Creates a view"], "UNION combines compatible SELECT results and removes duplicates; UNION ALL retains them."],
    ["What does EXISTS test?", "Whether a subquery returns at least one row", ["Whether every column is numeric", "Whether a table has an index", "Whether two result sets are identical"], "EXISTS is true when its subquery finds at least one matching row."],
    ["When is a scalar subquery useful in a filter?", "When comparing a row to a single value calculated by another query", ["When a query needs to rename its table", "When sorting text in reverse", "When creating a primary key"], "A scalar subquery can return one value, such as an overall average, for comparison."],
  ], "Find sales above the overall average, then use a subquery result to explain which records qualify."),
  topic("sql", "sql-schema", "Tables, constraints, and changes", "Create and alter tables, define keys, and change records safely.", "pro", ["CREATE TABLE", "ALTER TABLE", "DROP TABLE", "INSERT", "UPDATE", "DELETE", "constraints", "primary key", "foreign key", "views", "indexes", "SQL injection"], [
    ["What is the role of a primary key?", "Uniquely identify each row in a table", ["Sort rows automatically", "Allow duplicate IDs", "Store a query result temporarily"], "A primary key uniquely identifies each row and cannot contain duplicate key values."],
    ["Why should an UPDATE statement usually include a WHERE condition?", "Without it, every row may be changed", ["WHERE is required to create a table", "It makes all values unique", "It converts the update into a SELECT"], "An UPDATE without a row filter applies its assignment to every row."],
    ["What is the safest way for an application to insert user-provided values?", "Use parameterized queries", ["Concatenate raw input into SQL text", "Disable all constraints", "Store input in a table name"], "Parameters separate data from SQL syntax and help prevent injection vulnerabilities."],
  ], "Create a small notes table with a primary key and a required text field, then insert and query one note."),

  topic("python", "python-fundamentals", "Syntax, variables, and types", "Use Python statements, output, variables, basic types, and explicit conversions.", "beginner", ["intro", "syntax", "statements", "print", "comments", "variables", "data types", "numbers", "casting", "booleans"], [
    ["Which function displays a value in a simple Python script?", "print()", ["echo()", "show()", "write()"], "print() writes a representation of values to standard output."],
    ["What type does type(True) report?", "bool", ["str", "int", "list"], "True and False are Boolean values in Python."],
    ["What does int(\"42\") do?", "Converts the numeric text to the integer 42", ["Converts 42 to the string \"42\"", "Rounds a float to 42 decimal places", "Creates a list containing 42"], "int() parses a string containing a valid integer representation."],
  ], "Load a few sales amounts, convert any numeric text, and report a clear total and average."),
  topic("python", "python-strings", "Strings and operators", "Format text, use slices, and apply arithmetic, comparison, and logical operators.", "beginner", ["strings", "slicing", "methods", "f-strings", "operators", "arithmetic", "comparison", "logical", "membership"], [
    ["What does \"Data\"[1:3] return?", "\"at\"", ["\"Dat\"", "\"ta\"", "\"a\""], "A slice includes the start index and stops before the end index."],
    ["Which operator checks whether two values are equal?", "==", ["=", "is not", ":="], "== compares values; = is used for assignment."],
    ["Which string method removes surrounding whitespace?", "strip()", ["split()", "join()", "replaceAll()"], "strip() returns a string with leading and trailing whitespace removed."],
  ], "Normalize whitespace in a list of category labels, then produce a formatted summary."),
  topic("python", "python-collections", "Lists, tuples, sets, and dictionaries", "Choose and manipulate built-in collections for ordered, unique, and keyed data.", "beginner", ["lists", "tuples", "sets", "dictionaries", "dict", "list comprehension", "unpacking", "methods"], [
    ["Which collection is designed to keep unique values?", "set", ["list", "tuple", "string"], "A set stores distinct hashable items and is useful for membership and deduplication."],
    ["How do you access the value stored under the key \"region\" in row?", "row[\"region\"]", ["row.region()", "row->region", "row( region )"], "Dictionary keys are used with square brackets or methods such as get()."],
    ["What is a key property of a tuple?", "It is an ordered, immutable collection", ["It automatically sorts values", "It allows only strings", "It removes duplicate values"], "Tuples preserve order and cannot be changed after creation."],
  ], "Group sample sales into a dictionary by region and list the unique products."),
  topic("python", "python-control-flow", "Conditions and loops", "Branch with if/elif/else and repeat work with for, while, range, break, and continue.", "intermediate", ["if", "elif", "else", "match", "for", "while", "range", "break", "continue"], [
    ["What values does range(3) produce?", "0, 1, and 2", ["1, 2, and 3", "0, 1, 2, and 3", "Only 3"], "range(stop) starts at zero and stops before the stop value."],
    ["Which statement skips to the next loop iteration?", "continue", ["break", "return", "pass"], "continue skips the remaining statements in the current iteration."],
    ["Which branch runs only when earlier if/elif conditions are false?", "else", ["finally", "except", "while"], "The else branch is the fallback when no preceding condition matched."],
  ], "Filter orders above a threshold, count them by region, and report the results without hard-coded output."),
  topic("python", "python-functions", "Functions, scope, and modules", "Define reusable functions, return results, understand scope, and import code.", "intermediate", ["functions", "def", "return", "arguments", "lambda", "scope", "modules", "import"], [
    ["Which keyword starts a named function definition?", "def", ["func", "function", "lambda"], "Python uses def to define a named function."],
    ["What does a function return when it reaches the end without a return statement?", "None", ["0", "False", "An empty list"], "A function without an explicit return statement returns None."],
    ["What does import math make available?", "Names from the math module, such as math.sqrt", ["Every package installed on the computer", "A new variable named math.sqrt only", "The current file as a string"], "import binds the module so its members can be accessed by qualified names."],
  ], "Write a reusable function that calculates a sales metric and handles an empty input list."),
  topic("python", "python-files", "Files, exceptions, and JSON", "Read structured files safely, handle expected errors, and use standard-library modules.", "intermediate", ["files", "open", "with", "try", "except", "JSON", "modules", "pip", "exceptions"], [
    ["Why use with open(...) when working with a file?", "It closes the file automatically when the block exits", ["It converts the file to JSON", "It ignores every read error", "It makes the file writable by default"], "A context manager closes the file even if an exception occurs inside the block."],
    ["Which block handles an exception raised by code in try?", "except", ["catch", "rescue", "finally"], "Python uses except to handle matching exceptions."],
    ["Which standard-library function parses JSON text into Python values?", "json.loads()", ["json.parse()", "json.decode_text()", "dict.fromjson()"], "json.loads() parses a JSON string; json.load() reads JSON from a file object."],
  ], "Parse a small JSON sales extract, handle malformed input, and print a tidy summary."),
  topic("python", "python-data-analysis", "Tabular data and analysis", "Apply Python data skills to rows, missing values, filtering, and grouped summaries.", "pro", ["NumPy", "Pandas", "DataFrame", "Series", "read_csv", "isna", "groupby", "data analysis"], [
    ["In pandas, what does DataFrame.isna() return?", "A Boolean mask marking missing values", ["A sorted copy of the rows", "A list of column names", "A numeric average for each column"], "isna() marks missing values so they can be counted, filtered, or handled."],
    ["What is the purpose of groupby(\"region\").sum()?", "Aggregate values separately for each region", ["Sort regions alphabetically only", "Remove every region column", "Convert each row to a string"], "groupby divides rows into groups, and sum aggregates each group's numeric values."],
    ["Why use a DataFrame for tabular data?", "It provides labeled rows and columns with data-analysis operations", ["It guarantees every value is numeric", "It stores only one column", "It automatically fixes all missing values"], "A DataFrame is a labeled two-dimensional structure suited to tabular analysis."],
  ], "Filter a set of sales rows, calculate totals by region, and note how missing amounts should be handled."),

  topic("excel", "excel-formulas", "Formulas and cell references", "Write formulas, use arithmetic, and understand relative and absolute references.", "beginner", ["Excel formulas", "ranges", "relative reference", "absolute reference", "arithmetic operators", "fill", "parentheses"], [
    ["What character begins a standard Excel formula?", "=", ["#", "@", ":"], "Excel formulas begin with an equals sign."],
    ["What does $B$2 indicate in a formula?", "An absolute reference to column B and row 2", ["A relative reference that always shifts", "A named range called B2", "A percentage in cell B2"], "The dollar signs lock both the column and row when a formula is copied."],
    ["When copying A1 down one row, how does the relative reference normally change?", "A2", ["$A$1", "B1", "A0"], "Relative references adjust according to the direction and distance of the copy."],
  ], "Model a small budget sheet: calculate line totals and copy a formula while preserving a fixed tax-rate cell."),
  topic("excel", "excel-functions", "Functions and conditional logic", "Use common summary functions, criteria functions, and IF-style logic.", "beginner", ["SUM", "AVERAGE", "COUNT", "COUNTA", "COUNTIF", "SUMIF", "AVERAGEIF", "IF", "IFS", "AND", "OR"], [
    ["Which function adds values in a range?", "SUM", ["COUNT", "AVERAGE", "MATCH"], "SUM returns the total of the supplied numbers or ranges."],
    ["What does COUNTIF(range, criteria) return?", "The number of cells matching the criterion", ["The sum of all cells in the range", "The first matching cell value", "The number of blank rows only"], "COUNTIF counts cells in a range that satisfy one condition."],
    ["What does IF(test, value_if_true, value_if_false) do?", "Returns one value when the test is true and another when it is false", ["Sorts values by the test", "Looks up a column heading", "Counts all nonblank cells"], "IF evaluates a logical test and chooses between its two result arguments."],
  ], "Calculate totals and counts for a sample expense sheet, then flag rows that exceed a chosen budget."),
  topic("excel", "excel-lookups", "Lookups, text, and dates", "Retrieve matching values and transform labels or dates with common worksheet functions.", "intermediate", ["XLOOKUP", "INDEX", "MATCH", "HLOOKUP", "LEFT", "LEN", "CONCAT", "DATEDIF", "FILTER"], [
    ["What is XLOOKUP commonly used for?", "Find a matching value and return a related value from another range", ["Format cells by color", "Remove duplicate rows", "Create a PivotTable"], "XLOOKUP searches a lookup range and returns a corresponding result."],
    ["What does LEFT(text, 3) return?", "The first three characters of the text", ["The final three characters", "The text length", "The text converted to lowercase"], "LEFT returns a requested number of characters starting from the left."],
    ["Why combine INDEX and MATCH?", "To locate a position with MATCH and return a value at that position with INDEX", ["To create a chart and sort it", "To change a relative reference into an absolute one", "To count blank cells"], "MATCH finds a position; INDEX returns a value from a range at that position."],
  ], "Match order IDs to product names, standardize a text label, and calculate the age of a date range."),
  topic("excel", "excel-tables", "Tables, sorting, and filtering", "Use structured tables, sort and filter records, and identify duplicate rows.", "beginner", ["tables", "sort", "filter", "remove duplicates", "structured references", "ranges"], [
    ["What does filtering a table do?", "Shows rows that meet chosen conditions while hiding other rows", ["Deletes every row that does not match", "Changes the underlying values", "Combines matching rows into one"], "Filtering changes which records are displayed, not the stored values."],
    ["What is a benefit of converting a range into an Excel Table?", "The table can expand and carry structured formatting and references", ["Every formula becomes a chart", "The table prevents all duplicate values", "The cells become read-only"], "Tables support structured references and extend formatting/formulas as records are added."],
    ["What should you verify before using Remove Duplicates?", "Which columns define a duplicate record", ["That every row has the same value", "That the sheet has no formulas", "That the data is already sorted"], "Choosing the duplicate key columns determines which records Excel removes."],
  ], "Sort a sales table, filter it to one region, and decide which columns should define duplicate orders."),
  topic("excel", "excel-formatting", "Formatting and charts", "Use conditional formatting and charts to highlight patterns without changing source values.", "intermediate", ["conditional formatting", "highlight cell rules", "data bars", "color scales", "icon sets", "charts", "bar chart", "line chart", "pie chart"], [
    ["What does conditional formatting change?", "How cells are displayed when rules match", ["The stored value in each cell", "The order of the rows", "The formula calculation mode"], "Conditional formatting changes appearance based on rules; it does not rewrite cell values."],
    ["Which chart is usually suitable for comparing values across categories?", "Bar or column chart", ["Pie chart with one slice", "Radar chart for every dataset", "A map chart with no locations"], "Bar and column charts make category comparisons easy to read."],
    ["Which chart is often useful for showing a measure over time?", "Line chart", ["Pie chart", "Doughnut chart", "Treemap"], "A line chart emphasizes changes and trends across ordered time periods."],
  ], "Choose a useful chart for monthly sales, add a highlight rule for low values, and explain what the reader should notice."),
  topic("excel", "excel-pivots", "PivotTables and summaries", "Summarize records by dimensions, measures, filters, and grouped values.", "intermediate", ["PivotTable", "PivotChart", "rows", "values", "filters", "group", "calculated field"], [
    ["Where would you place Region to create one summary row per region in a PivotTable?", "Rows", ["Values", "Chart title", "Formula bar"], "The Rows area groups the PivotTable by the selected category."],
    ["What does the Values area usually contain?", "Measures such as a sum or count", ["Only page titles", "Cell formatting rules", "The source file name"], "Values holds the aggregate calculations displayed for each group."],
    ["What should you check if a PivotTable counts a numeric field instead of summing it?", "Whether the field contains text or blanks and the value summarization setting", ["Whether the chart has a legend", "Whether the workbook is in dark mode", "Whether the rows are colored"], "Excel may choose Count for mixed or nonnumeric data; inspect the source and value-field settings."],
  ], "Create a region-by-product summary of sales, choose sum and count measures, and identify the strongest group."),

  topic("powerbi", "powerbi-power-query", "Import and transform data", "Shape data with Power Query steps before loading it into a report model.", "beginner", ["Power Query", "Get Data", "Applied Steps", "data types", "merge", "append", "transform data", "ETL"], [
    ["What is Power Query primarily used for?", "Connecting to, shaping, and transforming data before analysis", ["Writing page-level visual interactions only", "Managing user passwords", "Replacing every DAX measure"], "Power Query prepares data through repeatable transformation steps."],
    ["What is the effect of changing a column's type in Power Query?", "The model interprets the column using the selected data type", ["The source file is always permanently rewritten", "The column is automatically hidden", "The report's filters are removed"], "Setting the type helps downstream calculations and visuals interpret the values correctly."],
    ["What does appending queries usually do?", "Stacks rows from compatible tables", ["Joins columns using a key", "Deletes matching records", "Creates a relationship without loading data"], "Append combines tables vertically by adding rows."],
  ], "Prepare the sample sales rows: set appropriate types, standardize a region field, and describe each repeatable transform step."),
  topic("powerbi", "powerbi-modeling", "Relationships and data models", "Build clear relationships between fact tables and descriptive dimensions.", "intermediate", ["data model", "relationships", "one-to-many", "star schema", "fact table", "dimension table", "cardinality"], [
    ["In a typical star schema, what does a fact table contain?", "Events or transactions with measurable values and dimension keys", ["Only report titles", "A list of unique category names only", "DAX formatting rules"], "Fact tables store events or measurements that dimensions describe."],
    ["What does a one-to-many relationship indicate?", "One key value on one side can relate to many rows on the other side", ["Both tables must have identical row counts", "Every value must be unique in both tables", "The relationship is always inactive"], "A dimension key commonly matches multiple fact rows."],
    ["Why avoid ambiguous model relationships?", "They can make filter propagation and results unclear", ["They make the report colors inconsistent", "They prevent all measures from being created", "They remove the source data"], "A clear relationship path helps measures respond to filters predictably."],
  ], "Sketch a small sales model with a sales fact table and region/product dimensions, then identify the one-to-many keys."),
  topic("powerbi", "powerbi-dax-measures", "DAX measures and columns", "Choose between a calculated column and a measure for a model calculation.", "intermediate", ["DAX", "measure", "calculated column", "SUM", "COUNTROWS", "row context", "aggregation"], [
    ["When is a DAX measure generally evaluated?", "When a visual queries it under the current filter context", ["Only once when the file is opened", "Once for every source file before import", "Only when a calculated column is refreshed"], "Measures are evaluated as report visuals request their result in the current context."],
    ["When is a calculated column generally computed?", "For each row during data refresh", ["Only when a user hovers a chart", "Once per report page view", "Only after exporting a PDF"], "Calculated columns are row-level values materialized when the model refreshes."],
    ["Which is usually the better choice for total sales that should respond to slicers?", "A measure", ["A fixed text label", "A calculated column containing the grand total", "A relationship name"], "A measure recalculates in response to the visual's filters and grouping."],
  ], "Define the measure logic for total revenue and average order value, then explain which values should respond to report filters."),
  topic("powerbi", "powerbi-filter-context", "Filter context and CALCULATE", "Understand how filters flow into measures and how CALCULATE changes that context.", "pro", ["filter context", "row context", "CALCULATE", "FILTER", "context transition", "DAX"], [
    ["What does CALCULATE do in DAX?", "Evaluates an expression under a modified filter context", ["Creates a new table relationship", "Formats a visual's title", "Imports data from a CSV"], "CALCULATE evaluates an expression after applying or modifying filters."],
    ["What commonly changes a measure's filter context?", "A slicer or the row/column grouping in a visual", ["The order of measures in the Fields pane", "The file extension", "The report background color"], "Visual groupings and slicers contribute filters to a measure's evaluation."],
    ["Why can the same measure show different values in two visual rows?", "Each row can apply a different filter context", ["DAX randomly changes results", "Measures are always cached as constants", "The rows must use different fonts"], "Each visual cell can evaluate the measure under a distinct set of filters."],
  ], "Write out how a region filter and a year filter should affect a revenue measure, then test the logic with a small grouped dataset."),
  topic("powerbi", "powerbi-time-kpis", "Time intelligence and KPIs", "Compare results across dates and communicate progress toward targets.", "pro", ["time intelligence", "date table", "YTD", "TOTALYTD", "MoM", "YoY", "KPI", "target"], [
    ["Why use a continuous date table for time-intelligence calculations?", "It provides a reliable set of dates and calendar attributes for filtering", ["It automatically fixes every sales value", "It removes the need for relationships", "It stores the report theme"], "A well-formed date table supports consistent calendar filters and time calculations."],
    ["What does year-to-date describe?", "An accumulated value from the start of the year through the current date", ["The value for the previous year only", "A forecast for the next year", "A count of unique date tables"], "YTD calculations accumulate values from the beginning of the calendar or fiscal year."],
    ["Which KPI comparison is most useful for target tracking?", "Actual value compared with the target and the remaining variance", ["The chart's font size", "A total with no reference value", "The number of hidden report pages"], "A KPI is interpretable when its actual result is compared with a meaningful target."],
  ], "Calculate monthly revenue and target variance, then outline a year-to-date comparison that respects date filters."),
  topic("powerbi", "powerbi-reports", "Report visuals, filters, and sharing", "Design clear report pages, use slicers intentionally, and apply access controls.", "intermediate", ["visuals", "slicers", "filters", "drillthrough", "bookmarks", "RLS", "publish", "Power BI Service"], [
    ["What does a slicer do in a report?", "Lets a reader interactively filter connected visuals", ["Changes the source file's values", "Creates a new DAX table", "Publishes a report automatically"], "A slicer exposes a filter control that can affect visuals on a report page."],
    ["What is row-level security intended to control?", "Which data rows a user is allowed to see", ["Which chart colors a user can choose", "How quickly a query runs", "Whether a measure has a name"], "RLS restricts data visibility according to a user's role or identity."],
    ["Why keep report visuals focused?", "To make the main comparison and takeaway easier to understand", ["To hide all data labels", "To prevent filters from working", "To replace the semantic model"], "A clear visual hierarchy helps readers answer the intended business question."],
  ], "Plan a one-page regional sales report with a useful comparison, a slicer, and a least-privilege access rule."),

  topic("statistics", "statistics-descriptive", "Center and spread", "Summarize a distribution with mean, median, mode, range, quartiles, and standard deviation.", "beginner", ["mean", "median", "mode", "range", "quartile", "percentile", "standard deviation", "variance"], [
    ["Which measure of center is generally less affected by a single extreme value?", "Median", ["Mean", "Range", "Maximum"], "The median depends on the ordered middle value and is more robust to extreme observations."],
    ["What does standard deviation describe?", "Typical spread of values around the mean", ["The number of missing rows", "The most frequent category", "The difference between two table names"], "Standard deviation measures dispersion around the mean in the same units as the data."],
    ["What is the mode?", "The most frequently occurring value", ["The middle value after sorting", "The average of the minimum and maximum", "The square root of the variance"], "The mode is the value or category with the highest frequency."],
  ], "Summarize a small sales sample with a measure of center and spread, and explain whether an extreme order changes your choice."),
  topic("statistics", "statistics-distributions", "Distributions and z-scores", "Interpret percentiles, normal distributions, and standardized values.", "intermediate", ["normal distribution", "data distribution", "z-score", "percentile", "probability", "bell curve"], [
    ["What does a z-score of 0 mean?", "The value is at the mean of the reference distribution", ["The value is missing", "The value is one standard deviation above the mean", "The value is the maximum"], "A z-score expresses distance from the mean in standard-deviation units."],
    ["In a normal distribution, approximately what share of values lies within one standard deviation of the mean?", "About 68%", ["About 10%", "About 25%", "About 99.9%"], "The empirical rule gives roughly 68% within one standard deviation for a normal distribution."],
    ["What does the 90th percentile indicate?", "About 90% of observations are at or below that value", ["The dataset contains exactly 90 observations", "The mean is 90", "90% of values are missing"], "A percentile describes a position in the ordered distribution."],
  ], "Compare two order values using z-scores and explain what a percentile says about a customer's position."),
  topic("statistics", "statistics-sampling", "Sampling and confidence intervals", "Use representative samples and interpret uncertainty around an estimate.", "intermediate", ["sampling", "random sample", "sampling bias", "standard error", "confidence interval", "central limit theorem"], [
    ["What is a risk of surveying only a company's most active customers?", "The sample may be biased and not represent all customers", ["The mean becomes undefined", "The sample has no observations", "The population automatically changes"], "A convenience sample may systematically omit parts of the target population."],
    ["What does a 95% confidence procedure mean in repeated sampling?", "About 95% of intervals built by that procedure would contain the true parameter", ["95% of the sample is above the mean", "The fixed parameter has a 95% probability of changing", "Every interval contains exactly 95 values"], "Confidence describes the long-run coverage of the interval-generating procedure."],
    ["What often happens to the standard error as sample size increases?", "It generally decreases", ["It always becomes zero", "It becomes the sample maximum", "It no longer depends on variability"], "Larger samples usually produce more precise estimates, reducing standard error."],
  ], "Estimate a conversion rate from a sample and explain what additional data would make the estimate more precise."),
  topic("statistics", "statistics-hypothesis-tests", "Hypothesis tests and p-values", "Interpret evidence, significance levels, and Type I/Type II errors.", "pro", ["hypothesis test", "p-value", "null hypothesis", "alpha", "statistical significance", "Type I", "Type II"], [
    ["What does a p-value measure under the null hypothesis?", "How likely data at least this extreme would be under the null model", ["The probability that the null hypothesis is true", "The chance the sample mean is correct", "The size of the observed effect"], "A p-value is calculated assuming the null model; it is not the probability the null is true."],
    ["What is a Type I error?", "Rejecting a true null hypothesis", ["Failing to reject a false null hypothesis", "Using a sample instead of a population", "Reporting a confidence interval"], "A Type I error is a false positive relative to the stated null hypothesis."],
    ["If p = 0.03 and alpha = 0.05, what is the usual decision?", "Reject the null hypothesis at the 5% significance level", ["Prove the alternative is true", "Accept the null as certainly true", "Conclude the effect is practically important"], "The p-value is below alpha, so the result is statistically significant under the test's assumptions."],
  ], "Compare two sample conversion rates, state a null hypothesis, and explain the p-value without claiming it proves causation."),
  topic("statistics", "statistics-regression", "Correlation and regression", "Describe associations, fit regression lines, and distinguish prediction from causation.", "intermediate", ["correlation", "scatter plot", "linear regression", "slope", "R-squared", "polynomial regression", "causation"], [
    ["What does a correlation near -1 describe?", "A strong negative linear association", ["A perfect positive association", "No relationship of any kind", "A guaranteed causal effect"], "Correlation describes the direction and strength of a linear association."],
    ["What does the slope represent in a simple linear regression?", "The predicted change in the outcome for a one-unit increase in the predictor", ["The number of observations", "The proportion of missing values", "The model's maximum residual"], "The slope is the fitted change in the response per unit increase in the predictor."],
    ["Why does correlation alone not establish causation?", "Confounding, reverse direction, or coincidence can explain an association", ["Correlation is always calculated incorrectly", "A scatter plot cannot show numeric values", "Regression requires no data"], "Observational association alone cannot rule out alternative explanations."],
  ], "Explore the relationship between discount and order value, fit a simple line, and state one limitation of the result."),
  topic("statistics", "statistics-experiments", "Experiments and A/B tests", "Design fair comparisons and measure absolute and relative effects.", "pro", ["A/B test", "experiment design", "random assignment", "control group", "conversion rate", "effect size", "sample size"], [
    ["Why randomly assign participants in an experiment?", "To reduce systematic differences between treatment groups", ["To guarantee every result is significant", "To eliminate the need for measurement", "To make the sample larger"], "Random assignment helps balance known and unknown confounders on average."],
    ["What is an absolute conversion-rate increase from 5% to 6%?", "1 percentage point", ["1 percent relative increase", "5 percentage points", "20 percentage points"], "The absolute difference is 6% minus 5%, or one percentage point."],
    ["Why should an A/B test plan its sample size and stopping rule in advance?", "To reduce misleading conclusions from low power or repeated peeking", ["To guarantee the variant wins", "To eliminate all uncertainty", "To make the conversion rate equal in both groups"], "A planned design helps control error rates and ensures adequate sensitivity."],
  ], "Compare a control and variant conversion rate, calculate absolute lift, and state what evidence you need before rollout."),

  topic("data-cleaning", "clean-missing-values", "Missing values", "Detect missing data and choose removal, replacement, or explicit handling deliberately.", "beginner", ["missing values", "nulls", "NaN", "empty cells", "dropna", "fillna", "imputation"], [
    ["Why should a missing value not automatically be replaced with zero?", "Zero may be a valid measurement and mean something different from unknown", ["Zero is not a number", "It always creates a duplicate", "Missing values cannot appear in numeric columns"], "Missing and zero have different meanings; replacement should follow the field's context."],
    ["What does a missing-value mask help you do?", "Locate records or fields that need review", ["Sort every row by amount", "Prove missingness is random", "Create a primary key"], "A Boolean mask identifies absent values so they can be counted and handled."],
    ["When might dropping rows with missing values be risky?", "When many rows are missing or missingness is systematic", ["When the table has column names", "When every value is numeric", "When the data is sorted"], "Removing rows can bias results or discard too much data if missingness is not random."],
  ], "Audit which fields are missing, choose a defensible treatment, and report how many rows remain."),
  topic("data-cleaning", "clean-duplicates-keys", "Duplicates and record keys", "Identify exact and near-duplicate records using meaningful keys.", "beginner", ["duplicates", "duplicate rows", "unique values", "primary key", "natural key", "deduplication"], [
    ["Why can duplicate transactions distort a sales total?", "They can cause the same event to be counted more than once", ["They always change the data type", "They remove all categories", "They make averages impossible"], "Repeated records can inflate counts, sums, and downstream measures."],
    ["What should define a duplicate business record?", "A documented identifier or combination of fields that represents the same entity/event", ["Every column must always be identical", "The row's screen position", "The order in which the file was opened"], "The right key depends on what the record represents; exact-row matching may miss near duplicates."],
    ["Why normalize an ID before checking for duplicates?", "Formatting differences such as spaces or case can hide matching IDs", ["Normalization changes the key into a number", "It ensures the IDs are sorted", "It makes repeated IDs unique"], "Consistent formatting helps detect values that represent the same identifier."],
  ], "Normalize the sample SKU values, identify repeated records, and preserve one valid record per business key."),
  topic("data-cleaning", "clean-types-dates", "Types, dates, and formats", "Parse values into consistent types and make ambiguous formats explicit.", "intermediate", ["data types", "wrong format", "date parsing", "numeric parsing", "locale", "decimal separator"], [
    ["Why should a date column be parsed into a date type?", "So dates can be compared, sorted, and calculated consistently", ["So every date is automatically correct", "To convert the dates into unique IDs", "To hide invalid values"], "A real date type supports chronological operations that text does not."],
    ["Why is the text 03/04/2026 potentially ambiguous?", "Different locales can interpret the day and month in opposite order", ["It contains too many digits", "It is always an invalid date", "It cannot be stored as text"], "A date format should be explicit because day/month ordering varies by locale."],
    ["What should a cleaning step do when numeric parsing fails?", "Flag or preserve the invalid value for review instead of silently inventing a number", ["Replace every failure with zero", "Drop the entire dataset", "Convert it to today's date"], "Visible validation failures are safer than success-shaped substitutions."],
  ], "Parse dates and quantities consistently, identify invalid records, and document the chosen date format."),
  topic("data-cleaning", "clean-categories", "Text and category cleanup", "Standardize whitespace, casing, spelling, and category labels without losing meaning.", "beginner", ["trim whitespace", "case", "inconsistent categories", "text cleanup", "standardization", "normalization"], [
    ["What issue can leading spaces create in a category value?", "Values that look alike may be treated as different categories", ["All numeric values become negative", "The table loses its row key", "Every date is converted to text"], "Whitespace differences can split one logical category into multiple values."],
    ["Why create an explicit mapping for known category variants?", "It makes the normalization rule reviewable and repeatable", ["It automatically confirms every label is correct", "It removes the need for quality checks", "It replaces a source file"], "A mapping documents how known variants are standardized."],
    ["What is a risk of lowercasing every text field?", "Some values may be case-sensitive or require their original display form", ["All numbers are rounded", "Every row becomes unique", "Missing values are restored"], "Normalization should respect the meaning and display requirements of each field."],
  ], "Standardize region labels using a documented mapping, then compare category counts before and after cleanup."),
  topic("data-cleaning", "clean-validation-outliers", "Validation and outliers", "Use ranges, rules, and context to flag suspicious records for review.", "intermediate", ["validation", "data quality", "range checks", "outliers", "impossible values", "business rules"], [
    ["What is a validation rule for a quantity field?", "Require values to be nonnegative integers within a plausible range", ["Sort values by color", "Require every value to be unique", "Replace all large values with the mean"], "Validation rules check whether values meet documented domain constraints."],
    ["What should you do with a statistical outlier first?", "Investigate it in context before deciding whether to correct or exclude it", ["Delete it automatically", "Replace it with zero", "Assume it proves the model is wrong"], "An unusual value can be valid; investigate its source and business meaning."],
    ["Why keep a record of validation failures?", "To make data quality issues visible and auditable", ["To hide the affected rows", "To make every rule pass", "To replace the source data"], "A failure report supports review, correction, and transparent downstream decisions."],
  ], "Apply range and required-field checks, list suspicious records, and explain which ones need human review."),
  topic("data-cleaning", "clean-repeatable-pipelines", "Repeatable cleaning pipelines", "Make transformations testable, traceable, and safe to rerun.", "pro", ["pipeline", "idempotent", "one-hot encoding", "normalization", "audit", "data drift", "quality checks"], [
    ["What does it mean for a transformation to be idempotent?", "Running it repeatedly has the same effect as running it once", ["It always adds a new column", "It depends on random ordering", "It removes every missing value"], "Idempotent steps are predictable when a pipeline is rerun."],
    ["What does one-hot encoding produce for a categorical field?", "Indicator columns representing category membership", ["A sorted text column", "A single average value", "A unique ID for every row"], "One-hot encoding represents categories as separate binary indicator features."],
    ["What can data drift indicate?", "Production data has changed from its expected distribution or properties", ["A file has been renamed", "A query has no ORDER BY", "A dataset has only one row"], "Drift monitoring can flag changes that may affect reports or models."],
  ], "Build a repeatable cleanup checklist with validation counts, a normalized category field, and a final quality report."),
];

export function getTopicById(id: string) {
  return learningTopics.find((item) => item.id === id) ?? null;
}

export function getTopicProjectById(id: string) {
  return learningTopics.find((item) => item.project.id === id)?.project ?? null;
}

export const topicCourseReferences: Partial<Record<Track, { label: string; href: string }>> = {
  sql: { label: "W3Schools SQL Tutorial", href: "https://www.w3schools.com/sql/" },
  python: { label: "W3Schools Python Tutorial", href: "https://www.w3schools.com/python/" },
  excel: { label: "W3Schools Excel Tutorial", href: "https://www.w3schools.com/excel/" },
  statistics: { label: "W3Schools Statistics Tutorial", href: "https://www.w3schools.com/statistics/" },
};

export function getTopicTrackLabel(track: Track) {
  return trackDetails[track].label;
}
