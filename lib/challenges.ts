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
};

export const challenges: Challenge[] = [
  {
    id: "sales-cleanup",
    title: "Sales cleanup sprint",
    tool: "SQL",
    difficulty: "Beginner",
    duration: "15 min",
    scenario: "A weekly sales extract has arrived. Before reporting, confirm that rows are present, order IDs are unique, and every row has a valid sales amount.",
    goal: "Run the checks, inspect the records, and document a clean regional revenue summary.",
    language: "sql",
    starterCode: "-- Inspect the source rows\nSELECT * FROM sales ORDER BY id;\n\n-- Check for missing values\nSELECT COUNT(*) AS invalid_amounts\nFROM sales\nWHERE amount IS NULL OR amount < 0;",
    steps: [
      { title: "Inspect the source rows", detail: "Review all six records and identify the fields needed for the report." },
      { title: "Check for invalid amounts", detail: "Run the validation query and confirm there are no null or negative amounts." },
      { title: "Check order ID uniqueness", detail: "Group by id and confirm that no ID appears more than once." },
      { title: "Summarize cleaned revenue", detail: "Group valid sales by region and sort the totals from highest to lowest." },
    ],
  },
  {
    id: "sql-customer-segmentation",
    title: "Customer segmentation SQL",
    tool: "SQL",
    difficulty: "Intermediate",
    duration: "20 min",
    scenario: "The growth team needs a simple segment view before planning its next campaign. Use the sample order history to compare product demand and regional revenue.",
    goal: "Build a grouped result that can help the team prioritize its next segment for analysis.",
    language: "sql",
    starterCode: "SELECT\n  region,\n  product,\n  COUNT(*) AS orders,\n  ROUND(SUM(amount), 2) AS revenue\nFROM sales\nGROUP BY region, product\nORDER BY revenue DESC;",
    steps: [
      { title: "Choose segment dimensions", detail: "Use region and product as the available segment dimensions in this sample." },
      { title: "Aggregate orders and revenue", detail: "Count orders and sum sales for each region-product combination." },
      { title: "Rank the segments", detail: "Sort the query by revenue so the strongest segments appear first." },
      { title: "Compare the top segment", detail: "Use a second query or LIMIT clause to inspect the leading segment." },
    ],
  },
  {
    id: "spreadsheet-reconciliation",
    title: "Spreadsheet reconciliation",
    tool: "Excel",
    difficulty: "Beginner",
    duration: "15 min",
    scenario: "The finance team compared two reports and found mismatches in category totals. Reconcile the numbers, flag the missing rows, and confirm the corrected budget before the review.",
    goal: "Use lookup logic and comparison formulas to reconcile the two versions of the spreadsheet and highlight anomalies.",
    language: "python",
    starterCode: "budget = {\n    \"Marketing\": 12000,\n    \"Operations\": 8400,\n    \"Sales\": 16500,\n    \"Support\": 5400,\n}\nactual = {\n    \"Marketing\": 11850,\n    \"Operations\": 8900,\n    \"Sales\": 16500,\n    \"Support\": 5100,\n    \"HR\": 2200,\n}\nfor key in sorted(set(budget) | set(actual)):\n    variance = actual.get(key, 0) - budget.get(key, 0)\n    print(f\"{key}: {variance:+,.0f}\")",
    steps: [
      { title: "Compare the report categories", detail: "Identify which categories appear in one file but not the other." },
      { title: "Calculate variance by category", detail: "Subtract the budgeted value from the actual spend for each row." },
      { title: "Spot the missing rows", detail: "Flag the expense category that appears only in the actual file." },
      { title: "Summarize the corrected total", detail: "Confirm the final total after the reconciliation adjustments." },
    ],
  },
  {
    id: "powerbi-kpi-scorecard",
    title: "Executive KPI scorecard",
    tool: "Power BI / DAX",
    difficulty: "Intermediate",
    duration: "22 min",
    scenario: "Leadership needs a compact scorecard that blends revenue, order count, and target attainment into a single executive dashboard view.",
    goal: "Build the KPI logic, compare performance against the target, and surface the most important metric of the month.",
    language: "python",
    starterCode: "orders = [\n    {\"region\": \"North\", \"amount\": 1200, \"units\": 18},\n    {\"region\": \"South\", \"amount\": 450, \"units\": 10},\n    {\"region\": \"West\", \"amount\": 1640, \"units\": 22},\n    {\"region\": \"North\", \"amount\": 120, \"units\": 3},\n    {\"region\": \"South\", \"amount\": 980, \"units\": 16},\n    {\"region\": \"West\", \"amount\": 520, \"units\": 9},\n]\ntarget = 5000\ntotal_revenue = sum(row[\"amount\"] for row in orders)\ntotal_units = sum(row[\"units\"] for row in orders)\navg_order_value = total_revenue / len(orders)\nprint(f\"Revenue: ${total_revenue:,.2f}\")\nprint(f\"Units sold: {total_units}\")\nprint(f\"Average order value: ${avg_order_value:,.2f}\")\nprint(f\"Target attainment: {total_revenue / target:.1%}\")",
    steps: [
      { title: "Summarize the revenue metric", detail: "Add the revenue total and verify the correct result for the month." },
      { title: "Measure order intensity", detail: "Count the total units and use the monthly volume to assess operating scale." },
      { title: "Calculate the average order value", detail: "Divide revenue by the number of orders to compare with the business benchmark." },
      { title: "Compare against the target", detail: "State the attainment percentage and explain which KPI is the strongest signal for leadership." },
    ],
  },
  {
    id: "data-cleaning-triage",
    title: "Data quality triage",
    tool: "Data Cleaning",
    difficulty: "Intermediate",
    duration: "18 min",
    scenario: "A vendor export is full of duplicate rows, inconsistent casing, and missing values. Before the team can model it, you need to clean the dataset so the next step is trustworthy.",
    goal: "Normalize the fields, remove invalid records, and prepare a cleaned dataset that is safe for downstream analysis.",
    language: "python",
    starterCode: "records = [\n    {\"sku\": \"A-104\", \"category\": \"Audio\", \"on_hand\": 18},\n    {\"sku\": \"a-104\", \"category\": \"audio\", \"on_hand\": 18},\n    {\"sku\": \"B-228\", \"category\": \"Office\", \"on_hand\": None},\n    {\"sku\": \"C-019\", \"category\": \"Computer\", \"on_hand\": 6},\n    {\"sku\": \"C-019\", \"category\": \"Computer\", \"on_hand\": 6},\n]\ncleaned = []\nseen = set()\nfor row in records:\n    sku = row[\"sku\"].strip().upper()\n    if sku in seen:\n        continue\n    if row[\"on_hand\"] is None:\n        continue\n    cleaned.append({\"sku\": sku, \"category\": row[\"category\"].strip().title(), \"on_hand\": row[\"on_hand\"]})\n    seen.add(sku)\nprint(cleaned)",
    steps: [
      { title: "Normalize keys and values", detail: "Strip whitespace, standardize casing, and normalize repeated identifiers." },
      { title: "Handle null and duplicate rows", detail: "Remove rows with missing values and drop anything that is repeated after normalization." },
      { title: "Standardize categories", detail: "Use consistent title-casing for category names before the downstream report runs." },
      { title: "Review the cleaned output", detail: "Confirm the final record set is complete, deduplicated, and ready for modeling." },
    ],
  },
  {
    id: "a-b-test-significance",
    title: "A/B conversion check",
    tool: "Statistics",
    difficulty: "Pro",
    duration: "20 min",
    scenario: "Your marketing team wants to see whether the new landing page truly improved conversion. Before you greenlight it, you must compare the conversion rates and interpret the difference carefully.",
    goal: "Calculate the conversion rates, compare the uplift, and state whether the sample looks meaningfully different based on the observed difference.",
    language: "python",
    starterCode: "control = {\"visitors\": 1200, \"conversions\": 84}\nvariant = {\"visitors\": 1200, \"conversions\": 102}\ncontrol_rate = control[\"conversions\"] / control[\"visitors\"]\nvariant_rate = variant[\"conversions\"] / variant[\"visitors\"]\nuplift = variant_rate - control_rate\nprint(f\"Control conversion: {control_rate:.2%}\")\nprint(f\"Variant conversion: {variant_rate:.2%}\")\nprint(f\"Absolute uplift: {uplift:.2%}\")",
    steps: [
      { title: "Compute the control and variant rates", detail: "Divide conversions by total visitors for each page version." },
      { title: "Measure the uplift", detail: "Subtract the control conversion rate from the variant conversion rate to quantify the difference." },
      { title: "Interpret the delta", detail: "State whether the uplift looks material and what you would want to validate next." },
      { title: "Recommend next steps", detail: "Explain whether the team should proceed to a larger test or collect more evidence before deciding." },
    ],
  },
];
