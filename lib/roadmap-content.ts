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
          { id: "sql-database", title: "What is a database?", description: "Think of a database as organized information: tables hold records in rows, with details stored in columns." },
          { id: "sql-select-from", title: "SELECT and FROM", description: "Choose which columns to see and which table to get them from." },
          { id: "sql-where", title: "WHERE and filtering", description: "Show only the rows that match your conditions. Use AND when every condition must match and OR when any one can match." },
          { id: "sql-order-limit", title: "ORDER BY and LIMIT", description: "Put results in the order you want, then choose how many rows to show." },
          { id: "sql-aggregates", title: "Basic aggregate functions", description: "Quickly count records or calculate a total, average, smallest value, or largest value." },
          { id: "sql-data-types", title: "Data types and values", description: "Learn how databases store numbers, words, dates, and true-or-false values so you can compare them correctly." },
          { id: "sql-null-values", title: "NULL and missing values", description: "Find records with missing information and handle it carefully; NULL means “unknown,” not zero or blank." },
          { id: "sql-distinct-aliases", title: "DISTINCT and column aliases", description: "Remove repeated results when needed and give columns clear, easy-to-read names." },
          { id: "sql-keys", title: "Primary and foreign keys", description: "See how unique IDs identify records and connect information in different tables." },
        ],
      },
      {
        phase: 2,
        title: "Combining and Grouping Data",
        summary: "Combine related tables, shape grouped results, and handle common analytical query patterns.",
        steps: [
          { id: "sql-group-having", title: "GROUP BY and HAVING", description: "Collect similar rows into groups, calculate a summary for each group, and filter those summaries." },
          { id: "sql-inner-join", title: "INNER JOIN", description: "Bring together records from two tables when their matching values line up." },
          { id: "sql-outer-joins", title: "LEFT and RIGHT JOIN", description: "Keep every record from one table, even when there is no matching record in the other." },
          { id: "sql-subqueries", title: "Subqueries", description: "Use the result of one query inside another to work through a question step by step." },
          { id: "sql-case", title: "CASE statements", description: "Set up if-this-then-that rules to label or calculate results in your query." },
          { id: "sql-union", title: "UNION and UNION ALL", description: "Stack results from similar queries into one list, with or without removing repeated rows." },
          { id: "sql-date-text-functions", title: "Date and text functions", description: "Pull useful details from dates and tidy or reshape text while your query runs." },
          { id: "sql-join-grain", title: "Join keys and result grain", description: "Check that table matches do not create extra rows or inflate your totals." },
          { id: "sql-transactions", title: "Transactions and safe changes", description: "Group database changes so you can save them when correct or undo them if something goes wrong." },
        ],
      },
      {
        phase: 3,
        title: "Advanced SQL",
        summary: "Build reliable analytical queries with advanced SQL, sound performance habits, and production-minded practices.",
        steps: [
          { id: "sql-window-functions", title: "Window functions", description: "Compare each row with its neighbors or rank it within a group without collapsing the rows into one summary." },
          { id: "sql-ctes", title: "Common Table Expressions", description: "Break a long query into named, readable steps using WITH." },
          { id: "sql-optimization", title: "Query optimization", description: "Use database clues such as execution plans and indexes to find ways to make slow queries faster." },
          { id: "sql-multiple-joins", title: "Multiple JOIN strategies", description: "Connect several tables in one query and check how each join affects the results." },
          { id: "sql-production", title: "Production-ready queries", description: "Write queries that teammates can understand, review, and safely reuse." },
          { id: "sql-window-frames", title: "Window frames and running metrics", description: "Choose which nearby rows count in a calculation, such as a running total or moving average." },
          { id: "sql-views-temp-tables", title: "Views and temporary tables", description: "Save a useful query for reuse, or create a short-lived result to help with a multi-step analysis." },
          { id: "sql-index-tradeoffs", title: "Index design and trade-offs", description: "Learn when an index can speed up searches and why too many indexes can slow down updates and use more space." },
          { id: "sql-data-quality", title: "Data quality checks", description: "Check that key values are unique, required fields are filled in, and values fall within expected ranges." },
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
          { id: "excel-navigation", title: "Navigating a spreadsheet", description: "Find your way around a workbook and see how cells, rows, and columns organize information." },
          { id: "excel-formulas", title: "Basic formulas", description: "Calculate totals, averages, and counts, and learn how cell references behave when you copy a formula." },
          { id: "excel-sort-filter", title: "Sorting and filtering data", description: "Put records in a useful order or temporarily show only the rows you want to inspect." },
          { id: "excel-formatting", title: "Conditional formatting", description: "Use colors or icons to make important values and patterns stand out automatically." },
          { id: "excel-charts", title: "Basic charts", description: "Turn numbers into simple charts that make comparisons and changes easier to see." },
          { id: "excel-tables", title: "Excel Tables and structured references", description: "Turn a data range into a table that grows with new rows and makes formulas easier to follow." },
          { id: "excel-cell-references", title: "Relative, absolute, and mixed references", description: "Control which parts of a cell reference move when you copy a formula to another cell." },
          { id: "excel-common-functions", title: "Text, date, and rounding functions", description: "Tidy text, work with dates, and round numbers using common spreadsheet functions." },
          { id: "excel-errors", title: "Formula errors and troubleshooting", description: "Recognize common formula error messages and trace them back to the cell or value causing the problem." },
        ],
      },
      {
        phase: 2,
        title: "Analysis Tools",
        summary: "Clean and reshape data, use flexible formulas, and summarize results with analysis tools.",
        steps: [
          { id: "excel-lookups", title: "VLOOKUP and XLOOKUP", description: "Find a value in one list and bring back related information from another column." },
          { id: "excel-pivottables", title: "PivotTables", description: "Quickly group and summarize a large list without writing a separate formula for every result." },
          { id: "excel-if", title: "IF and nested IF statements", description: "Tell Excel what result to show when a value meets a condition, including when you need to check several conditions." },
          { id: "excel-cleaning", title: "Data cleaning techniques", description: "Fix common issues such as repeated rows, text stuck together, and inconsistent formatting." },
          { id: "excel-validation", title: "Named ranges and data validation", description: "Give important cells clear names and add input rules that help prevent mistakes." },
          { id: "excel-sumifs-countifs", title: "Conditional aggregation", description: "Add, count, or average only the rows that match one or more conditions." },
          { id: "excel-dynamic-arrays", title: "Dynamic array formulas", description: "Create lists that automatically grow or shrink as the source data changes." },
          { id: "excel-pivot-slicers", title: "PivotTable analysis and slicers", description: "Explore PivotTable summaries interactively by choosing which categories to show." },
          { id: "excel-what-if", title: "What-if analysis", description: "Change an assumption and see what value is needed to reach a target or how a scenario might turn out." },
        ],
      },
      {
        phase: 3,
        title: "Advanced Excel",
        summary: "Build maintainable analytical workbooks with reusable transformations, advanced formulas, and automation.",
        steps: [
          { id: "excel-power-query", title: "Power Query", description: "Set up repeatable steps to bring in data, clean it, and reshape it without doing the same work by hand each time." },
          { id: "excel-advanced-formulas", title: "Advanced formulas", description: "Use powerful lookup and array formulas to solve more complex questions with fewer helper cells." },
          { id: "excel-pivot-calculations", title: "PivotTables with calculated fields", description: "Add your own calculations to a PivotTable so its summaries answer more specific questions." },
          { id: "excel-vba", title: "Macros and basic VBA", description: "Record repeated steps or write simple VBA code to automate routine workbook tasks." },
          { id: "excel-dashboards", title: "Dashboard building", description: "Bring charts, filters, and summary tables together so people can quickly explore key results." },
          { id: "excel-power-pivot", title: "Data Model and Power Pivot", description: "Connect several tables and create calculations across them without putting everything on one sheet." },
          { id: "excel-lambda", title: "Reusable formulas with LAMBDA", description: "Turn a formula you use often into a named function that is easier to reuse and update." },
          { id: "excel-audit-models", title: "Auditing and model controls", description: "Trace where results come from and add simple checks to catch broken formulas or unexpected changes." },
          { id: "excel-accessibility-sharing", title: "Accessible, shareable workbooks", description: "Make workbooks easier for others to read, navigate, and use with clear labels and thoughtful design." },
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
          { id: "python-setup", title: "Interpreter and environment", description: "Run Python in a code editor or notebook and see how your instructions are carried out." },
          { id: "python-values-types", title: "Values and data types", description: "Work with numbers, text, true-or-false values, and missing values, and learn when to convert between them." },
          { id: "python-collections", title: "Lists, tuples, and dictionaries", description: "Store several pieces of information together, either in order or under helpful names." },
          { id: "python-conditions", title: "Conditions and comparisons", description: "Make your program choose what to do by checking whether something is true or false." },
          { id: "python-loops", title: "Loops and iteration", description: "Repeat an action for each item in a collection, such as checking every row in a dataset." },
          { id: "python-functions", title: "Functions and scope", description: "Package useful instructions into a function you can reuse, and understand which parts of your code can access its values." },
          { id: "python-comprehensions", title: "Comprehensions", description: "Build or filter a list in a compact way, while keeping the result easy to understand." },
          { id: "python-errors", title: "Errors and exceptions", description: "Read Python's error messages and decide how your program should respond when something goes wrong." },
          { id: "python-modules", title: "Modules and imports", description: "Keep code organized in separate files and bring in useful tools from Python or installed packages." },
        ],
      },
      {
        phase: 2,
        title: "Working with Data",
        summary: "Use Python's data ecosystem to load, inspect, clean, and summarize real datasets.",
        steps: [
          { id: "python-files", title: "Files and paths", description: "Open and save files from your Python program, including common CSV and JSON data." },
          { id: "python-environments", title: "Packages and virtual environments", description: "Install project tools in their own environment so they do not conflict with other Python projects." },
          { id: "python-numpy", title: "NumPy arrays", description: "Store numbers in efficient arrays and perform calculations across many values at once." },
          { id: "python-pandas-load", title: "Load and inspect tabular data", description: "Open a CSV or spreadsheet with pandas and get a quick look at its columns, data types, and summary." },
          { id: "python-pandas-select", title: "Select and filter rows", description: "Pick the columns you need, find rows that meet your conditions, and sort the results." },
          { id: "python-pandas-clean", title: "Clean and transform data", description: "Fix missing or repeated records, make values consistent, and add useful new columns." },
          { id: "python-pandas-group", title: "Group and aggregate", description: "Compare categories by calculating summaries, or match related information from separate tables." },
          { id: "python-dates", title: "Dates and time series", description: "Turn text into usable dates, pull out details like month or year, and summarize data over time." },
          { id: "python-visualization", title: "Visualize data", description: "Choose a chart that fits your question and label it so people can understand the pattern." },
        ],
      },
      {
        phase: 3,
        title: "Reliable Analytical Workflows",
        summary: "Turn analysis into reproducible, tested, and shareable Python work.",
        steps: [
          { id: "python-statistics", title: "Statistical analysis", description: "Describe data and compare groups while keeping in mind how much the results can be trusted." },
          { id: "python-apis", title: "APIs and external data", description: "Ask an online service for data, understand its response, and handle large or unsuccessful requests." },
          { id: "python-automation", title: "Automate recurring tasks", description: "Create a script that repeats routine data checks or report preparation the same way each time." },
          { id: "python-data-structures", title: "Data structures and algorithmic thinking", description: "Choose a useful way to organize information and consider how much work common operations require." },
          { id: "python-oop", title: "Classes and object-oriented design", description: "Use a class to keep related information and actions together when it makes your program easier to manage." },
          { id: "python-testing", title: "Testing analytical code", description: "Check that important parts of your analysis return the expected results, including when inputs change." },
          { id: "python-git", title: "Version control with Git", description: "Save a history of your code changes so you can review, share, or undo them later." },
          { id: "python-performance", title: "Performance and profiling", description: "Find out which part of a program is slow before trying to speed it up." },
          { id: "python-reproducibility", title: "Reproducible project delivery", description: "Write down how to run your analysis, where its data comes from, and what assumptions it makes." },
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
          { id: "powerbi-load-data", title: "Loading data into Power BI", description: "Bring information into Power BI from files such as Excel and CSV, or from a database." },
          { id: "powerbi-interface", title: "The Power BI interface", description: "Learn where to build reports, look at your data, and manage how tables connect." },
          { id: "powerbi-visualizations", title: "Basic visualizations", description: "Show information in simple charts and tables so patterns are easier to spot." },
          { id: "powerbi-filters", title: "Filters and slicers", description: "Let people narrow a report to the dates, products, or groups they want to explore." },
          { id: "powerbi-publish", title: "Publishing a basic report", description: "Share a finished report so others can view it in the Power BI Service." },
          { id: "powerbi-data-types", title: "Data types and column quality", description: "Check that dates, numbers, and text are recognized correctly and look for missing or invalid values." },
          { id: "powerbi-visual-selection", title: "Choosing the right visual", description: "Pick a chart that makes it easy to compare values, follow a trend, or see how data is spread out." },
          { id: "powerbi-report-layout", title: "Report layout and accessibility", description: "Arrange information clearly and use readable colors, titles, and descriptions so more people can use the report." },
          { id: "powerbi-service-workspaces", title: "Workspaces and the Power BI Service", description: "See how published reports and their underlying data models are organized for sharing." },
        ],
      },
      {
        phase: 2,
        title: "Modeling and DAX",
        summary: "Build a reliable semantic model, prepare data efficiently, and write measures for interactive analysis.",
        steps: [
          { id: "powerbi-modeling", title: "Data modeling basics", description: "Connect tables using matching IDs and organize them so Power BI can answer questions accurately." },
          { id: "powerbi-dax-intro", title: "Introduction to DAX", description: "Write calculations for report results, and learn when a measure or a calculated column is the better choice." },
          { id: "powerbi-dax-functions", title: "Common DAX functions", description: "Use common DAX tools to add values, change which data is included, and look up related information." },
          { id: "powerbi-power-query", title: "Power Query in Power BI", description: "Clean and reshape your data before Power BI uses it in reports." },
          { id: "powerbi-interactive", title: "Building interactive dashboards", description: "Connect charts and filters so viewers can explore the report and open more detail when needed." },
          { id: "powerbi-filter-context", title: "Row context and filter context", description: "Learn why a calculation can change when a row, slicer, or report filter changes." },
          { id: "powerbi-date-table", title: "Date tables and calendar relationships", description: "Create a complete calendar and connect it to your data so time-based reports work consistently." },
          { id: "powerbi-model-direction", title: "Relationship direction and cardinality", description: "Choose how tables filter one another and check for unclear or conflicting connections." },
          { id: "powerbi-bookmarks-tooltips", title: "Bookmarks and report tooltips", description: "Add helpful pop-up details and simple navigation without filling the page with extra charts." },
        ],
      },
      {
        phase: 3,
        title: "Advanced Power BI",
        summary: "Optimize DAX, data models, refresh, security, and deployment for robust BI solutions.",
        steps: [
          { id: "powerbi-time-intelligence", title: "Time intelligence DAX", description: "Compare results across time, such as this year versus last year or this month versus earlier months." },
          { id: "powerbi-advanced-modeling", title: "Advanced data modeling", description: "Organize data when records have more complicated relationships, including many-to-many connections." },
          { id: "powerbi-performance", title: "Performance optimization", description: "Find ways to make reports open faster and keep the data model from becoming unnecessarily large." },
          { id: "powerbi-security", title: "Row-level security", description: "Set rules so each person can see only the rows they are allowed to access." },
          { id: "powerbi-m-language", title: "Advanced Power Query and M", description: "Use Power Query's M language to create custom, repeatable data-cleaning steps." },
          { id: "powerbi-dax-optimization", title: "DAX performance patterns", description: "Spot calculations that do extra work and use timing tools to find ways to make them faster." },
          { id: "powerbi-incremental-refresh", title: "Refresh strategies and incremental refresh", description: "Plan how often data updates and, for large datasets, refresh only the portions that have changed." },
          { id: "powerbi-deployment", title: "Deployment pipelines and environments", description: "Move reports through development, testing, and production while checking settings at each step." },
          { id: "powerbi-governance", title: "Governance and semantic model design", description: "Use shared naming rules, trusted data models, sensitivity labels, and clear sharing permissions." },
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
