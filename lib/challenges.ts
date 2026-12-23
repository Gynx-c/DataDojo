export type ChallengeSubmissionKind =
  | "sql"
  | "python"
  | "dax"
  | "formula"
  | "free_text"
  | "checklist";

export type Challenge = {
  id: string;
  title: string;
  tool: string;
  difficulty: string;
  duration: string;
  scenario: string;
  goal: string;
  steps: Array<{ title: string; detail: string }>;
  language: "sql" | "python";
  starterCode: string;
  /** Version of the prompt/dataset/expected output attempts are judged against. */
  version: number;
  submissionKind: ChallengeSubmissionKind;
  submissionPrompt: string;
  submissionPlaceholder: string;
};

export const challenges: Challenge[] = [
  {
    id: "sales-cleanup",
    version: 1,
    submissionKind: "sql",
    submissionPrompt: "Submit your final SQL query. It should return one row per region with the region's total valid sales, highest total first.",
    submissionPlaceholder: "SELECT region, SUM(amount) AS total_sales\nFROM sales\nWHERE ...\nGROUP BY region\nORDER BY total_sales DESC;",
    title: "Sales cleanup sprint",
    tool: "SQL",
    difficulty: "Beginner",
    duration: "15 min",
    scenario: "You’ve received this week’s sales data. Before sharing a report, check that it has records, each order ID is unique, and every sales amount is valid.",
    goal: "Check the data and create a clear summary of sales by region.",
    language: "sql",
    starterCode: "-- Inspect the source rows\nSELECT * FROM sales ORDER BY id;\n\n-- Check for missing values\nSELECT COUNT(*) AS invalid_amounts\nFROM sales\nWHERE amount IS NULL OR amount < 0;",
    steps: [
      { title: "Look over the sales data", detail: "Review the six records and find the fields you need for the report." },
      { title: "Check sales amounts", detail: "Find any missing or negative amounts that could make the report wrong." },
      { title: "Check for repeated order IDs", detail: "Make sure each order ID appears only once." },
      { title: "Add up sales by region", detail: "Group valid sales by region and show the highest total first." },
    ],
  },
  {
    id: "sql-customer-segmentation",
    version: 1,
    submissionKind: "sql",
    submissionPrompt: "Submit your final SQL query. It should return region, product, order count, and revenue for each group, sorted by revenue from highest to lowest.",
    submissionPlaceholder: "SELECT region, product, COUNT(*) AS orders, SUM(amount) AS revenue\nFROM sales\nGROUP BY region, product\nORDER BY revenue DESC;",
    title: "Customer segmentation SQL",
    tool: "SQL",
    difficulty: "Intermediate",
    duration: "20 min",
    scenario: "The growth team wants to compare products and regions before planning its next campaign. Use the sample orders to see where demand and sales are highest.",
    goal: "Summarize orders and sales by product and region to help the team choose what to explore next.",
    language: "sql",
    starterCode: "SELECT\n  region,\n  product,\n  COUNT(*) AS orders,\n  ROUND(SUM(amount), 2) AS revenue\nFROM sales\nGROUP BY region, product\nORDER BY revenue DESC;",
    steps: [
      { title: "Choose what to compare", detail: "Use region and product to split the orders into useful groups." },
      { title: "Count orders and add up sales", detail: "For each product and region, count the orders and total the sales." },
      { title: "Sort the groups by sales", detail: "Put the groups with the highest sales at the top." },
      { title: "Look at the top group", detail: "Show the leading group on its own and check its results." },
    ],
  },
  {
    id: "spreadsheet-reconciliation",
    version: 1,
    submissionKind: "python",
    submissionPrompt: "Submit your Python code. Print the variance (actual minus budget) for every category, and make the category that only appears in the actual report easy to spot.",
    submissionPlaceholder: "# Compare budget and actual, then print each category's variance\n...",
    title: "Spreadsheet reconciliation",
    tool: "Excel",
    difficulty: "Beginner",
    duration: "15 min",
    scenario: "Two finance reports show different totals for some categories. Compare them, find missing entries, and check the corrected budget before the review.",
    goal: "Compare the two reports, find differences, and explain what changed.",
    language: "python",
    starterCode: "budget = {\n    \"Marketing\": 12000,\n    \"Operations\": 8400,\n    \"Sales\": 16500,\n    \"Support\": 5400,\n}\nactual = {\n    \"Marketing\": 11850,\n    \"Operations\": 8900,\n    \"Sales\": 16500,\n    \"Support\": 5100,\n    \"HR\": 2200,\n}\nfor key in sorted(set(budget) | set(actual)):\n    variance = actual.get(key, 0) - budget.get(key, 0)\n    print(f\"{key}: {variance:+,.0f}\")",
    steps: [
      { title: "Compare the categories", detail: "Find categories that appear in one report but not the other." },
      { title: "Find the difference for each category", detail: "Subtract the budget from the actual spend to see how much each one changed." },
      { title: "Find missing entries", detail: "Flag the category that appears only in the actual report." },
      { title: "Check the updated total", detail: "Add up the corrected amounts and confirm the final total." },
    ],
  },
  {
    id: "powerbi-kpi-scorecard",
    version: 1,
    submissionKind: "dax",
    submissionPrompt: "Submit your DAX measures for total revenue, units sold, average order value, and target attainment. Include the calculated KPI values and one sentence on the number that matters most.",
    submissionPlaceholder: "Total Revenue = SUM(Orders[Amount])\nUnits Sold = ...\nAverage Order Value = ...\nTarget Attainment = ...\n\nKPI values: ...\nWhat matters most: ...",
    title: "Executive KPI scorecard",
    tool: "Power BI / DAX",
    difficulty: "Intermediate",
    duration: "22 min",
    scenario: "Leaders need a quick view of sales, order volume, and progress toward the monthly target.",
    goal: "Calculate the key numbers, compare sales with the target, and explain what matters most.",
    language: "python",
    starterCode: "orders = [\n    {\"region\": \"North\", \"amount\": 1200, \"units\": 18},\n    {\"region\": \"South\", \"amount\": 450, \"units\": 10},\n    {\"region\": \"West\", \"amount\": 1640, \"units\": 22},\n    {\"region\": \"North\", \"amount\": 120, \"units\": 3},\n    {\"region\": \"South\", \"amount\": 980, \"units\": 16},\n    {\"region\": \"West\", \"amount\": 520, \"units\": 9},\n]\ntarget = 5000\ntotal_revenue = sum(row[\"amount\"] for row in orders)\ntotal_units = sum(row[\"units\"] for row in orders)\navg_order_value = total_revenue / len(orders)\nprint(f\"Revenue: ${total_revenue:,.2f}\")\nprint(f\"Units sold: {total_units}\")\nprint(f\"Average order value: ${avg_order_value:,.2f}\")\nprint(f\"Target attainment: {total_revenue / target:.1%}\")",
    steps: [
      { title: "Add up sales", detail: "Calculate the total sales and check that the monthly figure is correct." },
      { title: "Count the units sold", detail: "Find the total number of units sold to understand how much the business moved." },
      { title: "Find the average sale", detail: "Divide total sales by the number of orders to see the average order value." },
      { title: "Compare sales with the target", detail: "Show how much of the target was reached and explain the most useful number for leaders." },
    ],
  },
  {
    id: "data-cleaning-triage",
    version: 1,
    submissionKind: "python",
    submissionPrompt: "Submit your Python code. Print the cleaned records after normalising IDs and categories and removing missing or repeated rows.",
    submissionPlaceholder: "# Clean the records, then print the cleaned list\n...",
    title: "Data quality triage",
    tool: "Data Cleaning",
    difficulty: "Intermediate",
    duration: "18 min",
    scenario: "A supplier’s file has repeated rows, inconsistent capitalization, and missing values. Clean it before anyone uses it for analysis.",
    goal: "Fix inconsistent values, remove repeated records, and check that the cleaned data is ready to use.",
    language: "python",
    starterCode: "records = [\n    {\"sku\": \"A-104\", \"category\": \"Audio\", \"on_hand\": 18},\n    {\"sku\": \"a-104\", \"category\": \"audio\", \"on_hand\": 18},\n    {\"sku\": \"B-228\", \"category\": \"Office\", \"on_hand\": None},\n    {\"sku\": \"C-019\", \"category\": \"Computer\", \"on_hand\": 6},\n    {\"sku\": \"C-019\", \"category\": \"Computer\", \"on_hand\": 6},\n]\ncleaned = []\nseen = set()\nfor row in records:\n    sku = row[\"sku\"].strip().upper()\n    if sku in seen:\n        continue\n    if row[\"on_hand\"] is None:\n        continue\n    cleaned.append({\"sku\": sku, \"category\": row[\"category\"].strip().title(), \"on_hand\": row[\"on_hand\"]})\n    seen.add(sku)\nprint(cleaned)",
    steps: [
      { title: "Make values consistent", detail: "Remove extra spaces and use the same capitalization for matching IDs and values." },
      { title: "Handle missing and repeated rows", detail: "Find records with missing values and remove rows that repeat after cleanup." },
      { title: "Use consistent category names", detail: "Give category names the same capitalization so they are grouped together." },
      { title: "Check the cleaned data", detail: "Make sure the remaining records are complete, consistent, and not repeated." },
    ],
  },
  {
    id: "a-b-test-significance",
    version: 1,
    submissionKind: "free_text",
    submissionPrompt: "Submit both conversion rates, the absolute uplift, and your interpretation: what changed, how certain you are, and what the team should do next.",
    submissionPlaceholder: "Control conversion: ...\nVariant conversion: ...\nAbsolute uplift: ...\nInterpretation: ...\nNext step: ...",
    title: "A/B conversion check",
    tool: "Statistics",
    difficulty: "Advanced",
    duration: "20 min",
    scenario: "The marketing team wants to know whether a new landing page led more visitors to sign up. Compare the two versions and be careful not to overstate what the sample shows.",
    goal: "Calculate each page’s conversion rate, compare them, and explain what the results do and do not tell you.",
    language: "python",
    starterCode: "control = {\"visitors\": 1200, \"conversions\": 84}\nvariant = {\"visitors\": 1200, \"conversions\": 102}\ncontrol_rate = control[\"conversions\"] / control[\"visitors\"]\nvariant_rate = variant[\"conversions\"] / variant[\"visitors\"]\nuplift = variant_rate - control_rate\nprint(f\"Control conversion: {control_rate:.2%}\")\nprint(f\"Variant conversion: {variant_rate:.2%}\")\nprint(f\"Absolute uplift: {uplift:.2%}\")",
    steps: [
      { title: "Calculate each conversion rate", detail: "For each page, divide the number of sign-ups by the number of visitors." },
      { title: "Compare the rates", detail: "Subtract the old page’s rate from the new page’s rate to find the difference." },
      { title: "Explain what changed", detail: "Describe how large the difference is and what you would want to check next." },
      { title: "Suggest what to do next", detail: "Say whether the team should run a larger test or gather more evidence before deciding." },
    ],
  },
];
