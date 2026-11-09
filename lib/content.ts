import { z } from "zod";

export const trackSchema = z.enum([
  "sql",
  "excel",
  "powerbi",
  "python",
  "statistics",
  "data-cleaning",
]);

export const levelSchema = z.enum(["beginner", "intermediate", "pro"]);

export const questionSchema = z.object({
  id: z.string(),
  prompt: z.string(),
  type: z.enum(["multiple-choice", "multi-select", "fill-in-the-blank"]),
  options: z.array(z.string()).optional(),
  answer: z.union([z.string(), z.array(z.string())]),
  explanation: z.string(),
}).superRefine((question, context) => {
  if (!question.options) return;
  const options = new Set(question.options.map((option) => option.trim().toLowerCase()));
  const answers = Array.isArray(question.answer) ? question.answer : [question.answer];
  if (answers.some((answer) => !options.has(answer.trim().toLowerCase()))) {
    context.addIssue({
      code: "custom",
      message: "Every answer must appear in the question options.",
      path: ["answer"],
    });
  }
});

export const quizBankSchema = z.record(
  trackSchema,
  z.record(levelSchema, z.array(questionSchema)),
);

export type Track = z.infer<typeof trackSchema>;
export type Level = z.infer<typeof levelSchema>;
export type QuizQuestion = z.infer<typeof questionSchema>;

export const trackDetails = {
  sql: {
    label: "SQL",
    description: "Ask databases clear questions and make sense of the results.",
  },
  excel: {
    label: "Excel",
    description: "Use formulas and simple analysis to find answers in spreadsheets.",
  },
  powerbi: {
    label: "Power BI / DAX",
    description: "Connect data and build reports that answer real business questions.",
  },
  python: {
    label: "Python",
    description: "Use Python to clean, explore, and understand data.",
  },
  statistics: {
    label: "Statistics",
    description: "Understand patterns in data and how certain your conclusions are.",
  },
  "data-cleaning": {
    label: "Data Cleaning",
    description: "Find data problems and get information ready to use.",
  },
} as const;

export const levelDetails = {
  beginner: { label: "Beginner", accent: "bg-emerald-500" },
  intermediate: { label: "Intermediate", accent: "bg-amber-500" },
  pro: { label: "Advanced", accent: "bg-rose-500" },
} as const;

const makeQuestion = (
  id: string,
  prompt: string,
  type: QuizQuestion["type"],
  answer: string | string[],
  explanation: string,
  options?: string[],
): QuizQuestion => {
  let orderedOptions = options;
  if (options?.length) {
    const answers = new Set((Array.isArray(answer) ? answer : [answer]).map((value) => value.trim().toLowerCase()));
    const correctIndex = options.findIndex((option) => answers.has(option.trim().toLowerCase()));
    const questionNumber = Number(id.match(/-(\d+)$/)?.[1] ?? 1);
    if (correctIndex >= 0 && Number.isInteger(questionNumber)) {
      const targetIndex = (questionNumber - 1) % options.length;
      orderedOptions = options.filter((_, index) => index !== correctIndex);
      orderedOptions.splice(targetIndex, 0, options[correctIndex]);
    }
  }

  return {
    id,
    prompt,
    type,
    answer,
    explanation,
    ...(orderedOptions ? { options: orderedOptions } : {}),
  };
};

