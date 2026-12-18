import type { Metadata } from "next";
import { BackButton } from "@/components/back-button";
import { TopicQuizExplorer } from "@/components/topic-quiz-explorer";
import { QuizCatalog } from "@/components/quiz-catalog";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Data Skills Quizzes | DataDojo",
  description: "Practice SQL, Excel, Python, Power BI, statistics, and data cleaning with focused quizzes designed to build useful data skills and confidence at every level.",
  path: "/quizzes",
});

export default function QuizzesPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <BackButton
        label="← Back"
        className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
      />
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-600">Practice</p>
        <h1 className="mt-3 text-4xl font-black tracking-tight text-slate-900 dark:text-white">Quizzes</h1>
        <p className="mt-3 max-w-2xl text-slate-600 dark:text-slate-300">
          Find a focused topic quiz or choose a complete skill and difficulty level.
        </p>
      </div>

      <TopicQuizExplorer />

      <QuizCatalog />
    </main>
  );
}
