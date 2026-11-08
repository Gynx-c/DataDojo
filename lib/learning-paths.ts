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
    description: "Build useful data skills through practice, from the basics to real-world tasks.",
    swimlanes: [
      lane("sql", "SQL", "⌘", [
        { id: "sql-select", title: "Query foundations", description: "Choose, filter, sort, and limit the rows you get with a SELECT query.", level: "beginner", quizIds: quizIds("sql", "beginner", 0, 6), estimatedHours: 1 },
        { id: "sql-cleaning", title: "Check a dataset", description: "Check the rows for problems and create a clean summary by region.", level: "beginner", quizIds: quizIds("sql", "beginner", 6), challengeId: "sales-cleanup", estimatedHours: 1.5 },
        { id: "sql-aggregation", title: "Summarize results", description: "Group similar rows, calculate totals or averages, and filter the summaries.", level: "intermediate", quizIds: quizIds("sql", "intermediate", 0, 6), estimatedHours: 1.5 },
        { id: "sql-joins", title: "Combine and compare data", description: "Bring tables together to compare groups of customers or products.", level: "intermediate", quizIds: quizIds("sql", "intermediate", 6), challengeId: "sql-customer-segmentation", estimatedHours: 2 },
        { id: "sql-advanced", title: "Advanced analysis", description: "Use CTEs and window functions to break complex questions into clear steps.", level: "pro", quizIds: quizIds("sql", "pro"), estimatedHours: 2.5 },
      ]),
      lane("excel", "Excel", "▦", [
        { id: "excel-formulas", title: "Formula foundations", description: "Use cell references, math, and common functions to calculate correctly.", level: "beginner", quizIds: quizIds("excel", "beginner", 0, 6), estimatedHours: 1 },
        { id: "excel-reconcile", title: "Compare two spreadsheets", description: "Find missing categories and explain why values differ between reports.", level: "beginner", quizIds: quizIds("excel", "beginner", 6), challengeId: "spreadsheet-reconciliation", estimatedHours: 1.5 },
        { id: "excel-lookups", title: "Find values and use conditions", description: "Find matching data and make formulas respond to different conditions.", level: "intermediate", quizIds: quizIds("excel", "intermediate", 0, 6), estimatedHours: 1.5 },
        { id: "excel-analysis", title: "Summarize and check your work", description: "Summarize groups of data and check totals before sharing a report.", level: "intermediate", quizIds: quizIds("excel", "intermediate", 6), estimatedHours: 2 },
        { id: "excel-advanced", title: "Translate spreadsheet formulas", description: "See how advanced Excel formulas work in SQL, DAX, and pandas.", level: "pro", quizIds: quizIds("excel", "pro"), estimatedHours: 2.5 },
      ]),
      lane("powerbi", "Power BI", "▥", [
        { id: "powerbi-model", title: "Model fundamentals", description: "Learn how tables connect and how many records each row represents.", level: "beginner", quizIds: quizIds("powerbi", "beginner", 0, 6), estimatedHours: 1 },
        { id: "powerbi-basics", title: "Build a first report", description: "Choose useful fields and show key numbers in a clear report.", level: "beginner", quizIds: quizIds("powerbi", "beginner", 6), estimatedHours: 1.5 },
        { id: "powerbi-measures", title: "Create DAX measures", description: "Calculate totals, counts, and ratios to answer business questions.", level: "intermediate", quizIds: quizIds("powerbi", "intermediate", 0, 6), estimatedHours: 1.5 },
        { id: "powerbi-kpis", title: "Build a KPI scorecard", description: "Compare results with goals and choose numbers that matter.", level: "intermediate", quizIds: quizIds("powerbi", "intermediate", 6), challengeId: "powerbi-kpi-scorecard", estimatedHours: 2 },
        { id: "powerbi-context", title: "Work with filter context", description: "Check how filters change advanced measures and explain what the results mean.", level: "pro", quizIds: quizIds("powerbi", "pro"), estimatedHours: 2.5 },
      ]),
      lane("python", "Python", "Py", [
        { id: "python-foundations", title: "Python foundations", description: "Practice storing information, making choices, and repeating steps in Python.", level: "beginner", quizIds: quizIds("python", "beginner", 0, 6), estimatedHours: 1 },
        { id: "python-workflows", title: "Build a small workflow", description: "Use Python basics to complete a data task you can run again.", level: "beginner", quizIds: quizIds("python", "beginner", 6), estimatedHours: 1.5 },
        { id: "python-dataframes", title: "Explore tables of data", description: "Choose, filter, and summarize rows with pandas.", level: "intermediate", quizIds: quizIds("python", "intermediate", 0, 6), estimatedHours: 1.5 },
        { id: "python-transform", title: "Clean and analyze data", description: "Fix data fields and create useful summaries by group.", level: "intermediate", quizIds: quizIds("python", "intermediate", 6), estimatedHours: 2 },
        { id: "python-advanced", title: "Share analysis you can repeat", description: "Prepare and analyze data in clear steps that can be run again.", level: "pro", quizIds: quizIds("python", "pro"), estimatedHours: 2.5 },
      ]),
      lane("statistics", "Statistics", "∑", [
        { id: "statistics-summary", title: "Describe data", description: "Use counts, averages, and ranges to summarize a dataset.", level: "beginner", quizIds: quizIds("statistics", "beginner", 0, 6), estimatedHours: 1 },
        { id: "statistics-variation", title: "Understand variation", description: "See how values are spread out and spot unusual results.", level: "beginner", quizIds: quizIds("statistics", "beginner", 6), estimatedHours: 1.5 },
        { id: "statistics-probability", title: "Understand chance and samples", description: "Use chance and sampling ideas to answer questions about data.", level: "intermediate", quizIds: quizIds("statistics", "intermediate", 0, 6), estimatedHours: 1.5 },
        { id: "statistics-inference", title: "Judge the evidence", description: "Compare sign-up rates and explain how certain an A/B test result is.", level: "intermediate", quizIds: quizIds("statistics", "intermediate", 6), challengeId: "a-b-test-significance", estimatedHours: 2 },
        { id: "statistics-advanced", title: "Explain your conclusions", description: "Check advanced results and explain what they mean in practice.", level: "pro", quizIds: quizIds("statistics", "pro"), estimatedHours: 2.5 },
      ]),
      lane("data-cleaning", "Data Cleaning", "⧉", [
        { id: "cleaning-profile", title: "Check your source data", description: "Look for unusual formats, missing details, and values that seem wrong.", level: "beginner", quizIds: quizIds("data-cleaning", "beginner", 0, 6), estimatedHours: 1 },
        { id: "cleaning-standardize", title: "Make fields consistent", description: "Remove extra spaces and use the same style for similar values.", level: "beginner", quizIds: quizIds("data-cleaning", "beginner", 6), estimatedHours: 1.5 },
        { id: "cleaning-missing", title: "Handle missing values", description: "Choose and record how to handle rows with missing information.", level: "intermediate", quizIds: quizIds("data-cleaning", "intermediate", 0, 6), estimatedHours: 1.5 },
        { id: "cleaning-duplicates", title: "Remove repeated records", description: "Make matching IDs consistent, then find and remove repeated or invalid rows.", level: "intermediate", quizIds: quizIds("data-cleaning", "intermediate", 6), challengeId: "data-cleaning-triage", estimatedHours: 2 },
        { id: "cleaning-validate", title: "Check the cleaned data", description: "Check IDs, value ranges, and row counts before you start analyzing.", level: "pro", quizIds: quizIds("data-cleaning", "pro"), estimatedHours: 2.5 },
      ]),
    ],
  },
];
