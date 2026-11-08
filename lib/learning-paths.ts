import { challenges } from "@/lib/challenges";
import { quizBankParsed, type Level, type Track } from "@/lib/content";

export interface RoadmapItem {
  id: string;
  title: string;
  description: string;
  level: "beginner" | "intermediate" | "pro";
  linkedQuizIds?: string[];
  linkedChallengeIds?: string[];
  estimatedHours?: number;
  prerequisites?: string[];
}

export interface Swimlane {
  id: string;
  toolName: string;
  icon?: string;
  items: RoadmapItem[];
}

export interface LearningPath {
  id: string;
  title: string;
  description: string;
  swimlanes: Swimlane[];
}

const quizIds = (track: Track, level: Level, start = 0, end?: number) =>
  quizBankParsed[track][level].slice(start, end).map((question) => question.id);

const challengeIds = new Set(challenges.map((challenge) => challenge.id));

function lane(
  id: Track,
  toolName: string,
  icon: string,
  lessons: Array<{
    id: string;
    title: string;
    description: string;
    level: Level;
    quizIds: string[];
    challengeId?: string;
    estimatedHours: number;
  }>,
): Swimlane {
  return {
    id,
    toolName,
    icon,
    items: lessons.map((lesson, index) => {
      if (lesson.challengeId && !challengeIds.has(lesson.challengeId)) {
        throw new Error(`Unknown roadmap challenge ID: ${lesson.challengeId}`);
      }
      const previousLesson = lessons[index - 1];
      return {
        id: lesson.id,
        title: lesson.title,
        description: lesson.description,
        level: lesson.level,
        linkedQuizIds: lesson.quizIds,
        ...(lesson.challengeId ? { linkedChallengeIds: [lesson.challengeId] } : {}),
        estimatedHours: lesson.estimatedHours,
        ...(previousLesson ? { prerequisites: [previousLesson.id] } : {}),
      };
    }),
  };
}

