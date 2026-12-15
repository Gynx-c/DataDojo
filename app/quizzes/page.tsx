import type { Metadata } from "next";
import Link from "next/link";
import { trackDetails, quizBankParsed } from "@/lib/content";
import { BackButton } from "@/components/back-button";
import { TopicQuizExplorer } from "@/components/topic-quiz-explorer";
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

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {Object.entries(trackDetails).map(([trackKey, track]) => (
          <div key={trackKey} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 inline-flex rounded-xl bg-sky-100 px-3 py-2 text-sm font-bold text-sky-700 dark:bg-sky-950 dark:text-sky-300">
              {track.label}
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">{track.label} basics</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">{track.description}</p>

            <div className="mt-5">
              <Link
                href={`/quizzes/${trackKey}`}
                className="inline-flex rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-sky-400 hover:text-sky-700 dark:border-slate-700 dark:text-slate-200"
              >
                Choose a level
              </Link>
            </div>

            <div className="mt-5 text-sm text-slate-500 dark:text-slate-400">
              {Object.values(quizBankParsed[trackKey as keyof typeof quizBankParsed]).reduce((sum, level) => sum + level.length, 0)} questions
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