const quizTemplates: Record<Track, Record<Level, QuizQuestion[]>> = {
  sql: {
    beginner: [
      makeQuestion("sql-b-1", "Which SQL clause filters rows before grouping?", "multiple-choice", "WHERE", "WHERE runs before aggregation so it selects the rows that will be grouped.", ["WHERE", "GROUP BY", "HAVING", "ORDER BY"]),
      makeQuestion("sql-b-2", "Which aggregate returns the number of rows?", "multiple-choice", "COUNT()", "COUNT() counts non-null values and is the standard count aggregate.", ["COUNT()", "SUM()", "AVG()", "MAX()"]),
      makeQuestion("sql-b-3", "Which keyword sorts rows from highest to lowest?", "fill-in-the-blank", "DESC", "DESC tells ORDER BY to sort in descending order.",),
      makeQuestion("sql-b-4", "Which clause is used to combine rows from two tables based on a matching key?", "multiple-choice", "JOIN", "JOIN combines tables using a shared key or condition.", ["JOIN", "GROUP BY", "UNION", "LIMIT"]),
      makeQuestion("sql-b-5", "What does DISTINCT do in a SELECT statement?", "multiple-choice", "Removes duplicate rows", "DISTINCT reduces duplicate rows in the result set.", ["Removes duplicate rows", "Sorts by date", "Adds a new column", "Filters nulls"]),
      makeQuestion("sql-b-6", "Which SQL keyword is used to limit the number of returned rows?", "fill-in-the-blank", "LIMIT", "LIMIT restricts the maximum number of rows returned.",),
      makeQuestion("sql-b-7", "Which function finds the highest value in a column?", "multiple-choice", "MAX()", "MAX() returns the greatest value in the selected column.", ["MAX()", "MIN()", "AVG()", "SUM()"]),
      makeQuestion("sql-b-8", "What is the correct order of SELECT execution for common clauses?", "multiple-choice", "SELECT → FROM → WHERE → GROUP BY → HAVING → ORDER BY", "SQL evaluates clauses in this common logical order.", ["SELECT → FROM → WHERE → GROUP BY → HAVING → ORDER BY", "WHERE → SELECT → FROM → HAVING → ORDER BY", "FROM → SELECT → WHERE → ORDER BY", "GROUP BY → SELECT → WHERE → ORDER BY"]),
      makeQuestion("sql-b-9", "The keyword used to check whether a value is between two values is", "fill-in-the-blank", "BETWEEN", "BETWEEN matches a range inclusive of both boundary values.",),
      makeQuestion("sql-b-10", "Which operator matches patterns using wildcards like % and _?", "multiple-choice", "LIKE", "LIKE supports pattern matching for text values.", ["LIKE", "IN", "IS", "AND"]),
    ],
    intermediate: [
      makeQuestion("sql-i-1", "Which join keeps only rows with matches in both tables?", "multiple-choice", "INNER JOIN", "INNER JOIN returns only matching rows.", ["INNER JOIN", "LEFT JOIN", "RIGHT JOIN", "FULL OUTER JOIN"]),
      makeQuestion("sql-i-2", "What does GROUP BY usually pair with?", "multiple-choice", "Aggregate functions", "GROUP BY creates buckets used with aggregates like SUM and COUNT.", ["Aggregate functions", "Window functions", "Outer joins", "UNION ALL"]),
      makeQuestion("sql-i-3", "Which clause filters grouped results after aggregation?", "multiple-choice", "HAVING", "HAVING is evaluated after GROUP BY, unlike WHERE.", ["WHERE", "HAVING", "ORDER BY", "LIMIT"]),
      makeQuestion("sql-i-4", "Which query pattern is used to select rows where a value appears in a given list?", "fill-in-the-blank", "IN", "IN simplifies list-based filtering.",),
      makeQuestion("sql-i-5", "What is the purpose of a subquery?", "multiple-choice", "To nest a query inside another query", "Subqueries let you compute intermediate results in a nested SELECT.", ["To nest a query inside another query", "To add a comment", "To rename a table", "To create a view"]),
      makeQuestion("sql-i-6", "What is the effect of ORDER BY without DESC?", "multiple-choice", "Ascending order", "ORDER BY defaults to ascending order when no direction is specified.", ["Ascending order", "Descending order", "No order", "Random order"]),
      makeQuestion("sql-i-7", "Which join keeps all rows from the left table and matching rows from the right?", "multiple-choice", "LEFT JOIN", "LEFT JOIN preserves every row from the left side.", ["LEFT JOIN", "RIGHT JOIN", "INNER JOIN", "CROSS JOIN"]),
      makeQuestion("sql-i-8", "Which SQL function converts text to uppercase?", "multiple-choice", "UPPER()", "UPPER() standardizes text to uppercase.", ["UPPER()", "LOWER()", "CAST()", "TRIM()"]),
      makeQuestion("sql-i-9", "What is the purpose of COALESCE?", "multiple-choice", "Return the first non-null value", "COALESCE helps handle missing values gracefully.", ["Return the first non-null value", "Sort rows", "Encrypt data", "Remove duplicates"]),
      makeQuestion("sql-i-10", "Which common structure is used to create a rolling summary by category?", "multiple-choice", "GROUP BY + aggregate", "Aggregation by category produces grouped summaries.", ["GROUP BY + aggregate", "SELECT DISTINCT only", "UNION ALL only", "LEFT JOIN alone"]),
    ],
    pro: [
      makeQuestion("sql-p-1", "Which SQL feature is used to rank rows within partitions?", "multiple-choice", "Window functions", "Window functions preserve row detail while calculating rankings and aggregates.", ["Window functions", "Temporary tables", "Triggers", "Indexes"]),
      makeQuestion("sql-p-2", "Which clause is evaluated after GROUP BY and before ORDER BY?", "multiple-choice", "HAVING", "HAVING runs after aggregation and before final sorting.", ["WHERE", "HAVING", "LIMIT", "JOIN"]),
      makeQuestion("sql-p-3", "Which clause is used with window functions to define partitions?", "fill-in-the-blank", "PARTITION BY", "PARTITION BY creates logical windows or groups within the data.",),
      makeQuestion("sql-p-4", "What does ROW_NUMBER() give you?", "multiple-choice", "A unique sequential number per row in a partition", "ROW_NUMBER() assigns a unique ordinal within the window.", ["A unique sequential number per row in a partition", "A total count of rows", "The max row value", "A date conversion"]),
      makeQuestion("sql-p-5", "A report query repeats multi-step filters and aggregations in nested subqueries. Which feature can name intermediate results to improve readability without persisting them?", "multiple-choice", "Common Table Expression (CTE)", "A CTE names a query result for reuse within the statement without creating a persistent object.", ["Common Table Expression (CTE)", "Temporary table", "View", "Stored procedure"]),
      makeQuestion("sql-p-6", "What is the purpose of CASE WHEN?", "multiple-choice", "To create conditional logic in a query", "CASE WHEN classifies rows based on conditional logic.", ["To create conditional logic in a query", "To sort columns", "To update data", "To join tables"]),
      makeQuestion("sql-p-7", "Which join produces every combination of rows from both tables?", "multiple-choice", "CROSS JOIN", "CROSS JOIN creates a Cartesian product.", ["CROSS JOIN", "LEFT JOIN", "FULL OUTER JOIN", "SELF JOIN"]),
      makeQuestion("sql-p-8", "What does EXTRACT do in SQL?", "multiple-choice", "Pulls a date/time component from a value", "EXTRACT retrieves fragments like year, month, or day.", ["Pulls a date/time component from a value", "Adds a new table", "Deletes nulls", "Chooses a random row"]),
      makeQuestion("sql-p-9", "Which pattern is usually preferred when performance matters for large joins?", "multiple-choice", "Index the join keys", "Indexes on join keys make large joins more efficient.", ["Index the join keys", "Use no WHERE filter", "Avoid SELECT columns", "Use more DISTINCT"]),
      makeQuestion("sql-p-10", "What is the advantage of using a window function over a self-join?", "multiple-choice", "Clearer logic with less duplication", "Window functions often reduce repeated logic and complexity.", ["Clearer logic with less duplication", "It always runs faster in all cases", "It removes all duplicates", "It skips ORDER BY"]),
    ],
  },
  excel: {
    beginner: [
      makeQuestion("excel-b-1", "Which formula adds all values in a range?", "multiple-choice", "=SUM(A1:A10)", "SUM calculates the total across a given range.", ["=SUM(A1:A10)", "=AVERAGE(A1:A10)", "=MIN(A1:A10)", "=MAX(A1:A10)"]),
      makeQuestion("excel-b-2", "What does the IF function do?", "multiple-choice", "Returns one value when a condition is true and another when false", "IF lets you branch logic in a formula.", ["Returns one value when a condition is true and another when false", "Counts all values", "Formats a cell", "Deletes duplicates"]),
      makeQuestion("excel-b-3", "Which function returns the highest value in a range?", "multiple-choice", "MAX()", "MAX() finds the maximum numeric value in the range.", ["MAX()", "MIN()", "AVERAGE()", "COUNT()"]),
      makeQuestion("excel-b-4", "What is the keyboard shortcut to autofill a formula down a column in Excel?", "multiple-choice", "Ctrl + D", "Ctrl + D fills the formula downward into selected cells.", ["Ctrl + D", "Ctrl + F", "Ctrl + Z", "Ctrl + Shift"]),
      makeQuestion("excel-b-5", "Which reference stays fixed when copied to other cells?", "fill-in-the-blank", "$A$1", "$ signs make the reference absolute.",),
      makeQuestion("excel-b-6", "Which function counts numeric entries in a range?", "multiple-choice", "COUNT()", "COUNT ignores text cells and only counts numeric cells.", ["COUNT()", "COUNTA()", "SUM()", "AVERAGE()"]),
      makeQuestion("excel-b-7", "What does COUNTA() count?", "multiple-choice", "All non-empty cells", "COUNTA counts every non-empty entry regardless of data type.", ["All non-empty cells", "Only numeric cells", "Only text cells", "Only zero values"]),
      makeQuestion("excel-b-8", "Which function finds the average of a range?", "multiple-choice", "AVERAGE()", "AVERAGE computes the arithmetic mean.", ["AVERAGE()", "COUNT()", "RANGE()", "TOTAL()"]),
      makeQuestion("excel-b-9", "A formula that checks a condition and returns one of two values is called", "fill-in-the-blank", "IF function", "IF conditionally branches the result based on a true/false test.",),
      makeQuestion("excel-b-10", "What is a common use for SUMIF?", "multiple-choice", "Sum values that meet a condition", "SUMIF adds values only when a condition is true.", ["Sum values that meet a condition", "Find the last value", "Round numbers", "Autofilter rows"]),
    ],
    intermediate: [
      makeQuestion("excel-i-1", "Which function looks up a value vertically and returns a value from another column?", "multiple-choice", "VLOOKUP", "VLOOKUP searches down the first column of a range.", ["VLOOKUP", "SUMIF", "INDEX", "TODAY"]),
      makeQuestion("excel-i-2", "What does SUMIF do?", "multiple-choice", "Adds values that meet a condition", "SUMIF filters by condition before summing.", ["Adds values that meet a condition", "Counts blank cells", "Retrieves the last cell", "Formats results"]),
      makeQuestion("excel-i-3", "Which operator makes a row or column reference absolute?", "multiple-choice", "$", "The $ sign freezes the row or column reference.", ["$", "%", "#", "&"]),
      makeQuestion("excel-i-4", "Which Excel function is often paired with MATCH for flexible lookup?", "fill-in-the-blank", "INDEX", "INDEX returns a value from a location chosen by MATCH.",),
      makeQuestion("excel-i-5", "What is the purpose of COUNTIF?", "multiple-choice", "Counts cells that meet a condition", "COUNTIF counts values when criteria are satisfied.", ["Counts cells that meet a condition", "Calculates variance", "Formats text", "Builds charts"]),
      makeQuestion("excel-i-6", "Which formula is most useful for returning a value when a condition is true and a different value otherwise?", "multiple-choice", "=IF(A1>0, \"Positive\", \"Non-positive\")", "IF is the standard conditional formula.", ["=IF(A1>0, \"Positive\", \"Non-positive\")", "=SUM(A1:A10)", "=AVERAGE(A1:A10)", "=MIN(A1:A10)"]),
      makeQuestion("excel-i-7", "What does INDEX do?", "multiple-choice", "Returns a value at a given row and column position", "INDEX can retrieve a cell from a specified location.", ["Returns a value at a given row and column position", "Sort data alphabetically", "Creates a pivot table", "Finds duplicates"]),
      makeQuestion("excel-i-8", "Which function finds the first matching position of a value in a range?", "multiple-choice", "MATCH()", "MATCH returns the position of a value in a range.", ["MATCH()", "VLOOKUP()", "TODAY()", "ROUND()"]),
      makeQuestion("excel-i-9", "Which Excel feature is often used to validate data entry?", "fill-in-the-blank", "Data validation", "Data validation restricts values to expected rules and formats.",),
      makeQuestion("excel-i-10", "Which function can extract text before a specified character?", "multiple-choice", "LEFT()", "LEFT() returns a fixed number of characters from the start of a string.", ["LEFT()", "RIGHT()", "MID()", "CONCAT()"]),
    ],
    pro: [
      makeQuestion("excel-p-1", "Why is INDEX/MATCH often preferred over VLOOKUP?", "multiple-choice", "It allows more flexible lookup directions", "INDEX/MATCH is more flexible than VLOOKUP and can look left.", ["It allows more flexible lookup directions", "It is faster in all cases", "It replaces formulas", "It only works with text"]),
      makeQuestion("excel-p-2", "Name the logical function that returns TRUE only if all conditions are true.", "fill-in-the-blank", "AND", "AND evaluates whether each condition is true.",),
      makeQuestion("excel-p-3", "Which function can return the value in a row and column intersection?", "multiple-choice", "INDEX()", "INDEX uses row and column positions to retrieve a value.", ["INDEX()", "MATCH()", "COUNTIFS()", "AVERAGEIFS()"]),
      makeQuestion("excel-p-4", "What is a good use case for SUMIFS?", "multiple-choice", "Summing values across multiple criteria", "SUMIFS applies multiple conditions before summing.", ["Summing values across multiple criteria", "Finding duplicates", "Creating ranges", "Adding charts"]),
      makeQuestion("excel-p-5", "Which function returns one value when a condition is true and another when it is false?", "multiple-choice", "IF()", "IF evaluates a logical test and returns the corresponding true or false result.", ["IF()", "IFERROR()", "IFS()", "SWITCH()"]),
      makeQuestion("excel-p-6", "What is the purpose of XLOOKUP?", "multiple-choice", "To perform flexible lookups in a single function", "XLOOKUP replaces older lookup functions with more flexible behavior.", ["To perform flexible lookups in a single function", "To aggregate values", "To create dashboards", "To format cells"]),
      makeQuestion("excel-p-7", "Which Excel feature supports dynamic arrays?", "multiple-choice", "SPILL ranges", "Dynamic arrays spill results across adjacent cells.", ["SPILL ranges", "Pivot tables", "Freeze panes", "Data labels"]),
      makeQuestion("excel-p-8", "What does OFFSET do?", "multiple-choice", "Returns a reference offset from a starting point", "OFFSET moves a reference by a given number of rows and columns.", ["Returns a reference offset from a starting point", "Adds a chart", "Counts text values", "Creates a filter"]),
      makeQuestion("excel-p-9", "Name the function used to evaluate a condition across multiple criteria in Excel.", "fill-in-the-blank", "SUMIFS", "SUMIFS handles several conditions while summing values.",),
      makeQuestion("excel-p-10", "What is the benefit of using structured references in Excel tables?", "multiple-choice", "More readable formulas that adapt as the table grows", "Structured references are easier to maintain and update automatically.", ["More readable formulas that adapt as the table grows", "Faster file save time", "It hides duplicates", "It creates a chart"]),
    ],
  },
  statistics: {
    beginner: [
      makeQuestion("stats-b-1", "The arithmetic average of a dataset is the", "fill-in-the-blank", "mean", "The mean is the arithmetic average of observed values.",),
      makeQuestion("stats-b-2", "Which chart best shows the distribution of a single numeric variable?", "multiple-choice", "Histogram", "A histogram groups values into bins to show their distribution.", ["Histogram", "Scatter plot", "Pie chart", "Line chart"]),
      makeQuestion("stats-b-3", "The middle value in an ordered dataset is called the", "multiple-choice", "Median", "Median is robust to outliers compared with the mean.", ["Median", "Mode", "Range", "Standard deviation"]),
      makeQuestion("stats-b-4", "Which measure shows the most common value?", "multiple-choice", "Mode", "Mode identifies the most frequent value in a dataset.", ["Mode", "Median", "Variance", "Skewness"]),
      makeQuestion("stats-b-5", "What does a scatter plot show?", "multiple-choice", "The relationship between two variables", "Scatter plots visualize possible associations between numeric variables.", ["The relationship between two variables", "A single distribution", "A time trend only", "A frequency table"]),
      makeQuestion("stats-b-6", "The spread of values around the mean is often measured by the", "fill-in-the-blank", "standard deviation", "Standard deviation quantifies variability around the mean.",),
      makeQuestion("stats-b-7", "When the data is skewed, the median is often more informative than the", "multiple-choice", "mean", "The median is less affected by extreme values than the mean.", ["mean", "mode", "range", "sum"]),
      makeQuestion("stats-b-8", "What does correlation measure?", "multiple-choice", "The strength and direction of a linear relationship", "Correlation quantifies how closely two variables move together.", ["The strength and direction of a linear relationship", "The chart type", "The total count", "The average absolute deviation"]),
      makeQuestion("stats-b-9", "Which chart is best for comparing categories?", "multiple-choice", "Bar chart", "Bar charts compare values across categories.", ["Bar chart", "Histogram", "Box plot", "Scatter plot"]),
      makeQuestion("stats-b-10", "Name the statistic that represents the difference between max and min values.", "fill-in-the-blank", "range", "The range describes total spread across a dataset.",),
    ],
    intermediate: [
      makeQuestion("stats-i-1", "Which concept measures how spread out values are from the mean?", "multiple-choice", "Variance", "Variance measures average squared distance from the mean.", ["Variance", "Slope", "Mode", "Correlation"]),
      makeQuestion("stats-i-2", "A p-value below 0.05 typically suggests", "multiple-choice", "Evidence against the null hypothesis", "Small p-values suggest unusual observed results under the null.", ["Evidence against the null hypothesis", "A perfect dataset", "No variance exists", "A sample size error"]),
      makeQuestion("stats-i-3", "What does a confidence interval provide?", "fill-in-the-blank", "A range of plausible values", "Confidence intervals express uncertainty around an estimate.",),
      makeQuestion("stats-i-4", "The standard error is usually affected by", "multiple-choice", "Sample size and variability", "Standard error declines as sample size increases and variability decreases.", ["Sample size and variability", "Only text labels", "Only the chart format", "Only the median"]),
      makeQuestion("stats-i-5", "A distribution with a long right tail is said to be", "multiple-choice", "Right-skewed", "Right-skewed data has a longer tail on the right side.", ["Right-skewed", "Left-skewed", "Normal", "Uniform"]),
      makeQuestion("stats-i-6", "What is the main goal of sampling?", "multiple-choice", "Estimate population characteristics", "Sampling makes it feasible to infer properties of a large population.", ["Estimate population characteristics", "Create a histogram", "Remove outliers", "Replace all data"]),
      makeQuestion("stats-i-7", "What is a z-score?", "multiple-choice", "A measure of how many standard deviations a value is from the mean", "Z-scores standardize values to a common scale.", ["A measure of how many standard deviations a value is from the mean", "A type of chart", "A random sample", "A confidence interval"]),
      makeQuestion("stats-i-8", "A null hypothesis is usually a statement of", "fill-in-the-blank", "no effect or no difference", "The null captures the baseline assumption of no impact.",),
      makeQuestion("stats-i-9", "Which assumption is often checked before a t-test?", "multiple-choice", "Normality and variance assumptions", "t-tests rely on approximate normality and variance assumptions.", ["Normality and variance assumptions", "The data must be missing", "Only text variables matter", "No relationship exists"]),
      makeQuestion("stats-i-10", "What does the interquartile range (IQR) summarize?", "multiple-choice", "The middle 50% of values", "IQR focuses on the central spread of the data.", ["The middle 50% of values", "All values", "Only maximum values", "Only negative values"]),
    ],
    pro: [
      makeQuestion("stats-p-1", "What does a confidence interval reflect?", "multiple-choice", "A range of plausible values for a parameter", "A confidence interval accounts for sampling error.", ["A range of plausible values for a parameter", "The exact true value", "A table of counts", "No uncertainty"]),
      makeQuestion("stats-p-2", "When sample size increases, the standard error generally", "fill-in-the-blank", "decreases", "Larger samples reduce noise from the sample estimate.",),
      makeQuestion("stats-p-3", "A study concludes that a treatment has no measurable effect, even though the treatment truly works. Which error did the study make?", "multiple-choice", "Type II error", "A Type II error occurs when a test fails to reject a false null hypothesis.", ["Type II error", "Type I error", "A measurement error", "A sampling-frame error"]),
      makeQuestion("stats-p-4", "What is the purpose of hypothesis testing?", "multiple-choice", "To evaluate evidence for a claim using data", "Hypothesis tests compare observed results against expected behavior.", ["To evaluate evidence for a claim using data", "To rewrite formulas", "To remove duplicates", "To write SQL"]),
      makeQuestion("stats-p-5", "Which measure is best for comparing variability across different units?", "multiple-choice", "Coefficient of variation", "Coefficient of variation standardizes variability relative to the mean.", ["Coefficient of variation", "Median", "Mode", "Total sum"]),
      makeQuestion("stats-p-6", "If the distribution is symmetric and unimodal, what is a common default model?", "multiple-choice", "Normal distribution", "The normal distribution is a common model for symmetric data.", ["Normal distribution", "Uniform distribution", "Binomial distribution", "Poisson distribution"]),
      makeQuestion("stats-p-7", "What is power in hypothesis testing?", "multiple-choice", "The probability of detecting a true effect", "Power measures the test's sensitivity to a real effect.", ["The probability of detecting a true effect", "The chance of making a Type I error", "The p-value itself", "The sample variance"]),
      makeQuestion("stats-p-8", "Which concept is used to quantify the effect size independent of sample size?", "fill-in-the-blank", "Cohen's d", "Cohen's d standardizes the difference between groups.",),
      makeQuestion("stats-p-9", "What does multicollinearity affect in regression?", "multiple-choice", "The stability of coefficient estimates", "Strongly correlated predictors can make model coefficients unstable.", ["The stability of coefficient estimates", "The p-value significance only", "The median only", "The chart color"]),
      makeQuestion("stats-p-10", "An outlier is usually defined as", "multiple-choice", "A value far from the rest of the distribution", "Outliers are unusual observations relative to the rest of the data.", ["A value far from the rest of the distribution", "A value with no missing values", "A duplicate row", "A low variance score"]),
    ],
  },
  python: {
    beginner: [
      makeQuestion("python-b-1", "Which pandas object stores tabular data?", "multiple-choice", "DataFrame", "A DataFrame is the core two-dimensional pandas structure.", ["DataFrame", "Series", "List", "Dictionary"]),
      makeQuestion("python-b-2", "Which method shows the first rows of a DataFrame?", "fill-in-the-blank", "head()", "head() previews the start of a dataset.",),
      makeQuestion("python-b-3", "Which pandas method is used to select a column by name?", "multiple-choice", "df['column_name']", "Bracket notation selects a column by label.", ["df['column_name']", "df.loc[]", "df.iloc[]", "df.filter()"]),
      makeQuestion("python-b-4", "What does dropna() do?", "multiple-choice", "Removes missing values", "dropna() deletes rows or columns with nulls.", ["Removes missing values", "Creates duplicates", "Sorts columns", "Adds a column"]),
      makeQuestion("python-b-5", "Which pandas method sorts values by a column?", "multiple-choice", "sort_values()", "sort_values() orders rows by one or more columns.", ["sort_values()", "groupby()", "apply()", "drop_duplicates()"]),
      makeQuestion("python-b-6", "The object used for one-dimensional labelled data is called a", "fill-in-the-blank", "Series", "A Series is a one-dimensional pandas object.",),
      makeQuestion("python-b-7", "What is the common way to read a CSV file in pandas?", "multiple-choice", "pd.read_csv()", "read_csv reads tabular data from a CSV file.", ["pd.read_csv()", "pd.read_excel()", "pd.to_csv()", "pd.merge()"]),
      makeQuestion("python-b-8", "Which method removes duplicate rows?", "multiple-choice", "drop_duplicates()", "drop_duplicates removes repeated records.", ["drop_duplicates()", "fillna()", "astype()", "pivot_table()"]),
      makeQuestion("python-b-9", "What does .shape tell you?", "multiple-choice", "The dimensions of the DataFrame", "shape returns the number of rows and columns.", ["The dimensions of the DataFrame", "The data types", "The memory size", "The column names"]),
      makeQuestion("python-b-10", "What is a common use of .value_counts()?", "multiple-choice", "Summarize the frequency of category values", "value_counts() counts how often each value appears.", ["Summarize the frequency of category values", "Sort numeric values", "Delete columns", "Fill empty values"]),
    ],
    intermediate: [
      makeQuestion("python-i-1", "Which method merges two DataFrames using a common key?", "fill-in-the-blank", "merge()", "merge() combines tables using a shared key.",),
      makeQuestion("python-i-2", "Which pandas function groups rows by a category and aggregates values?", "multiple-choice", "groupby()", "groupby creates grouped summaries across categories.", ["groupby()", "sort_values()", "dropna()", "append()"]),
      makeQuestion("python-i-3", "What is the purpose of fillna()?", "multiple-choice", "Fill missing values", "fillna replaces nulls with a provided value or method.", ["Fill missing values", "Sort rows", "Rename columns", "Drop duplicates"]),
      makeQuestion("python-i-4", "Which method converts a column to another data type?", "multiple-choice", "astype()", "astype() changes the dtype of a column or Series.", ["astype()", "merge()", "pivot()", "groupby()"]),
      makeQuestion("python-i-5", "What does pivot_table() help you create?", "multiple-choice", "A summary table", "pivot_table reshapes long data into a summary matrix.", ["A summary table", "A scatter plot", "A null row", "A JSON object"]),
      makeQuestion("python-i-6", "How do you select rows using labels rather than positions?", "multiple-choice", "Use .loc[]", ".loc uses labels to select data.", ["Use .loc[]", "Use .values", "Use .head()", "Use .dropna()"]),
      makeQuestion("python-i-7", "Which method changes the index to a new list-like object?", "multiple-choice", "set_index()", "set_index reassigns the DataFrame index.", ["set_index()", "reset_index()", "sort_values()", "copy()"]),
      makeQuestion("python-i-8", "What is the purpose of lambda functions in pandas?", "multiple-choice", "Apply custom transformations", "Lambda functions are useful for inline row or column transformations.", ["Apply custom transformations", "Connect to external APIs", "Create plots", "Manage files"]),
      makeQuestion("python-i-9", "Which method is commonly used to strip whitespace and standardize strings?", "fill-in-the-blank", "str.strip()", "str.strip() removes leading and trailing whitespace from strings.",),
      makeQuestion("python-i-10", "What is the common reason to normalize dates in pandas?", "multiple-choice", "So they can be sorted and filtered consistently", "Standardized date formats improve analysis and filtering.", ["So they can be sorted and filtered consistently", "To create a chart label", "To count rows", "To remove duplicates"]),
    ],
    pro: [
      makeQuestion("python-p-1", "Which pandas method parses date strings into datetime objects?", "multiple-choice", "to_datetime()", "to_datetime standardizes date-like strings into datetime values.", ["to_datetime()", "read_csv()", "astype()", "match()"]),
      makeQuestion("python-p-2", "The technique that avoids chained indexing warnings is", "fill-in-the-blank", "loc/iloc selection", "Using explicit .loc and .iloc selection helps avoid ambiguous assignment.",),
      makeQuestion("python-p-3", "What is the purpose of a multi-index?", "multiple-choice", "Represent hierarchical labels", "Multi-indexes allow more than one level of labels for rows or columns.", ["Represent hierarchical labels", "Display missing values", "Count categories", "Create JSON files"]),
      makeQuestion("python-p-4", "Each employee-month pair in a DataFrame has exactly one sales value. Which pandas method reshapes month values into columns without aggregating?", "multiple-choice", "pivot()", "pivot reshapes unique index-column pairs; pivot_table is needed when pairs have multiple values to aggregate.", ["pivot()", "pivot_table()", "melt()", "stack()"]),
      makeQuestion("python-p-5", "Which concept is essential for handling time series rolling summaries?", "multiple-choice", "Window operations", "Rolling windows compute values across a moving time period.", ["Window operations", "Pattern matching", "String slicing", "Memory leaks"]),
      makeQuestion("python-p-6", "Which method is often used to combine DataFrames by index when the key is already the index?", "multiple-choice", "join()", "join() combines DataFrames based on index or key alignment.", ["join()", "merge()", "concat()", "append()"]),
      makeQuestion("python-p-7", "What is the advantage of using .assign()?", "multiple-choice", "It creates new columns in a clear, chainable way", "assign keeps transformation steps readable and composable.", ["It creates new columns in a clear, chainable way", "It sorts values", "It reduces memory", "It exports CSV"]),
      makeQuestion("python-p-8", "Which method is used to convert to a NumPy array?", "fill-in-the-blank", ".to_numpy()", "to_numpy returns the data as a NumPy array.",),
      makeQuestion("python-p-9", "What is the main reason to use .copy() before mutation?", "multiple-choice", "Avoid accidentally modifying the original DataFrame", "copy keeps the original object safe from unintended edits.", ["Avoid accidentally modifying the original DataFrame", "Increase performance", "Reset the index", "Remove memory leaks"]),
      makeQuestion("python-p-10", "What does resample() commonly help with?", "multiple-choice", "Aggregating time series over time windows", "resample summarizes time series at different frequencies.", ["Aggregating time series over time windows", "Encrypting strings", "Exporting CSV files", "Formatting tables"]),
    ],
  },
  "data-cleaning": {
    beginner: [
      makeQuestion("clean-b-1", "Which step removes duplicate records?", "multiple-choice", "drop_duplicates()", "drop_duplicates removes repeated identical rows.", ["drop_duplicates()", "fillna()", "astype()", "pivot_table()"]),
      makeQuestion("clean-b-2", "A missing value is often called a", "fill-in-the-blank", "null", "Null or NaN values indicate missing data.",),
      makeQuestion("clean-b-3", "What is a common reason to standardize text values?", "multiple-choice", "To prevent inconsistent categories", "Standardization keeps categories meaningful and comparable.", ["To prevent inconsistent categories", "To reduce row count", "To sort columns", "To create indexes"]),
      makeQuestion("clean-b-4", "What does fillna() do?", "multiple-choice", "Fills missing values with a chosen value", "fillna replaces nulls with a default or computed value.", ["Fills missing values with a chosen value", "Deletes all rows", "Creates a new table", "Renames columns"]),
      makeQuestion("clean-b-5", "Which issue is most likely caused by mixed-case text values like 'NY' and 'ny'?", "multiple-choice", "Inconsistent categories", "Case differences create duplicate categories and poor grouping.", ["Inconsistent categories", "Missing rows", "All values are numeric", "No column names"]),
      makeQuestion("clean-b-6", "What is the purpose of trimming whitespace?", "multiple-choice", "Remove leading and trailing spaces", "Trimming whitespace makes text values cleaner and more consistent.", ["Remove leading and trailing spaces", "Create columns", "Sort rows", "Filter duplicates"]),
      makeQuestion("clean-b-7", "A value outside the expected range is called", "fill-in-the-blank", "an outlier", "Outliers are unusual values relative to the rest of the data.",),
      makeQuestion("clean-b-8", "Which method is often used to clean date strings into a consistent format?", "multiple-choice", "to_datetime()", "to_datetime normalizes date strings into a standard format.", ["to_datetime()", "value_counts()", "dropna()", "merge()"]),
      makeQuestion("clean-b-9", "Why is it useful to document cleaning rules?", "multiple-choice", "To make analysis reproducible", "Good documentation preserves traceability and quality.", ["To make analysis reproducible", "To hide values", "To reduce charts", "To remove duplicates"]),
      makeQuestion("clean-b-10", "Which method can be used to check duplicate rows before cleaning?", "multiple-choice", "duplicated()", "duplicated() flags repeated rows for review.", ["duplicated()", "sum()", "astype()", "head()"]),
    ],
    intermediate: [
      makeQuestion("clean-i-1", "What is the best practice when a dataset contains a mix of date formats?", "multiple-choice", "Normalize them to a consistent format", "Consistent dates improve sorting, filtering, and comparisons.", ["Normalize them to a consistent format", "Drop all dates", "Convert them to JSON", "Keep them as strings"]),
      makeQuestion("clean-i-2", "The process of identifying and fixing invalid values is called", "fill-in-the-blank", "data cleaning", "Data cleaning ensures values match expected business rules and quality standards.",),
      makeQuestion("clean-i-3", "Which method is often used to detect outliers?", "multiple-choice", "Z-score", "Z-scores measure how unusual a value is relative to the mean and std dev.", ["Z-score", "Concat", "GroupBy", "Dropna"]),
      makeQuestion("clean-i-4", "Why is it helpful to check value ranges during cleaning?", "multiple-choice", "To catch impossible values early", "Range validation flags errors before analysis begins.", ["To catch impossible values early", "To remove all nulls", "To create more columns", "To increase sample size"]),
      makeQuestion("clean-i-5", "Which data issue most often causes errors in group-by summaries?", "multiple-choice", "Inconsistent categories", "Categorical inconsistency splits one category into many labels.", ["Inconsistent categories", "Unsorted rows", "Extra charts", "Most columns are empty"]),
      makeQuestion("clean-i-6", "What is the purpose of validation rules?", "multiple-choice", "Ensure data conforms to expected rules", "Validation checks for acceptable formats and values.", ["Ensure data conforms to expected rules", "Remove all indexes", "Rename all columns", "Clean visuals"]),
      makeQuestion("clean-i-7", "What is the correct action when a field contains both numeric and text versions of the same value?", "fill-in-the-blank", "standardize the format", "Consistent formatting prevents mismatched categories and logic errors.",),
      makeQuestion("clean-i-8", "Which cleaning technique is often used for free-text fields?", "multiple-choice", "Lowercasing and trimming", "Text normalization reduces noise and inconsistent categories.", ["Lowercasing and trimming", "Pivoting", "Indexing", "Duplicating"]),
      makeQuestion("clean-i-9", "What is the common benefit of deduplicating rows before analysis?", "multiple-choice", "It reduces bias and repeated records", "Duplicate removal prevents inflated totals and miscounts.", ["It reduces bias and repeated records", "It increases missing values", "It removes the schema", "It increases the source file size"]),
      makeQuestion("clean-i-10", "Which approach helps preserve data lineage?", "multiple-choice", "Versioning and documentation of transformations", "Documented steps let you trace how data changed.", ["Versioning and documentation of transformations", "Ignoring the data dictionary", "Dropping source data", "Not naming columns"]),
    ],
    pro: [
      makeQuestion("clean-p-1", "Which rule is commonly used to keep only rows that meet expected data-quality conditions?", "multiple-choice", "A validation rule", "Validation rules enforce predetermined quality thresholds.", ["A validation rule", "A row limit", "A merge key", "An index"]),
      makeQuestion("clean-p-2", "Name the process of checking whether a field meets expected formats and ranges.", "fill-in-the-blank", "validation", "Validation ensures values are plausible, consistent, and compliant.",),
      makeQuestion("clean-p-3", "What is the main benefit of documenting transformation rules?", "multiple-choice", "Reproducibility and auditability", "Documentation makes the pipeline transparent and reproducible.", ["Reproducibility and auditability", "Faster visual design", "Less CPU usage", "More network traffic"]),
      makeQuestion("clean-p-4", "Customer IDs arrive with inconsistent casing, whitespace, and punctuation across two systems. What should happen before matching records?", "multiple-choice", "Standardize the key values using a consistent normalization rule", "Canonicalizing key values prevents formatting differences from creating false non-matches.", ["Standardize the key values using a consistent normalization rule", "Hash the raw values before changing them", "Deduplicate each source using every column", "Replace unmatched IDs with generated values"]),
      makeQuestion("clean-p-5", "Why are checksums or hash comparisons useful in data cleaning pipelines?", "multiple-choice", "They help verify data integrity across transformations", "Checks help ensure data is unchanged through the pipeline.", ["They help verify data integrity across transformations", "They create visual summaries", "They convert strings to numbers", "They remove outliers automatically"]),
      makeQuestion("clean-p-6", "What is a common reason to use schema validation?", "multiple-choice", "To prevent malformed records from entering analysis", "Schema checks reject rows outside expected structures or types.", ["To prevent malformed records from entering analysis", "To reduce code complexity", "To hide missing values", "To add charts"]),
      makeQuestion("clean-p-7", "What is the risk of not handling missing values explicitly?", "multiple-choice", "Biased results and broken aggregations", "Unmanaged nulls can distort summaries and decision-making.", ["Biased results and broken aggregations", "Lower chart quality", "Faster table loads", "More duplicates"]),
      makeQuestion("clean-p-8", "A robust pipeline often includes", "fill-in-the-blank", "audit logs", "Audit logs keep a record of changes and decisions in transformations.",),
      makeQuestion("clean-p-9", "Which method is valuable when comparing source and transformed datasets after cleaning?", "multiple-choice", "Row-level validation checks", "Row-level validation confirms the data integrity of transforms.", ["Row-level validation checks", "Random sorting", "Dropping indexes", "Setting all values to null"]),
      makeQuestion("clean-p-10", "What is a major final objective of data cleaning?", "multiple-choice", "Reliable data for informed decision-making", "Clean data supports trustworthy downstream analysis and reporting.", ["Reliable data for informed decision-making", "Faster application build time", "Less source documentation", "Lower storage costs only"]),
    ],
  },
  powerbi: {
    beginner: [
      makeQuestion("powerbi-b-1", "What is a measure in Power BI?", "multiple-choice", "A dynamic calculation used in visuals", "Measures evaluate in the current filter context.", ["A dynamic calculation used in visuals", "A raw table", "A static image", "A data source"]),
      makeQuestion("powerbi-b-2", "The field used to slice a visual by category is called a", "fill-in-the-blank", "dimension", "Dimensions are descriptive categories like region or date.",),
      makeQuestion("powerbi-b-3", "Which DAX function totals a column?", "multiple-choice", "SUM()", "SUM adds the values in a column.", ["SUM()", "MIN()", "AVERAGEX()", "RELATED()"]),
      makeQuestion("powerbi-b-4", "A relationship in Power BI is used to", "multiple-choice", "Link tables using a key", "Relationships allow tables to share context and be filtered together.", ["Link tables using a key", "Create a visual", "Delete columns", "Rename measures"]),
      makeQuestion("powerbi-b-5", "What does a slicer do?", "multiple-choice", "Filters the data shown in visuals", "Slicers let users control the filter context of the report.", ["Filters the data shown in visuals", "Adds a summary row", "Calculates a rank", "Imports a new table"]),
      makeQuestion("powerbi-b-6", "The type of field that holds numeric facts is commonly called a", "fill-in-the-blank", "fact", "Fact tables contain measurable values for analysis.",),
      makeQuestion("powerbi-b-7", "Which chart is typically used to compare values across categories?", "multiple-choice", "Bar chart", "Bar charts clearly compare category totals.", ["Bar chart", "Histogram", "Scatter plot", "Map"]),
      makeQuestion("powerbi-b-8", "What is the purpose of a visual-level filter?", "multiple-choice", "Restrict the data used by one visual", "Visual filters limit the scope to one endpoint in a report.", ["Restrict the data used by one visual", "Change table names", "Create a relationship", "Rename a measure"]),
      makeQuestion("powerbi-b-9", "Which DAX function returns the count of rows in a table?", "fill-in-the-blank", "COUNTROWS()", "COUNTROWS counts the rows in a table or filtered table.",),
      makeQuestion("powerbi-b-10", "A report page in Power BI is used to", "multiple-choice", "Display a set of visuals for analysis", "Pages group related visuals into a dashboard-like layout.", ["Display a set of visuals for analysis", "Create SQL code", "Edit source files", "Filter data before import"]),
    ],
    intermediate: [
      makeQuestion("powerbi-i-1", "Which DAX function changes the filter context for a calculation?", "multiple-choice", "CALCULATE()", "CALCULATE modifies the current filter context.", ["CALCULATE()", "SUM()", "MIN()", "COUNTROWS()"]),
      makeQuestion("powerbi-i-2", "The concept of filtering values based on the current page, visual, or slicer is called", "fill-in-the-blank", "filter context", "Filter context changes what rows are visible to a measure.",),
      makeQuestion("powerbi-i-3", "Which DAX function removes filters from a table or column?", "multiple-choice", "ALL()", "ALL clears filters for the specified subset.", ["ALL()", "SUM()", "DISTINCT()", "EARLIER()"]),
      makeQuestion("powerbi-i-4", "What is a common reason to create a calculated column?", "multiple-choice", "To add a row-level calculation", "Calculated columns are evaluated on each row.", ["To add a row-level calculation", "To sort files", "To hide data", "To rename a table"]),
      makeQuestion("powerbi-i-5", "Which DAX function returns the average of an expression over a table?", "multiple-choice", "AVERAGEX()", "AVERAGEX evaluates an expression for each row and then averages the results.", ["AVERAGEX()", "AVERAGE()", "MAXX()", "COUNTX()"]),
      makeQuestion("powerbi-i-6", "What is the purpose of a star schema?", "multiple-choice", "Simplify reporting with facts and dimensions", "Star schemas keep analytics models easier to read and query.", ["Simplify reporting with facts and dimensions", "Add more columns to a table", "Increase duplication", "Hide nulls"]),
      makeQuestion("powerbi-i-7", "What does RELATED() do?", "multiple-choice", "Returns a value from a related table", "RELATED follows a relationship to fetch the related value.", ["Returns a value from a related table", "Deletes a table", "Sorts columns", "Formats text"]),
      makeQuestion("powerbi-i-8", "Which DAX function is often used with a date table to compute year-over-year growth?", "fill-in-the-blank", "DATEADD()", "DATEADD shifts a date context by a given interval.",),
      makeQuestion("powerbi-i-9", "What is a measure's main strength?", "multiple-choice", "It updates with filters and context", "Measures adapt to the reporting context automatically.", ["It updates with filters and context", "It is stored as raw data", "It removes relationships", "It deletes columns"]),
      makeQuestion("powerbi-i-10", "A common pattern for dynamic reporting is to combine slicers with", "multiple-choice", "measures", "Measures respond to filtered context created by slicers.", ["measures", "raw CSV files", "index columns", "image assets"]),
    ],
    pro: [
      makeQuestion("powerbi-p-1", "What is the purpose of a star schema in a semantic model?", "multiple-choice", "Simplify reporting by separating facts and dimensions", "A star schema helps queries and business reporting stay efficient and intuitive.", ["Simplify reporting by separating facts and dimensions", "Add more rows to the fact table", "Convert charts to measures", "Make all columns text"]),
      makeQuestion("powerbi-p-2", "Which DAX function is commonly used to compare a row against the previous row in a sequence?", "fill-in-the-blank", "EARLIER()", "EARLIER captures the outer row context when needed.",),
      makeQuestion("powerbi-p-3", "What is the role of a relationship in Power BI?", "multiple-choice", "Link tables through keys so reports can analyze connected data", "Relationships allow related data to be filtered and aggregated together.", ["Link tables through keys so reports can analyze connected data", "Convert rows to text", "Delete duplicates", "Visualize columns"]),
      makeQuestion("powerbi-p-4", "A measure should show cumulative sales from the start of the year through the current date context. Which DAX function is designed for this calculation?", "multiple-choice", "TOTALYTD()", "TOTALYTD evaluates an expression year to date using the current date context.", ["TOTALYTD()", "SAMEPERIODLASTYEAR()", "DATEADD()", "DATESYTD()"]),
      makeQuestion("powerbi-p-5", "A slow report often points to issues with", "multiple-choice", "model design and filter complexity", "Complex model patterns and poor relationships often explain slow measures.", ["model design and filter complexity", "data source colors", "chart theme only", "table names"]),
      makeQuestion("powerbi-p-6", "What does USERELATIONSHIP() do?", "multiple-choice", "Selects an inactive relationship for a calculation", "It lets you choose a specific relationship in a DAX calculation.", ["Selects an inactive relationship for a calculation", "Deletes the relationship", "Creates a new data table", "Removes filters from the page"]),
      makeQuestion("powerbi-p-7", "Which DAX pattern is often used to build time intelligence?", "multiple-choice", "A date table plus DATEADD or TOTALYTD", "Date tables make advanced time intelligence calculations possible and readable.", ["A date table plus DATEADD or TOTALYTD", "A bar chart", "A CSV export", "A text slicer"]),
      makeQuestion("powerbi-p-8", "What is a common use of KEEPFILTERS()?", "multiple-choice", "Preserve user-applied filters during a calculation", "KEEPFILTERS maintains external filters while evaluating a calculation.", ["Preserve user-applied filters during a calculation", "Remove all filters", "Lock the model", "Rename insights"]),
      makeQuestion("powerbi-p-9", "The process of building reusable logic in Power BI is often written as", "fill-in-the-blank", "measures", "Measures encapsulate reusable analytics logic.",),
      makeQuestion("powerbi-p-10", "What is the benefit of a well-designed data model?", "multiple-choice", "Faster reporting and easier analysis", "A clean model reduces complexity and improves performance.", ["Faster reporting and easier analysis", "Lower model size only", "Ignore data quality", "Hide the source tables"]),
    ],
  },
} as const;