export const learningPaths: LearningPath[] = [
  {
    id: "data-dojo-roadmap",
    title: "DataDojo Roadmap",
    description: "Build a practical analyst skill set from fundamentals to advanced, real-world workflows.",
    swimlanes: [
      lane("sql", "SQL", "⌘", [
        { id: "sql-select", title: "Query foundations", description: "Retrieve, filter, sort, and limit records with clear SELECT statements.", level: "beginner", quizIds: quizIds("sql", "beginner", 0, 6), estimatedHours: 1 },
        { id: "sql-cleaning", title: "Validate a dataset", description: "Inspect source rows and produce a clean regional summary.", level: "beginner", quizIds: quizIds("sql", "beginner", 6), challengeId: "sales-cleanup", estimatedHours: 1.5 },
        { id: "sql-aggregation", title: "Aggregate results", description: "Group records, use aggregates, and filter grouped results.", level: "intermediate", quizIds: quizIds("sql", "intermediate", 0, 6), estimatedHours: 1.5 },
        { id: "sql-joins", title: "Join and segment", description: "Combine tables and compare customer or product segments.", level: "intermediate", quizIds: quizIds("sql", "intermediate", 6), challengeId: "sql-customer-segmentation", estimatedHours: 2 },
        { id: "sql-advanced", title: "Advanced analysis", description: "Use CTEs and window functions to build reusable analytical queries.", level: "pro", quizIds: quizIds("sql", "pro"), estimatedHours: 2.5 },
      ]),
      lane("excel", "Excel", "▦", [
        { id: "excel-formulas", title: "Formula foundations", description: "Use references, arithmetic, and common functions to calculate reliably.", level: "beginner", quizIds: quizIds("excel", "beginner", 0, 6), estimatedHours: 1 },
        { id: "excel-reconcile", title: "Reconcile a workbook", description: "Compare reports, identify missing categories, and explain variances.", level: "beginner", quizIds: quizIds("excel", "beginner", 6), challengeId: "spreadsheet-reconciliation", estimatedHours: 1.5 },
        { id: "excel-lookups", title: "Lookups and conditions", description: "Apply conditional formulas and lookup logic to realistic data.", level: "intermediate", quizIds: quizIds("excel", "intermediate", 0, 6), estimatedHours: 1.5 },
        { id: "excel-analysis", title: "Analyze and audit", description: "Summarize categories and check totals before sharing a report.", level: "intermediate", quizIds: quizIds("excel", "intermediate", 6), estimatedHours: 2 },
        { id: "excel-advanced", title: "Translate spreadsheet logic", description: "Compare advanced formula patterns with SQL, DAX, and pandas.", level: "pro", quizIds: quizIds("excel", "pro"), estimatedHours: 2.5 },
      ]),
      lane("powerbi", "Power BI", "▥", [
        { id: "powerbi-model", title: "Model fundamentals", description: "Understand tables, relationships, and the grain of your data.", level: "beginner", quizIds: quizIds("powerbi", "beginner", 0, 6), estimatedHours: 1 },
        { id: "powerbi-basics", title: "Explore report building", description: "Choose useful dimensions and introduce clear report measures.", level: "beginner", quizIds: quizIds("powerbi", "beginner", 6), estimatedHours: 1.5 },
        { id: "powerbi-measures", title: "Create DAX measures", description: "Build totals, counts, and ratios that answer business questions.", level: "intermediate", quizIds: quizIds("powerbi", "intermediate", 0, 6), estimatedHours: 1.5 },
        { id: "powerbi-kpis", title: "Build a KPI scorecard", description: "Compare performance with targets and choose meaningful metrics.", level: "intermediate", quizIds: quizIds("powerbi", "intermediate", 6), challengeId: "powerbi-kpi-scorecard", estimatedHours: 2 },
        { id: "powerbi-context", title: "Master filter context", description: "Validate advanced measures and explain their analytical impact.", level: "pro", quizIds: quizIds("powerbi", "pro"), estimatedHours: 2.5 },
      ]),
      lane("python", "Python", "Py", [
        { id: "python-foundations", title: "Python foundations", description: "Practice values, collections, conditions, and loops for analysis.", level: "beginner", quizIds: quizIds("python", "beginner", 0, 6), estimatedHours: 1 },
        { id: "python-workflows", title: "Build a small workflow", description: "Combine Python fundamentals into a repeatable data task.", level: "beginner", quizIds: quizIds("python", "beginner", 6), estimatedHours: 1.5 },
        { id: "python-dataframes", title: "Explore tabular data", description: "Select, filter, and summarize records in a dataframe workflow.", level: "intermediate", quizIds: quizIds("python", "intermediate", 0, 6), estimatedHours: 1.5 },
        { id: "python-transform", title: "Transform and analyze", description: "Clean fields and create useful grouped results from data.", level: "intermediate", quizIds: quizIds("python", "intermediate", 6), estimatedHours: 2 },
        { id: "python-advanced", title: "Deliver reproducible analysis", description: "Combine data preparation and analysis into a clear, repeatable result.", level: "pro", quizIds: quizIds("python", "pro"), estimatedHours: 2.5 },
      ]),
      lane("statistics", "Statistics", "∑", [
        { id: "statistics-summary", title: "Describe data", description: "Use counts, center, and spread to summarize a dataset.", level: "beginner", quizIds: quizIds("statistics", "beginner", 0, 6), estimatedHours: 1 },
        { id: "statistics-variation", title: "Understand variation", description: "Recognize distributions and distinguish typical values from outliers.", level: "beginner", quizIds: quizIds("statistics", "beginner", 6), estimatedHours: 1.5 },
        { id: "statistics-probability", title: "Reason about probability", description: "Apply probability and sampling concepts to analytical questions.", level: "intermediate", quizIds: quizIds("statistics", "intermediate", 0, 6), estimatedHours: 1.5 },
        { id: "statistics-inference", title: "Evaluate evidence", description: "Compare conversion rates and interpret uncertainty in an A/B test.", level: "intermediate", quizIds: quizIds("statistics", "intermediate", 6), challengeId: "a-b-test-significance", estimatedHours: 2 },
        { id: "statistics-advanced", title: "Communicate conclusions", description: "Assess advanced results and explain their practical significance.", level: "pro", quizIds: quizIds("statistics", "pro"), estimatedHours: 2.5 },
      ]),
      lane("data-cleaning", "Data Cleaning", "⧉", [
        { id: "cleaning-profile", title: "Profile source data", description: "Inspect formats, missingness, and suspicious values before cleaning.", level: "beginner", quizIds: quizIds("data-cleaning", "beginner", 0, 6), estimatedHours: 1 },
        { id: "cleaning-standardize", title: "Standardize fields", description: "Normalize whitespace, casing, and inconsistent categories.", level: "beginner", quizIds: quizIds("data-cleaning", "beginner", 6), estimatedHours: 1.5 },
        { id: "cleaning-missing", title: "Treat missing values", description: "Choose a documented treatment for incomplete records.", level: "intermediate", quizIds: quizIds("data-cleaning", "intermediate", 0, 6), estimatedHours: 1.5 },
        { id: "cleaning-duplicates", title: "Resolve duplicates", description: "Normalize keys and remove repeated or invalid rows.", level: "intermediate", quizIds: quizIds("data-cleaning", "intermediate", 6), challengeId: "data-cleaning-triage", estimatedHours: 2 },
        { id: "cleaning-validate", title: "Validate cleaned output", description: "Recheck keys, ranges, and row counts before analysis.", level: "pro", quizIds: quizIds("data-cleaning", "pro"), estimatedHours: 2.5 },
      ]),
    ],
  },
];
