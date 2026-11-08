import type { Track } from "@/lib/content";

export type LearningMilestone = {
  id: string;
  title: string;
  description: string;
  level: "beginner" | "intermediate" | "pro";
  resources: Array<{ label: string; href: string }>;
};

export type LearningPath = {
  label: string;
  description: string;
  milestones: LearningMilestone[];
};

export const learningPaths: Record<Track, LearningPath> = {
  sql: {
    label: "SQL",
    description: "Go from writing simple queries to using data to answer questions.",
    milestones: [
      { id: "sql-foundations", title: "Find and filter data", description: "Use SELECT, WHERE, sorting, and limits to choose which rows to see.", level: "beginner", resources: [{ label: "Beginner SQL quiz", href: "/quizzes/sql/beginner" }, { label: "Open the playground", href: "/playground" }] },
      { id: "sql-aggregations", title: "Summarize data", description: "Group rows and calculate totals or counts to answer everyday questions.", level: "intermediate", resources: [{ label: "Intermediate SQL quiz", href: "/quizzes/sql/intermediate" }, { label: "Browse datasets", href: "/datasets" }] },
      { id: "sql-joins", title: "Combine related tables", description: "Choose how to bring tables together and check for unmatched or repeated rows.", level: "intermediate", resources: [{ label: "Intermediate SQL quiz", href: "/quizzes/sql/intermediate" }, { label: "Customer segmentation challenge", href: "/challenges/sql-customer-segmentation" }] },
      { id: "sql-advanced-analysis", title: "Build reusable analysis", description: "Use subqueries, CTEs, and window functions to solve larger questions, then check your results.", level: "pro", resources: [{ label: "Advanced SQL quiz", href: "/quizzes/sql/pro" }, { label: "Sales cleanup challenge", href: "/challenges/sales-cleanup" }] },
    ],
  },
  excel: {
    label: "Excel",
    description: "Build reliable spreadsheet formulas and use them to explore data.",
    milestones: [
      { id: "excel-foundations", title: "Learn formula basics", description: "Use cell references, math, and common functions to build clear calculations.", level: "beginner", resources: [{ label: "Beginner Excel quiz", href: "/quizzes/excel/beginner" }, { label: "Open the formula converter", href: "/tools" }] },
      { id: "excel-conditionals", title: "Use conditions and lookups", description: "Calculate results based on rules, find matching values, and handle missing matches.", level: "intermediate", resources: [{ label: "Intermediate Excel quiz", href: "/quizzes/excel/intermediate" }, { label: "Spreadsheet reconciliation", href: "/challenges/spreadsheet-reconciliation" }] },
      { id: "excel-analysis", title: "Summarize and check a workbook", description: "Compare groups, spot unusual values, and check totals before sharing your results.", level: "intermediate", resources: [{ label: "Excel practice quiz", href: "/quizzes/excel/intermediate" }, { label: "Download a practice dataset", href: "/datasets" }] },
      { id: "excel-translate", title: "Convert spreadsheet formulas", description: "Convert a formula to SQL, DAX, or pandas and see how each tool uses the same rule.", level: "pro", resources: [{ label: "Advanced Excel quiz", href: "/quizzes/excel/pro" }, { label: "Formula converter", href: "/tools" }] },
    ],
  },
  powerbi: {
    label: "Power BI / DAX",
    description: "Create clear calculations and reports that help answer business questions.",
    milestones: [
      { id: "powerbi-foundations", title: "Understand how tables connect", description: "Learn how tables and their connections affect the answers in your report.", level: "beginner", resources: [{ label: "Beginner Power BI quiz", href: "/quizzes/powerbi/beginner" }, { label: "Explore a dataset", href: "/datasets" }] },
      { id: "powerbi-measures", title: "Create useful calculations", description: "Calculate totals, counts, and ratios, and learn when each type of calculation is useful.", level: "intermediate", resources: [{ label: "Intermediate Power BI quiz", href: "/quizzes/powerbi/intermediate" }, { label: "Formula converter", href: "/tools" }] },
      { id: "powerbi-context", title: "Understand how filters change results", description: "See how filters affect calculations and compare results in a consistent way.", level: "pro", resources: [{ label: "Advanced Power BI quiz", href: "/quizzes/powerbi/pro" }, { label: "KPI scorecard challenge", href: "/challenges/powerbi-kpi-scorecard" }] },
      { id: "powerbi-story", title: "Share a clear scorecard", description: "Check important numbers, compare them with a useful target, and explain what they mean.", level: "pro", resources: [{ label: "Power BI challenges", href: "/challenges" }, { label: "Advanced Power BI quiz", href: "/quizzes/powerbi/pro" }] },
    ],
  },
  python: {
    label: "Python",
    description: "Build Python skills to explore, clean, and understand data.",
    milestones: [
      { id: "python-foundations", title: "Learn Python building blocks", description: "Practice storing information, making choices, and repeating steps in Python.", level: "beginner", resources: [{ label: "Beginner Python quiz", href: "/quizzes/python/beginner" }, { label: "Open the playground", href: "/playground" }] },
      { id: "python-dataframes", title: "Work with tables of data", description: "Choose columns, filter rows, and check the kind of information in each column.", level: "intermediate", resources: [{ label: "Intermediate Python quiz", href: "/quizzes/python/intermediate" }, { label: "Browse datasets", href: "/datasets" }] },
      { id: "python-cleaning", title: "Clean and update records", description: "Handle missing details, make values consistent, and remove repeated rows without losing useful data.", level: "intermediate", resources: [{ label: "Intermediate Python quiz", href: "/quizzes/python/intermediate" }, { label: "Data quality triage", href: "/challenges/data-cleaning-triage" }] },
      { id: "python-analysis", title: "Share an analysis others can repeat", description: "Clean and group data in clear steps that another person can follow and run again.", level: "pro", resources: [{ label: "Advanced Python quiz", href: "/quizzes/python/pro" }, { label: "Open the playground", href: "/playground" }] },
    ],
  },
  statistics: {
    label: "Statistics",
    description: "Use statistics to describe data and make careful comparisons.",
    milestones: [
      { id: "statistics-descriptive", title: "Describe a dataset", description: "Use counts, averages, and ranges to find what is typical and what is unusual.", level: "beginner", resources: [{ label: "Beginner statistics quiz", href: "/quizzes/statistics/beginner" }, { label: "Browse datasets", href: "/datasets" }] },
      { id: "statistics-distributions", title: "Understand variation", description: "Compare groups and see how the number of examples can affect the patterns you find.", level: "intermediate", resources: [{ label: "Intermediate statistics quiz", href: "/quizzes/statistics/intermediate" }, { label: "Statistics practice", href: "/quizzes/statistics" }] },
      { id: "statistics-inference", title: "Judge the evidence", description: "Use probability and tests to understand what the data supports, without treating a result as certain.", level: "pro", resources: [{ label: "Advanced statistics quiz", href: "/quizzes/statistics/pro" }, { label: "A/B conversion challenge", href: "/challenges/a-b-test-significance" }] },
      { id: "statistics-communication", title: "Explain a comparison", description: "Explain how large a difference is, how certain it is, and why it matters.", level: "pro", resources: [{ label: "Statistics challenges", href: "/challenges" }, { label: "Advanced statistics quiz", href: "/quizzes/statistics/pro" }] },
    ],
  },
  "data-cleaning": {
    label: "Data Cleaning",
    description: "Fix common data problems so information is ready to use.",
    milestones: [
      { id: "cleaning-profile", title: "Check the incoming data", description: "Look at the columns and formats, and find missing details or values that seem wrong.", level: "beginner", resources: [{ label: "Beginner data-cleaning quiz", href: "/quizzes/data-cleaning/beginner" }, { label: "Open the CSV viewer", href: "/tools" }] },
      { id: "cleaning-standardize", title: "Make fields consistent", description: "Remove extra spaces and use the same style for dates and category names.", level: "intermediate", resources: [{ label: "Intermediate data-cleaning quiz", href: "/quizzes/data-cleaning/intermediate" }, { label: "Browse datasets", href: "/datasets" }] },
      { id: "cleaning-quality", title: "Handle missing and repeated values", description: "Choose how to handle missing details, write down your choice, and check for repeated rows.", level: "intermediate", resources: [{ label: "Intermediate data-cleaning quiz", href: "/quizzes/data-cleaning/intermediate" }, { label: "Data quality triage", href: "/challenges/data-cleaning-triage" }] },
      { id: "cleaning-validation", title: "Check the cleaned data", description: "Check the row count, IDs, and value ranges to make sure the data is ready to use.", level: "pro", resources: [{ label: "Advanced data-cleaning quiz", href: "/quizzes/data-cleaning/pro" }, { label: "Data quality challenges", href: "/challenges" }] },
    ],
  },
};

export function isLearningPathTrack(track: string): track is Track {
  return Object.hasOwn(learningPaths, track);
}

export function isLearningPathMilestone(track: Track, milestoneId: string) {
  return learningPaths[track].milestones.some((milestone) => milestone.id === milestoneId);
}