const additionalQuestionTemplates: Record<Track, Record<Level, QuizQuestion[]>> = {
  sql: {
    beginner: [
      makeQuestion("sql-b-11", "Which condition checks whether a value is missing in SQL?", "multiple-choice", "IS NULL", "NULL is checked with IS NULL rather than an equality comparison.", ["IS NULL", "= NULL", "MISSING()", "EMPTY"]),
      makeQuestion("sql-b-12", "What does COUNT(DISTINCT customer_id) return?", "multiple-choice", "The number of different non-null customer IDs", "DISTINCT removes repeated IDs before COUNT counts them.", ["The number of different non-null customer IDs", "The number of rows with a null ID", "The largest customer ID", "Every row including duplicates"]),
    ],
    intermediate: [
      makeQuestion("sql-i-11", "What is the key difference between UNION and UNION ALL?", "multiple-choice", "UNION removes duplicate rows; UNION ALL keeps them", "UNION applies duplicate removal while UNION ALL appends all rows.", ["UNION removes duplicate rows; UNION ALL keeps them", "UNION sorts by date; UNION ALL sorts by ID", "UNION joins columns; UNION ALL joins tables", "There is no difference"]),
      makeQuestion("sql-i-12", "Which SQL expression commonly returns the current date?", "multiple-choice", "CURRENT_DATE", "CURRENT_DATE returns the current date in SQL systems that support the standard expression.", ["CURRENT_DATE", "TODAY()", "DATE_NOW()", "GET_DAY()"]),
    ],
    pro: [
      makeQuestion("sql-p-11", "What does EXPLAIN commonly show for a query?", "multiple-choice", "The database execution plan", "An execution plan describes how the database intends to access and combine data.", ["The database execution plan", "The query result rows", "The table's full data history", "The SQL grammar rules"]),
      makeQuestion("sql-p-12", "What does ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW define?", "multiple-choice", "A window frame from the partition start through the current row", "This frame is commonly used for running totals and cumulative calculations.", ["A window frame from the partition start through the current row", "All rows after the current row", "Only the current row", "The first row of each table"]),
    ],
  },
  excel: {
    beginner: [
      makeQuestion("excel-b-11", "Which operator joins text values in a basic Excel formula?", "multiple-choice", "&", "The ampersand concatenates text values, such as A1&B1.", ["&", "%", "#", "^"]),
      makeQuestion("excel-b-12", "Which function rounds a number to a chosen number of digits?", "multiple-choice", "ROUND()", "ROUND(number, num_digits) rounds to the requested precision.", ["ROUND()", "COUNT()", "ABS()", "VALUE()"]),
    ],
    intermediate: [
      makeQuestion("excel-i-11", "Which function counts cells that satisfy more than one condition?", "multiple-choice", "COUNTIFS()", "COUNTIFS evaluates multiple criteria across one or more ranges.", ["COUNTIFS()", "COUNT()", "COUNTA()", "SUMPRODUCT()"]),
      makeQuestion("excel-i-12", "What can SUMPRODUCT do with corresponding values in two ranges?", "multiple-choice", "Multiply pairs of values and sum the products", "SUMPRODUCT multiplies corresponding array elements and then adds the results.", ["Multiply pairs of values and sum the products", "Sort both ranges alphabetically", "Return the first matching value", "Count blank cells only"]),
    ],
    pro: [
      makeQuestion("excel-p-11", "Which function names intermediate calculations inside a formula?", "multiple-choice", "LET()", "LET assigns names to values or calculations to make complex formulas easier to read.", ["LET()", "FIND()", "OFFSET()", "SUBTOTAL()"]),
      makeQuestion("excel-p-12", "What does the search mode in XLOOKUP allow you to control?", "multiple-choice", "The direction or method used to search the lookup array", "XLOOKUP can search from first to last, last to first, or use a binary search mode.", ["The direction or method used to search the lookup array", "The workbook calculation mode", "The number format of the result", "The sheet protection level"]),
    ],
  },
  powerbi: {
    beginner: [
      makeQuestion("powerbi-b-11", "What does relationship cardinality describe?", "multiple-choice", "How rows in one table relate to rows in another", "Cardinality includes patterns such as one-to-many and many-to-many.", ["How rows in one table relate to rows in another", "The number of colors in a visual", "The order of report pages", "The size of a data file"]),
      makeQuestion("powerbi-b-12", "What is Power Query primarily used for?", "multiple-choice", "Connecting to, shaping, and transforming data", "Power Query provides the data preparation and transformation workflow.", ["Connecting to, shaping, and transforming data", "Writing measures on report visuals", "Managing workspace permissions", "Designing page navigation buttons"]),
    ],
    intermediate: [
      makeQuestion("powerbi-i-11", "Which DAX function counts unique values in a column?", "multiple-choice", "DISTINCTCOUNT()", "DISTINCTCOUNT evaluates the number of unique values in the current context.", ["DISTINCTCOUNT()", "COUNTROWS()", "SUMX()", "VALUES()"]),
      makeQuestion("powerbi-i-12", "What does CALCULATE do to an expression?", "multiple-choice", "Evaluates it in a modified filter context", "CALCULATE changes or adds filters before evaluating the expression.", ["Evaluates it in a modified filter context", "Converts it to a calculated column", "Sorts the source table", "Changes the model relationship direction"]),
    ],
    pro: [
      makeQuestion("powerbi-p-11", "What is context transition in DAX?", "multiple-choice", "Converting row context into filter context", "CALCULATE can perform context transition when a row context is active.", ["Converting row context into filter context", "Converting a measure into a column", "Changing import mode to DirectQuery", "Removing every report filter"]),
      makeQuestion("powerbi-p-12", "What is a common use of TREATAS()?", "multiple-choice", "Apply values from one table as filters to columns in another table", "TREATAS transfers a set of values into filter context for specified target columns.", ["Apply values from one table as filters to columns in another table", "Create a physical relationship between tables", "Convert a measure to a calculated column", "Remove duplicate records during refresh"]),
    ],
  },
  python: {
    beginner: [
      makeQuestion("python-b-11", "Which pandas method shows column names, data types, and non-null counts?", "multiple-choice", "df.info()", "info() provides a compact structural summary of a DataFrame.", ["df.info()", "df.head()", "df.describe()", "df.sort_values()"]),
      makeQuestion("python-b-12", "What does df.isna().sum() usually calculate?", "multiple-choice", "The missing-value count for each column", "isna() marks missing values and sum() totals those markers by column by default.", ["The missing-value count for each column", "The total of all numeric values", "The number of duplicate columns", "The average of each column"]),
    ],
    intermediate: [
      makeQuestion("python-i-11", "Which merge option keeps every row from the left DataFrame?", "multiple-choice", "how='left'", "A left merge preserves all left-side rows and matches right-side data where available.", ["how='left'", "how='inner'", "how='cross'", "how='unique'"]),
      makeQuestion("python-i-12", "What does groupby(...).agg(...) commonly produce?", "multiple-choice", "Grouped summary values", "agg applies one or more aggregation functions within each group.", ["Grouped summary values", "A copy of the original index only", "A list of Python keywords", "A chart object"]),
    ],
    pro: [
      makeQuestion("python-p-11", "Why is vectorized pandas or NumPy code often preferred to a Python row loop?", "multiple-choice", "It applies operations to arrays efficiently and concisely", "Vectorized operations use optimized array computations and avoid much Python-level loop overhead.", ["It applies operations to arrays efficiently and concisely", "It always uses less memory", "It automatically fixes missing values", "It guarantees parallel execution"]),
      makeQuestion("python-p-12", "What is a useful property of GroupBy.transform()?", "multiple-choice", "It returns values aligned to the original rows", "transform returns group calculations broadcast back to the original row shape.", ["It returns values aligned to the original rows", "It always reduces each group to one row", "It permanently sorts the source DataFrame", "It removes the group key"]),
    ],
  },
  statistics: {
    beginner: [
      makeQuestion("stats-b-11", "A numerical summary calculated from a sample is called a", "fill-in-the-blank", "statistic", "A statistic describes a sample; a parameter describes a population.",),
      makeQuestion("stats-b-12", "Why use random sampling when selecting observations?", "multiple-choice", "To reduce systematic selection bias", "Random selection gives population members a known chance of inclusion.", ["To reduce systematic selection bias", "To guarantee a normal distribution", "To remove all outliers", "To ensure every sample has the same mean"]),
    ],
    intermediate: [
      makeQuestion("stats-i-11", "A Type I error occurs when you", "multiple-choice", "Reject a true null hypothesis", "A Type I error is a false positive under the null hypothesis.", ["Reject a true null hypothesis", "Fail to reject a false null hypothesis", "Use a sample instead of a population", "Calculate a confidence interval"]),
      makeQuestion("stats-i-12", "Which test is commonly used to compare measurements from the same subjects before and after an intervention?", "multiple-choice", "Paired t-test", "A paired t-test analyzes the within-subject differences between matched observations.", ["Paired t-test", "Independent samples t-test", "One-way ANOVA", "Chi-square goodness-of-fit test"]),
    ],
    pro: [
      makeQuestion("stats-p-11", "How does a bootstrap estimate uncertainty?", "multiple-choice", "By repeatedly resampling observations with replacement", "Bootstrap samples approximate the sampling distribution of a statistic.", ["By repeatedly resampling observations with replacement", "By removing every extreme value", "By dividing the sample into equal means", "By assuming the population variance is zero"]),
      makeQuestion("stats-p-12", "Why can testing many hypotheses increase false-positive risk?", "multiple-choice", "The chance of at least one false positive rises across repeated tests", "Multiple comparisons may require correction or a planned testing strategy.", ["The chance of at least one false positive rises across repeated tests", "Each test becomes less powerful automatically", "The sample mean stops being defined", "Confidence intervals become identical"]),
    ],
  },
  "data-cleaning": {
    beginner: [
      makeQuestion("clean-b-11", "What does a duplicate record represent?", "multiple-choice", "A repeated record for the same observation or entity", "Duplicates can inflate counts and totals if they are not identified.", ["A repeated record for the same observation or entity", "A row with a new category", "A value outside a numeric range", "A column with a new data type"]),
      makeQuestion("clean-b-12", "Which pandas method marks missing values as True?", "multiple-choice", "isna()", "isna() returns a Boolean mask for missing values.", ["isna()", "duplicated()", "astype()", "sort_values()"]),
    ],
    intermediate: [
      makeQuestion("clean-i-11", "Why might the median be used to impute a skewed numeric column?", "multiple-choice", "It is less affected by extreme values than the mean", "The median is a robust measure of central tendency for skewed distributions.", ["It is less affected by extreme values than the mean", "It removes every duplicate row", "It converts text into dates", "It guarantees no variance remains"]),
      makeQuestion("clean-i-12", "What does one-hot encoding do to a categorical field?", "multiple-choice", "Creates indicator columns for category values", "Indicator columns represent category membership numerically for modeling.", ["Creates indicator columns for category values", "Sorts categories by frequency", "Fills missing categories with the mean", "Combines all categories into one value"]),
    ],
    pro: [
      makeQuestion("clean-p-11", "A data transformation is idempotent when", "multiple-choice", "Applying it repeatedly produces the same result as applying it once", "Idempotence helps make reruns predictable and safer in production pipelines.", ["Applying it repeatedly produces the same result as applying it once", "It always increases the number of rows", "It replaces every null with zero", "It depends on a random seed"]),
      makeQuestion("clean-p-12", "What does data drift describe?", "multiple-choice", "A change in data distributions or properties over time", "Monitoring drift helps detect when production data differs from its expected baseline.", ["A change in data distributions or properties over time", "A one-time duplicate row", "A renamed database column", "A missing chart legend"]),
    ],
  },
};

