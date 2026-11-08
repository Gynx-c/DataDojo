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
    description: "Go from basic queries to reliable, decision-ready analysis.",
    milestones: [
      { id: "sql-foundations", title: "Retrieve and filter data", description: "Practice SELECT, aliases, WHERE, sorting, and limiting results.", level: "beginner", resources: [{ label: "Beginner SQL quiz", href: "/quizzes/sql/beginner" }, { label: "Open the playground", href: "/playground" }] },
      { id: "sql-aggregations", title: "Summarize business data", description: "Use aggregate functions, GROUP BY, HAVING, and clear ordering to answer business questions.", level: "intermediate", resources: [{ label: "Intermediate SQL quiz", href: "/quizzes/sql/intermediate" }, { label: "Browse datasets", href: "/datasets" }] },
      { id: "sql-joins", title: "Combine related tables", description: "Choose the right join, reason about unmatched rows, and avoid accidental duplicate counts.", level: "intermediate", resources: [{ label: "Intermediate SQL quiz", href: "/quizzes/sql/intermediate" }, { label: "Customer segmentation challenge", href: "/challenges/sql-customer-segmentation" }] },
      { id: "sql-advanced-analysis", title: "Build reusable analysis", description: "Practice subqueries, CTEs, and window functions, then validate a complete result.", level: "pro", resources: [{ label: "Advanced SQL quiz", href: "/quizzes/sql/pro" }, { label: "Sales cleanup challenge", href: "/challenges/sales-cleanup" }] },
    ],
  },
  excel: {
    label: "Excel",
    description: "Build dependable spreadsheet logic and translate it into analytics workflows.",
    milestones: [
      { id: "excel-foundations", title: "Master formula basics", description: "Use cell references, arithmetic, and common functions to make calculations clear and reusable.", level: "beginner", resources: [{ label: "Beginner Excel quiz", href: "/quizzes/excel/beginner" }, { label: "Open the formula converter", href: "/tools" }] },
      { id: "excel-conditionals", title: "Add conditional and lookup logic", description: "Work through conditional calculations and lookup patterns; check how blanks and unmatched values behave.", level: "intermediate", resources: [{ label: "Intermediate Excel quiz", href: "/quizzes/excel/intermediate" }, { label: "Spreadsheet reconciliation", href: "/challenges/spreadsheet-reconciliation" }] },
      { id: "excel-analysis", title: "Summarize and audit a workbook", description: "Use summaries to compare categories, find outliers, and reconcile totals before sharing results.", level: "intermediate", resources: [{ label: "Excel practice quiz", href: "/quizzes/excel/intermediate" }, { label: "Download a practice dataset", href: "/datasets" }] },
      { id: "excel-translate", title: "Translate spreadsheet logic", description: "Convert a formula into SQL, DAX, or pandas and compare how each tool expresses the same rule.", level: "pro", resources: [{ label: "Advanced Excel quiz", href: "/quizzes/excel/pro" }, { label: "Formula converter", href: "/tools" }] },
    ],
  },
  powerbi: {
    label: "Power BI / DAX",
    description: "Build trustworthy measures and communicate useful business metrics.",
    milestones: [
      { id: "powerbi-foundations", title: "Understand the model", description: "Learn the role of tables, relationships, and a consistent grain before writing measures.", level: "beginner", resources: [{ label: "Beginner Power BI quiz", href: "/quizzes/powerbi/beginner" }, { label: "Explore a dataset", href: "/datasets" }] },
      { id: "powerbi-measures", title: "Create core measures", description: "Practice measures for totals, counts, and ratios, and distinguish measure logic from row-level calculations.", level: "intermediate", resources: [{ label: "Intermediate Power BI quiz", href: "/quizzes/powerbi/intermediate" }, { label: "Formula converter", href: "/tools" }] },
      { id: "powerbi-context", title: "Reason about filter context", description: "Check how filters affect a result and build measures that compare performance consistently.", level: "pro", resources: [{ label: "Advanced Power BI quiz", href: "/quizzes/powerbi/pro" }, { label: "KPI scorecard challenge", href: "/challenges/powerbi-kpi-scorecard" }] },
      { id: "powerbi-story", title: "Present a decision-ready scorecard", description: "Validate the headline KPIs, choose a useful comparison, and explain what action the results support.", level: "pro", resources: [{ label: "Power BI challenges", href: "/challenges" }, { label: "Advanced Power BI quiz", href: "/quizzes/powerbi/pro" }] },
    ],
  },
  python: {
    label: "Python",
    description: "Develop a repeatable workflow for exploring, cleaning, and analyzing data.",
    milestones: [
      { id: "python-foundations", title: "Learn Python building blocks", description: "Get comfortable with values, collections, conditions, and loops used in everyday analysis.", level: "beginner", resources: [{ label: "Beginner Python quiz", href: "/quizzes/python/beginner" }, { label: "Open the playground", href: "/playground" }] },
      { id: "python-dataframes", title: "Work with tabular data", description: "Practice selecting columns, filtering rows, and checking data types in a dataframe workflow.", level: "intermediate", resources: [{ label: "Intermediate Python quiz", href: "/quizzes/python/intermediate" }, { label: "Browse datasets", href: "/datasets" }] },
      { id: "python-cleaning", title: "Clean and transform records", description: "Handle missing values, standardize fields, and remove duplicates while preserving useful rows.", level: "intermediate", resources: [{ label: "Intermediate Python quiz", href: "/quizzes/python/intermediate" }, { label: "Data quality triage", href: "/challenges/data-cleaning-triage" }] },
      { id: "python-analysis", title: "Deliver a reproducible analysis", description: "Combine cleaning, grouping, and clear output into a small workflow another analyst can follow.", level: "pro", resources: [{ label: "Advanced Python quiz", href: "/quizzes/python/pro" }, { label: "Open the playground", href: "/playground" }] },
    ],
  },
  statistics: {
    label: "Statistics",
    description: "Interpret data with sound summaries, uncertainty, and careful comparisons.",
    milestones: [
      { id: "statistics-descriptive", title: "Describe a dataset", description: "Use counts, center, spread, and visual inspection to establish what is typical and what is unusual.", level: "beginner", resources: [{ label: "Beginner statistics quiz", href: "/quizzes/statistics/beginner" }, { label: "Browse datasets", href: "/datasets" }] },
      { id: "statistics-distributions", title: "Reason about variation", description: "Recognize distributions, compare groups, and consider how sample size affects observed patterns.", level: "intermediate", resources: [{ label: "Intermediate statistics quiz", href: "/quizzes/statistics/intermediate" }, { label: "Statistics practice", href: "/quizzes/statistics" }] },
      { id: "statistics-inference", title: "Evaluate evidence", description: "Work with probability, confidence, and hypothesis tests without confusing evidence with certainty.", level: "pro", resources: [{ label: "Advanced statistics quiz", href: "/quizzes/statistics/pro" }, { label: "A/B conversion challenge", href: "/challenges/a-b-test-significance" }] },
      { id: "statistics-communication", title: "Communicate a comparison", description: "Explain the size, uncertainty, and practical importance of a result in language stakeholders can use.", level: "pro", resources: [{ label: "Statistics challenges", href: "/challenges" }, { label: "Advanced statistics quiz", href: "/quizzes/statistics/pro" }] },
    ],
  },
  "data-cleaning": {
    label: "Data Cleaning",
    description: "Turn inconsistent source data into reliable inputs for analysis.",
    milestones: [
      { id: "cleaning-profile", title: "Profile the incoming data", description: "Inspect columns, formats, missingness, and suspicious values before deciding how to clean.", level: "beginner", resources: [{ label: "Beginner data-cleaning quiz", href: "/quizzes/data-cleaning/beginner" }, { label: "Open the CSV viewer", href: "/tools" }] },
      { id: "cleaning-standardize", title: "Standardize fields", description: "Normalize whitespace, casing, dates, and categories so equivalent values are represented consistently.", level: "intermediate", resources: [{ label: "Intermediate data-cleaning quiz", href: "/quizzes/data-cleaning/intermediate" }, { label: "Browse datasets", href: "/datasets" }] },
      { id: "cleaning-quality", title: "Resolve missing values and duplicates", description: "Choose and document a treatment for incomplete records; check duplicates using reliable keys.", level: "intermediate", resources: [{ label: "Intermediate data-cleaning quiz", href: "/quizzes/data-cleaning/intermediate" }, { label: "Data quality triage", href: "/challenges/data-cleaning-triage" }] },
      { id: "cleaning-validation", title: "Validate the cleaned output", description: "Recheck row counts, key constraints, and value ranges, then confirm the dataset is ready for analysis.", level: "pro", resources: [{ label: "Advanced data-cleaning quiz", href: "/quizzes/data-cleaning/pro" }, { label: "Data quality challenges", href: "/challenges" }] },
    ],
  },
};

export function isLearningPathTrack(track: string): track is Track {
  return Object.hasOwn(learningPaths, track);
}

export function isLearningPathMilestone(track: Track, milestoneId: string) {
  return learningPaths[track].milestones.some((milestone) => milestone.id === milestoneId);
}
