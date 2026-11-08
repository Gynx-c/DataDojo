export interface RoadmapStep {
  id: string;
  title: string;
  description: string;
  group?: string;
}

export interface RoadmapStage {
  phase: 1 | 2 | 3;
  title: string;
  summary: string;
  steps: RoadmapStep[];
}

export interface ToolRoadmap {
  id: string;
  toolName: string;
  icon?: string;
  description: string;
  stages: RoadmapStage[];
}

const roadmapContentWithoutGroups: ToolRoadmap[] = [
  {
    id: "sql",
    toolName: "SQL",
    icon: "⌘",
    description: "Learn to query, combine, and analyze data stored in relational databases.",
    stages: [
      {
        phase: 1,
        title: "Getting Started with SQL",
        summary: "Learn how relational data is structured, then write queries that retrieve and summarize it safely.",
        steps: [
          { id: "sql-database", title: "What is a database?", description: "Understand tables, rows, columns, and relational structure." },
          { id: "sql-select-from", title: "SELECT and FROM", description: "Write your first query to retrieve columns from a table." },
          { id: "sql-where", title: "WHERE and filtering", description: "Filter rows with conditions and combine criteria with AND and OR." },
          { id: "sql-order-limit", title: "ORDER BY and LIMIT", description: "Sort results and control how many rows a query returns." },
          { id: "sql-aggregates", title: "Basic aggregate functions", description: "Summarize data with COUNT, SUM, AVG, MIN, and MAX." },
          { id: "sql-data-types", title: "Data types and values", description: "Recognize numeric, text, date, and boolean values and use compatible comparisons." },
          { id: "sql-null-values", title: "NULL and missing values", description: "Use IS NULL, IS NOT NULL, and COALESCE; understand why NULL is not equal to zero or an empty string." },
          { id: "sql-distinct-aliases", title: "DISTINCT and column aliases", description: "Remove duplicate result rows when appropriate and give calculated columns readable names." },
          { id: "sql-keys", title: "Primary and foreign keys", description: "Understand how keys identify records and connect rows across related tables." },
        ],
      },
      {
        phase: 2,
        title: "Combining and Grouping Data",
        summary: "Combine related tables, shape grouped results, and handle common analytical query patterns.",
        steps: [
          { id: "sql-group-having", title: "GROUP BY and HAVING", description: "Summarize rows into groups and filter aggregated results." },
          { id: "sql-inner-join", title: "INNER JOIN", description: "Combine rows that match across related tables." },
          { id: "sql-outer-joins", title: "LEFT and RIGHT JOIN", description: "Keep unmatched rows from one side of a relationship." },
          { id: "sql-subqueries", title: "Subqueries", description: "Nest queries to answer questions in multiple logical steps." },
          { id: "sql-case", title: "CASE statements", description: "Add conditional logic and categorize results within a query." },
          { id: "sql-union", title: "UNION and UNION ALL", description: "Append compatible result sets and understand when duplicate rows are retained." },
          { id: "sql-date-text-functions", title: "Date and text functions", description: "Extract date parts, standardize text, and build useful derived values." },
          { id: "sql-join-grain", title: "Join keys and result grain", description: "Check key uniqueness and row counts to avoid accidental row multiplication." },
          { id: "sql-transactions", title: "Transactions and safe changes", description: "Understand COMMIT and ROLLBACK and preview the scope of data changes before applying them." },
        ],
      },
      {
        phase: 3,
        title: "Advanced SQL",
        summary: "Build reliable analytical queries with advanced SQL, sound performance habits, and production-minded practices.",
        steps: [
          { id: "sql-window-functions", title: "Window functions", description: "Use ROW_NUMBER, RANK, LAG, and LEAD for row-aware analysis." },
          { id: "sql-ctes", title: "Common Table Expressions", description: "Organize multi-step queries into readable sections with WITH." },
          { id: "sql-optimization", title: "Query optimization", description: "Understand indexes and execution plans to improve query performance." },
          { id: "sql-multiple-joins", title: "Multiple JOIN strategies", description: "Combine three or more tables and reason about complex relationships." },
          { id: "sql-production", title: "Production-ready queries", description: "Structure, format, and comment queries for reliable team use." },
          { id: "sql-window-frames", title: "Window frames and running metrics", description: "Control the rows included in a window calculation for running totals and moving averages." },
          { id: "sql-views-temp-tables", title: "Views and temporary tables", description: "Choose reusable database views or temporary results for multi-step analysis." },
          { id: "sql-index-tradeoffs", title: "Index design and trade-offs", description: "Learn how indexes speed up selected lookups and add costs to storage and writes." },
          { id: "sql-data-quality", title: "Data quality checks", description: "Validate uniqueness, completeness, referential integrity, and expected value ranges." },
        ],
      },
    ],
  },
  {
    id: "excel",
    toolName: "Excel",
    icon: "▦",
    description: "Build core spreadsheet skills from basic formulas to automated dashboards.",
    stages: [
      {
        phase: 1,
        title: "Excel Fundamentals",
        summary: "Navigate workbooks, build accurate formulas, organize data, and present clear first-pass results.",
        steps: [
          { id: "excel-navigation", title: "Navigating a spreadsheet", description: "Work with cells, rows, columns, and basic formatting." },
          { id: "excel-formulas", title: "Basic formulas", description: "Use SUM, AVERAGE, COUNT, and understand relative versus absolute references." },
          { id: "excel-sort-filter", title: "Sorting and filtering data", description: "Organize records and focus on the rows you need." },
          { id: "excel-formatting", title: "Conditional formatting", description: "Highlight values and patterns using rule-based formatting." },
          { id: "excel-charts", title: "Basic charts", description: "Create bar, line, and pie charts to communicate simple comparisons." },
          { id: "excel-tables", title: "Excel Tables and structured references", description: "Turn a data range into a Table that expands automatically and supports readable formulas." },
          { id: "excel-cell-references", title: "Relative, absolute, and mixed references", description: "Use dollar signs to control how cell references change when formulas are copied." },
          { id: "excel-common-functions", title: "Text, date, and rounding functions", description: "Clean labels, work with dates, and control numeric precision with common functions." },
          { id: "excel-errors", title: "Formula errors and troubleshooting", description: "Recognize common errors such as #N/A and #VALUE! and trace their causes." },
        ],
      },
      {
        phase: 2,
        title: "Analysis Tools",
        summary: "Clean and reshape data, use flexible formulas, and summarize results with analysis tools.",
        steps: [
          { id: "excel-lookups", title: "VLOOKUP and XLOOKUP", description: "Find and return related values from a table." },
          { id: "excel-pivottables", title: "PivotTables", description: "Group and summarize larger tables without writing formulas for every result." },
          { id: "excel-if", title: "IF and nested IF statements", description: "Return different results based on one or more conditions." },
          { id: "excel-cleaning", title: "Data cleaning techniques", description: "Handle duplicates, text-to-columns, and inconsistent formatting." },
          { id: "excel-validation", title: "Named ranges and data validation", description: "Make formulas easier to read and guide consistent data entry." },
          { id: "excel-sumifs-countifs", title: "Conditional aggregation", description: "Use SUMIFS, COUNTIFS, and AVERAGEIFS to summarize records by multiple criteria." },
          { id: "excel-dynamic-arrays", title: "Dynamic array formulas", description: "Use functions such as FILTER, SORT, and UNIQUE to create automatically resizing results." },
          { id: "excel-pivot-slicers", title: "PivotTable analysis and slicers", description: "Group, filter, and compare categories interactively with PivotTables." },
          { id: "excel-what-if", title: "What-if analysis", description: "Use Goal Seek and scenario tools to explore how changing assumptions affects outcomes." },
        ],
      },
      {
        phase: 3,
        title: "Advanced Excel",
        summary: "Build maintainable analytical workbooks with reusable transformations, advanced formulas, and automation.",
        steps: [
          { id: "excel-power-query", title: "Power Query", description: "Import, clean, and transform data at scale." },
          { id: "excel-advanced-formulas", title: "Advanced formulas", description: "Apply INDEX/MATCH, array formulas, and SUMPRODUCT." },
          { id: "excel-pivot-calculations", title: "PivotTables with calculated fields", description: "Extend pivot summaries with custom calculations." },
          { id: "excel-vba", title: "Macros and basic VBA", description: "Automate repeated tasks with recorded macros and introductory VBA." },
          { id: "excel-dashboards", title: "Dashboard building", description: "Combine charts, slicers, and PivotTables into a useful dashboard." },
          { id: "excel-power-pivot", title: "Data Model and Power Pivot", description: "Relate multiple tables and create measures for larger analytical models." },
          { id: "excel-lambda", title: "Reusable formulas with LAMBDA", description: "Package repeated formula logic into named functions for easier maintenance." },
          { id: "excel-audit-models", title: "Auditing and model controls", description: "Trace dependencies, test assumptions, and add checks that reveal broken outputs." },
          { id: "excel-accessibility-sharing", title: "Accessible, shareable workbooks", description: "Use clear labels, restrained visuals, and collaboration practices to make reports easier to use." },
        ],
      },
    ],
  },
  {
    id: "python",
    toolName: "Python",
    icon: "Py",
    description: "Build a practical Python toolkit for cleaning, analyzing, and communicating data.",
    stages: [
      {
        phase: 1,
        title: "Python Foundations",
        summary: "Learn the language basics and write small, clear programs for everyday data tasks.",
        steps: [
          { id: "python-setup", title: "Interpreter and environment", description: "Run Python code in an editor or notebook and understand how scripts are executed." },
          { id: "python-values-types", title: "Values and data types", description: "Work with numbers, strings, booleans, None, and convert between common types." },
          { id: "python-collections", title: "Lists, tuples, and dictionaries", description: "Choose useful collection types to store rows, sequences, and keyed records." },
          { id: "python-conditions", title: "Conditions and comparisons", description: "Use comparisons and if/elif/else branches to express decisions." },
          { id: "python-loops", title: "Loops and iteration", description: "Process collections with for loops and understand when while loops are useful." },
          { id: "python-functions", title: "Functions and scope", description: "Write reusable functions with parameters, return values, and clear responsibilities." },
          { id: "python-comprehensions", title: "Comprehensions", description: "Create and filter collections concisely while keeping transformations readable." },
          { id: "python-errors", title: "Errors and exceptions", description: "Read tracebacks, anticipate common errors, and handle expected failures explicitly." },
          { id: "python-modules", title: "Modules and imports", description: "Organize code into modules and import standard-library functionality when appropriate." },
        ],
      },
      {
        phase: 2,
        title: "Working with Data",
        summary: "Use Python's data ecosystem to load, inspect, clean, and summarize real datasets.",
        steps: [
          { id: "python-files", title: "Files and paths", description: "Read and write local files safely, including CSV and JSON data." },
          { id: "python-environments", title: "Packages and virtual environments", description: "Install dependencies in isolated environments and record project requirements." },
          { id: "python-numpy", title: "NumPy arrays", description: "Represent numeric data as arrays and use vectorized operations for efficient calculations." },
          { id: "python-pandas-load", title: "Load and inspect tabular data", description: "Read CSV or spreadsheet data into pandas and inspect columns, types, and summary statistics." },
          { id: "python-pandas-select", title: "Select and filter rows", description: "Choose columns, filter records, sort values, and use index-aware selection." },
          { id: "python-pandas-clean", title: "Clean and transform data", description: "Handle missing values, duplicates, inconsistent types, and derived columns." },
          { id: "python-pandas-group", title: "Group and aggregate", description: "Summarize records by category and combine related tables with merges." },
          { id: "python-dates", title: "Dates and time series", description: "Parse timestamps, extract calendar features, and resample time-based data." },
          { id: "python-visualization", title: "Visualize data", description: "Create appropriate charts and label them so patterns and comparisons are easy to interpret." },
        ],
      },
      {
        phase: 3,
        title: "Reliable Analytical Workflows",
        summary: "Turn analysis into reproducible, tested, and shareable Python work.",
        steps: [
          { id: "python-statistics", title: "Statistical analysis", description: "Apply descriptive statistics and compare groups while checking assumptions and uncertainty." },
          { id: "python-apis", title: "APIs and external data", description: "Request data from web APIs, inspect responses, and handle pagination and failures." },
          { id: "python-automation", title: "Automate recurring tasks", description: "Build scripts that repeat data collection, validation, and report preparation reliably." },
          { id: "python-data-structures", title: "Data structures and algorithmic thinking", description: "Choose suitable structures and reason about the cost of common operations." },
          { id: "python-oop", title: "Classes and object-oriented design", description: "Use classes when they make related state and behavior easier to organize and maintain." },
          { id: "python-testing", title: "Testing analytical code", description: "Write focused tests for transformations and validate results against known examples." },
          { id: "python-git", title: "Version control with Git", description: "Track changes, use branches, and keep analysis work reviewable and recoverable." },
          { id: "python-performance", title: "Performance and profiling", description: "Measure slow operations before optimizing and use vectorized or streaming approaches when appropriate." },
          { id: "python-reproducibility", title: "Reproducible project delivery", description: "Document setup, inputs, assumptions, and outputs so another analyst can rerun the work." },
        ],
      },
    ],
  },
  {
    id: "power-bi",
    toolName: "Power BI",
    icon: "▥",
    description: "Go from loading your first dataset to building advanced, optimized BI dashboards.",
    stages: [
      {
        phase: 1,
        title: "Getting Started with Power BI",
        summary: "Connect to data, learn the workspace, and create clear reports with basic interactions.",
        steps: [
          { id: "powerbi-load-data", title: "Loading data into Power BI", description: "Import data from Excel, CSV files, and databases." },
          { id: "powerbi-interface", title: "The Power BI interface", description: "Understand Report, Data, and Model views." },
          { id: "powerbi-visualizations", title: "Basic visualizations", description: "Build bar charts, line charts, and tables." },
          { id: "powerbi-filters", title: "Filters and slicers", description: "Let report readers focus on the data that matters to them." },
          { id: "powerbi-publish", title: "Publishing a basic report", description: "Prepare and publish a simple report for sharing." },
          { id: "powerbi-data-types", title: "Data types and column quality", description: "Check data types, errors, and nulls before building visuals." },
          { id: "powerbi-visual-selection", title: "Choosing the right visual", description: "Match comparisons, trends, and distributions to appropriate chart types." },
          { id: "powerbi-report-layout", title: "Report layout and accessibility", description: "Use visual hierarchy, titles, contrast, and alt text to make reports easier to understand." },
          { id: "powerbi-service-workspaces", title: "Workspaces and the Power BI Service", description: "Understand where published content lives and how reports and semantic models are organized." },
        ],
      },
      {
        phase: 2,
        title: "Modeling and DAX",
        summary: "Build a reliable semantic model, prepare data efficiently, and write measures for interactive analysis.",
        steps: [
          { id: "powerbi-modeling", title: "Data modeling basics", description: "Work with relationships, keys, and star schemas." },
          { id: "powerbi-dax-intro", title: "Introduction to DAX", description: "Create your first measures and calculated columns." },
          { id: "powerbi-dax-functions", title: "Common DAX functions", description: "Practice SUM, CALCULATE, FILTER, and RELATED." },
          { id: "powerbi-power-query", title: "Power Query in Power BI", description: "Shape and prepare data before loading it into the model." },
          { id: "powerbi-interactive", title: "Building interactive dashboards", description: "Combine visuals, slicers, and drill-throughs." },
          { id: "powerbi-filter-context", title: "Row context and filter context", description: "Understand how the current row and report filters affect DAX calculations." },
          { id: "powerbi-date-table", title: "Date tables and calendar relationships", description: "Create a continuous calendar table and relate it correctly to fact data." },
          { id: "powerbi-model-direction", title: "Relationship direction and cardinality", description: "Choose relationship settings carefully and identify ambiguous filter paths." },
          { id: "powerbi-bookmarks-tooltips", title: "Bookmarks and report tooltips", description: "Add guided navigation and contextual detail without overcrowding report pages." },
        ],
      },
      {
        phase: 3,
        title: "Advanced Power BI",
        summary: "Optimize DAX, data models, refresh, security, and deployment for robust BI solutions.",
        steps: [
          { id: "powerbi-time-intelligence", title: "Time intelligence DAX", description: "Build year-over-year, running-total, and period-comparison calculations." },
          { id: "powerbi-advanced-modeling", title: "Advanced data modeling", description: "Handle many-to-many relationships and complex schemas." },
          { id: "powerbi-performance", title: "Performance optimization", description: "Improve model size and report load times." },
          { id: "powerbi-security", title: "Row-level security", description: "Restrict report data so users only see the appropriate rows." },
          { id: "powerbi-m-language", title: "Advanced Power Query and M", description: "Write custom transformations using the M language." },
          { id: "powerbi-dax-optimization", title: "DAX performance patterns", description: "Reduce expensive iterators and repeated calculations; inspect query plans and timings." },
          { id: "powerbi-incremental-refresh", title: "Refresh strategies and incremental refresh", description: "Plan refresh windows and process large datasets efficiently where supported." },
          { id: "powerbi-deployment", title: "Deployment pipelines and environments", description: "Promote content between development, test, and production with configuration checks." },
          { id: "powerbi-governance", title: "Governance and semantic model design", description: "Apply naming standards, certified models, sensitivity labels, and controlled sharing." },
        ],
      },
    ],
  },
];

