"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { BookmarkButton } from "@/components/bookmark-button";
import { levelDetails, trackDetails, quizBankParsed, type Level, type Track } from "@/lib/content";

type ToolFilter = "all" | "sql" | "excel" | "powerbi" | "other";
type SortOrder = "newest" | "difficulty" | "alphabetical";

const tracks = Object.keys(trackDetails) as Track[];
const levels = Object.keys(levelDetails) as Level[];

const quizLevels = tracks.flatMap((track, trackIndex) =>
  levels.map((level, levelIndex) => ({
    id: `${track}-${level}`,
    track,
    level,
    title: `${trackDetails[track].label} ${levelDetails[level].label}`,
    description: trackDetails[track].description,
    questionCount: quizBankParsed[track][level].length,
    sourceOrder: trackIndex * levels.length + levelIndex,
  })),
);

function getToolFilter(track: Track): ToolFilter {
  if (track === "sql" || track === "excel" || track === "powerbi") return track;
  return "other";
}

export function QuizCatalog() {
  const [tool, setTool] = useState<ToolFilter>("all");
  const [difficulty, setDifficulty] = useState<Level | "all">("all");
  const [sort, setSort] = useState<SortOrder>("newest");

  const visibleQuizLevels = useMemo(() => {
    const filtered = quizLevels.filter((item) =>
      (tool === "all" || getToolFilter(item.track) === tool)
      && (difficulty === "all" || item.level === difficulty),
    );

    return filtered.sort((first, second) => {
      if (sort === "alphabetical") return first.title.localeCompare(second.title);
      if (sort === "difficulty") {
        return levels.indexOf(first.level) - levels.indexOf(second.level) || first.title.localeCompare(second.title);
      }
      return second.sourceOrder - first.sourceOrder;
    });
  }, [tool, difficulty, sort]);

  return (
    <section aria-label="Quiz library">
      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <label className="text-sm font-semibold text-slate-800 dark:text-slate-100">
          Tool
          <select value={tool} onChange={(event) => setTool(event.target.value as ToolFilter)} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-normal dark:border-slate-700 dark:bg-slate-900">
            <option value="all">All tools</option>
            <option value="sql">SQL</option>
            <option value="excel">Excel</option>
            <option value="powerbi">Power BI</option>
            <option value="other">Other tools</option>
          </select>
        </label>
        <label className="text-sm font-semibold text-slate-800 dark:text-slate-100">
          Difficulty
          <select value={difficulty} onChange={(event) => setDifficulty(event.target.value as Level | "all")} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-normal dark:border-slate-700 dark:bg-slate-900">
            <option value="all">All levels</option>
            {levels.map((level) => <option key={level} value={level}>{levelDetails[level].label}</option>)}
          </select>
        </label>
        <label className="text-sm font-semibold text-slate-800 dark:text-slate-100">
          Sort by
          <select value={sort} onChange={(event) => setSort(event.target.value as SortOrder)} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-normal dark:border-slate-700 dark:bg-slate-900">
            <option value="newest">Newest (catalog order)</option>
            <option value="difficulty">Difficulty</option>
            <option value="alphabetical">Alphabetical</option>
          </select>
        </label>
      </div>

      <p className="mb-4 text-xs text-slate-500 dark:text-slate-400" aria-live="polite">
        {visibleQuizLevels.length} {visibleQuizLevels.length === 1 ? "quiz" : "quizzes"}
      </p>
      {visibleQuizLevels.length ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visibleQuizLevels.map((item) => (
            <article key={item.id} className="flex flex-col rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-4 inline-flex w-fit rounded-xl bg-sky-100 px-3 py-2 text-sm font-bold text-sky-700 dark:bg-sky-950 dark:text-sky-300">
                {trackDetails[item.track].label}
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">{item.title}</h2>
              <p className="mt-3 flex-1 text-sm leading-6 text-slate-600 dark:text-slate-300">{item.description}</p>
              <p className="mt-5 text-sm text-slate-500 dark:text-slate-400">{item.questionCount} questions</p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <Link href={`/quizzes/${item.track}/${item.level}`} className="inline-flex w-fit rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-sky-400 hover:text-sky-700 dark:border-slate-700 dark:text-slate-200">
                  Start quiz
                </Link>
                <BookmarkButton itemType="quiz" itemId={`level:${item.track}:${item.level}`} title={item.title} />
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="rounded-2xl border border-dashed border-slate-300 p-6 text-sm text-slate-600 dark:border-slate-700 dark:text-slate-300">
          No quizzes match these filters.
        </p>
      )}
    </section>
  );
}
