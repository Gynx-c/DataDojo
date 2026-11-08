"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BackButton } from "@/components/back-button";
import { challenges } from "@/lib/challenges";
import { getLocalCompletedChallengeIds } from "@/lib/progressive-quizzes";
import { hasSignedInUser } from "@/lib/progressive-quiz-service";
import { getChallengeResults } from "@/lib/supabase";

export default function ChallengesPage() {
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let active = true;
    void hasSignedInUser()
      .then(async (signedIn) => {
        const ids = signedIn
          ? (await getChallengeResults()).map((result) => result.challenge_id)
          : getLocalCompletedChallengeIds();
        if (active) setCompletedIds(ids);
      })
      .catch(() => {
        if (active) setLoadError("Could not check saved challenge history. Refresh or check your connection before starting another challenge.");
      })
      .finally(() => {
        if (active) setLoaded(true);
      });
    return () => { active = false; };
  }, []);

  const availableChallenges = loadError ? [] : challenges.filter((challenge) => !completedIds.includes(challenge.id));

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <BackButton
        label="← Back"
        className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
      />
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-300">Hands-on practice</p>
        <h1 className="mt-3 text-4xl font-black tracking-tight text-slate-900 dark:text-white">Interactive challenge tasks</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">Each task is built around a realistic data workflow: inspect a dataset, validate logic, translate formulas, and document the result with a working checklist.</p>
      </div>

      <div className="mb-8 grid gap-4 md:grid-cols-3">
        <div className="surface-panel p-4">
          <p className="section-kicker">Quick task</p>
          <p className="mt-3 text-xl font-black tracking-tight text-slate-900 dark:text-white">CSV triage</p>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Review messy rows, normalize values, and confirm the clean output before reporting.</p>
        </div>
        <div className="surface-panel p-4">
          <p className="section-kicker">Formula task</p>
          <p className="mt-3 text-xl font-black tracking-tight text-slate-900 dark:text-white">Excel conversion</p>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Translate spreadsheet logic into SQL, DAX, or pandas and compare how each system reads the same rule.</p>
        </div>
        <div className="surface-panel p-4">
          <p className="section-kicker">Insight task</p>
          <p className="mt-3 text-xl font-black tracking-tight text-slate-900 dark:text-white">Executive summary</p>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Summarize the signal, measure the KPI, and explain what needs attention in plain business language.</p>
        </div>
      </div>

      <div className="divide-y divide-slate-200 border-y border-slate-200 dark:divide-slate-800 dark:border-slate-800">
        {availableChallenges.map((challenge) => (
          <Link
            key={challenge.id}
            href={`/challenges/${challenge.id}`}
            className="group block py-6 transition hover:bg-white/60 dark:hover:bg-slate-900/60"
          >
            <div className="flex flex-wrap items-start justify-between gap-4 px-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">{challenge.tool} · {challenge.difficulty} · {challenge.duration}</p>
                <h2 className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">{challenge.title}</h2>
                <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">{challenge.goal}</p>
              </div>
              <span className="text-sm font-semibold text-emerald-800 transition group-hover:translate-x-1 dark:text-emerald-300">
                Start challenge →
              </span>
            </div>
          </Link>
        ))}
        {loaded && availableChallenges.length === 0 ? (
          <div className="py-8 text-center">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">You’ve completed every available challenge.</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Choose another practice area to continue learning.</p>
            <Link href="/quizzes" className="mt-4 inline-flex rounded-md bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white">Explore quizzes</Link>
          </div>
        ) : null}
        {!loaded ? <p className="py-6 text-sm text-slate-500 dark:text-slate-400">Checking your completed challenges...</p> : null}
        {loadError ? <p className="py-6 text-sm text-rose-700 dark:text-rose-300" role="alert">{loadError}</p> : null}
      </div>
    </main>
  );
}