const topicGroups: Record<string, [string, string, string]> = {
  "sql:1": ["Relational data and querying", "Filtering, sorting, and summaries", "Values, keys, and result quality"],
  "sql:2": ["Grouping and joins", "Composing result sets", "Analytical patterns and safe changes"],
  "sql:3": ["Advanced query techniques", "Complex analysis and performance", "Reusable and reliable SQL"],
  "excel:1": ["Workbook and formula basics", "Organizing and presenting data", "Formula fluency and troubleshooting"],
  "excel:2": ["Lookups and conditional calculations", "Data preparation and validation", "Interactive summaries and scenarios"],
  "excel:3": ["Advanced data preparation and calculations", "Automation, modeling, and dashboards", "Reusable and reliable workbooks"],
  "python:1": ["Runtime and core data types", "Control flow and reusable logic", "Errors and code organization"],
  "python:2": ["Loading and representing data", "Selecting and preparing records", "Summarizing and communicating data"],
  "python:3": ["Analysis and integration", "Software practices for analysts", "Efficient and reproducible delivery"],
  "power-bi:1": ["Connecting to and exploring data", "Building reports and interactions", "Report design and publishing"],
  "power-bi:2": ["Semantic model foundations", "DAX measures and context", "Transformation and report experience"],
  "power-bi:3": ["Advanced analysis and modeling", "Performance and data preparation", "Security, deployment, and governance"],
};

export const roadmapContent: ToolRoadmap[] = roadmapContentWithoutGroups.map((roadmap) => ({
  ...roadmap,
  stages: roadmap.stages.map((stage) => {
    const groups = topicGroups[`${roadmap.id}:${stage.phase}`];
    return {
      ...stage,
      steps: stage.steps.map((step, index) => ({
        ...step,
        group: groups[Math.min(Math.floor(index / 3), groups.length - 1)],
      })),
    };
  }),
}));
