"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { BackButton } from "@/components/back-button";
import { challenges } from "@/lib/challenges";

export default function TasksPage() {
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [secondsElapsed, setSecondsElapsed] = useState(0);

  useEffect(() => {
    try {
      const savedCompleted = window.localStorage.getItem("datadojo-task-completions");
      const savedTimer = window.localStorage.getItem("datadojo-task-timer");
      if (savedCompleted) {
        const parsed = JSON.parse(savedCompleted) as string[];
        if (Array.isArray(parsed)) setCompletedIds(parsed);
      }
      if (savedTimer) {
        const parsed = Number(savedTimer);
        if (!Number.isNaN(parsed)) setSecondsElapsed(parsed);
      }
    } catch {
      // Browser storage may be unavailable; the task page stays usable without persistence.
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem("datadojo-task-completions", JSON.stringify(completedIds));
    } catch {
      // Ignore storage failures.
    }
  }, [completedIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem("datadojo-task-timer", String(secondsElapsed));
    } catch {
      // Ignore storage failures.
    }
  }, [secondsElapsed]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setSecondsElapsed((value) => value + 1);
    }, 1000);

    return () => window.clearInterval(interval);
  }, []);

  const score = useMemo(() => {
    const total = challenges.length || 1;
    const current = completedIds.length;
    return Math.round((current / total) * 100);
  }, [completedIds]);

  const streak = useMemo(() => {
    const recent = completedIds.length > 0 ? Math.min(completedIds.length, 5) : 0;
    return recent;
  }, [completedIds]);

  const achievement = useMemo(() => {
    if (score >= 100) return "Data captain";
    if (score >= 75) return "Insight driver";
    if (score >= 50) return "Pattern spotter";
    if (score >= 25) return "Analyst in training";
    return "Starter analyst";
  }, [score]);

  const toggleChallenge = (challengeId: string) => {
    setCompletedIds((current) =>
      current.includes(challengeId) ? current.filter((item) => item !== challengeId) : [...current, challengeId],
    );
  };

  const minutes = Math.floor(secondsElapsed / 60);
  const seconds = secondsElapsed % 60;

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <BackButton
        label="← Back"
        className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
      />
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-300">Task center</p>
        <h1 className="mt-3 text-4xl font-black tracking-tight text-slate-900 dark:text-white">Interactive tasks</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">
          These tasks combine CSV inspection, formula translation, and business analysis work so your team can practice realistic analyst workflows end-to-end.
        </p>
      </div>

      <div className="mb-8 grid gap-4 md:grid-cols-3">
        <div className="surface-panel p-4">
          <p className="section-kicker">Timer</p>
          <p className="mt-3 text-2xl font-black tracking-tight text-slate-900 dark:text-white">{String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}</p>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Time spent on this task block.</p>
        </div>
        <div className="surface-panel p-4">
          <p className="section-kicker">Score</p>
          <p className="mt-3 text-2xl font-black tracking-tight text-slate-900 dark:text-white">{score}%</p>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{completedIds.length} of {challenges.length} tasks checked.</p>
        </div>
        <div className="surface-panel p-4">
          <p className="section-kicker">Badge</p>
          <p className="mt-3 text-xl font-black tracking-tight text-slate-900 dark:text-white">{achievement}</p>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Current analyst rank based on completed tasks.</p>
        </div>
      </div>

      <div className="mb-8 rounded-[28px] border border-stone-200 bg-white/70 p-5 dark:border-stone-700 dark:bg-slate-900/60">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="section-kicker">Progress</p>
            <h2 className="mt-2 text-2xl font-black tracking-tight text-slate-900 dark:text-white">Challenge momentum</h2>
          </div>
          <div className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
            {streak} day streak
          </div>
        </div>
        <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-stone-200 dark:bg-stone-800">
          <div className="h-full rounded-full bg-emerald-600 transition-all dark:bg-emerald-400" style={{ width: `${score}%` }} />
        </div>
      </div>

      <div className="mb-8 grid gap-4 md:grid-cols-3">
        <div className="surface-panel p-4">
          <p className="section-kicker">Task 01</p>
          <p className="mt-3 text-xl font-black tracking-tight text-slate-900 dark:text-white">Data review</p>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Check the dataset, flag the anomalies, and keep only the rows that are trustworthy.</p>
        </div>
        <div className="surface-panel p-4">
          <p className="section-kicker">Task 02</p>
          <p className="mt-3 text-xl font-black tracking-tight text-slate-900 dark:text-white">Excel conversion</p>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Translate your spreadsheet formula into SQL, DAX, or pandas and validate the logic behind it.</p>
        </div>
        <div className="surface-panel p-4">
          <p className="section-kicker">Task 03</p>
          <p className="mt-3 text-xl font-black tracking-tight text-slate-900 dark:text-white">Decision summary</p>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Write a concise recommendation from the numbers and explain the business impact clearly.</p>
        </div>
      </div>

      <div className="divide-y divide-slate-200 border-y border-slate-200 dark:divide-slate-800 dark:border-slate-800">
        {challenges.map((challenge) => {
          const isDone = completedIds.includes(challenge.id);
          return (
            <div key={challenge.id} className="group py-6 transition hover:bg-white/60 dark:hover:bg-slate-900/60">
              <div className="flex flex-wrap items-start justify-between gap-4 px-3">
                <div className="max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-slate-200 bg-slate-100 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {challenge.tool}
                    </span>
                    <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-amber-700 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
                      {challenge.difficulty}
                    </span>
                    <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-300">
                      {challenge.duration}
                    </span>
                  </div>
                  <h2 className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">{challenge.title}</h2>
                  <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{challenge.goal}</p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => toggleChallenge(challenge.id)}
                    className={`rounded-full px-3 py-2 text-xs font-semibold transition ${isDone ? "bg-emerald-700 text-white shadow-sm" : "border border-stone-300 text-stone-700 hover:border-stone-500 dark:border-stone-700 dark:text-stone-200"}`}
                  >
                    {isDone ? "Completed" : "Mark done"}
                  </button>
                  <Link href={`/challenges/${challenge.id}`} className="text-sm font-semibold text-emerald-800 transition hover:translate-x-1 dark:text-emerald-300">
                    Open task →
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </main>
  );
}