for (const track of Object.keys(additionalQuestionTemplates) as Track[]) {
  for (const level of Object.keys(additionalQuestionTemplates[track]) as Level[]) {
    quizTemplates[track][level].push(...additionalQuestionTemplates[track][level]);
  }
}

export const quizBank = quizTemplates;
export const quizBankParsed = quizBankSchema.parse(quizBank);

export function getTrackOptions() {
  return Object.entries(trackDetails).map(([value, details]) => ({
    value: value as Track,
    label: details.label,
  }));
}

export function getTrackLevelQuestions(track: string, level: string) {
  const parsedTrack = trackSchema.safeParse(track);
  const parsedLevel = levelSchema.safeParse(level);

  if (!parsedTrack.success || !parsedLevel.success) {
    return [] as QuizQuestion[];
  }

  return quizBank[parsedTrack.data][parsedLevel.data];
}

export function getQuizQuestionPrompt(track: string, level: string, questionId: string) {
  return getTrackLevelQuestions(track, level).find((question) => question.id === questionId)?.prompt ?? null;
}

export function getTrackDisplayName(track: string) {
  const parsedTrack = trackSchema.safeParse(track);
  if (!parsedTrack.success) return "Unknown track";
  return trackDetails[parsedTrack.data].label;
}

export function getLevelDisplayName(level: string) {
  const parsedLevel = levelSchema.safeParse(level);
  if (!parsedLevel.success) return "Unknown level";
  return levelDetails[parsedLevel.data].label;
}
