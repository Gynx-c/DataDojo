"use client";

import Link from "next/link";
import { BookmarkButton } from "@/components/bookmark-button";
import { useEffect, useMemo, useState } from "react";
import { BackButton } from "@/components/back-button";
import { challenges } from "@/lib/challenges";
import { getLocalCompletedChallengeIds } from "@/lib/progressive-quizzes";
import { hasSignedInUser } from "@/lib/progressive-quiz-service";
import { getChallengeResults } from "@/lib/supabase";

export default function ChallengesPage() {
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [toolFilter, setToolFilter] = useState("all");
  const [difficultyFilter, setDifficultyFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("newest");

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
        if (active) setLoadError("Couldn’t load your challenge history. Refresh the page or check your internet connection.");
      })
      .finally(() => {
        if (active) setLoaded(true);
      });
    return () => { active = false; };
  }, []);

  const unfinishedChallenges = useMemo(
    () => loadError ? [] : challenges.filter((challenge) => !completedIds.includes(challenge.id)),
    [loadError, completedIds],
  );
  const availableChallenges = useMemo(() => {
    const filtered = unfinishedChallenges.filter((challenge) => {
      const toolMatches = toolFilter === "all"
        || (toolFilter === "SQL" && challenge.tool === "SQL")
        || (toolFilter === "Excel" && challenge.tool === "Excel")
        || (toolFilter === "Power BI" && challenge.tool.toLowerCase().includes("power bi"))
        || (toolFilter === "Other" && !["SQL", "Excel"].includes(challenge.tool) && !challenge.tool.toLowerCase().includes("power bi"));
      return toolMatches && (difficultyFilter === "all" || challenge.difficulty === difficultyFilter);
    });

    return filtered.sort((first, second) => {
      if (sortOrder === "alphabetical") return first.title.localeCompare(second.title);
      if (sortOrder === "difficulty") {
        const difficultyOrder = ["Beginner", "Intermediate", "Advanced"];
        return difficultyOrder.indexOf(first.difficulty) - difficultyOrder.indexOf(second.difficulty)
          || first.title.localeCompare(second.title);
      }
      return challenges.indexOf(second) - challenges.indexOf(first);
    });
  }, [unfinishedChallenges, toolFilter, difficultyFilter, sortOrder]);

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <BackButton
        label="← Back"
        className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
      />
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-300">Hands-on practice</p>
        <h1 className="mt-3 text-4xl font-black tracking-tight text-slate-900 dark:text-white">Hands-on challenges</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">Practice useful data skills with realistic tasks. Work through each checklist at your own pace.</p>
      </div>

      <div className="mb-8 grid gap-4 md:grid-cols-3">
        <div className="surface-panel p-4">
          <p className="section-kicker">Quick task</p>
          <p className="mt-3 text-xl font-black tracking-tight text-slate-900 dark:text-white">CSV triage</p>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Find problems in a messy file and make its values consistent before reporting.</p>
        </div>
        <div className="surface-panel p-4">
          <p className="section-kicker">Formula task</p>
          <p className="mt-3 text-xl font-black tracking-tight text-slate-900 dark:text-white">Excel conversion</p>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Convert a spreadsheet formula to SQL, DAX, or pandas and compare the results.</p>
        </div>
        <div className="surface-panel p-4">
          <p className="section-kicker">Insight task</p>
          <p className="mt-3 text-xl font-black tracking-tight text-slate-900 dark:text-white">Executive summary</p>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Summarize the results, check an important measure, and explain what needs attention.</p>
        </div>
      </div>

      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <label className="text-sm font-semibold text-slate-800 dark:text-slate-100">
          Tool
          <select value={toolFilter} onChange={(event) => setToolFilter(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-normal dark:border-slate-700 dark:bg-slate-900">
            <option value="all">All tools</option>
            <option>SQL</option>
            <option>Excel</option>
            <option>Power BI</option>
            <option>Other</option>
          </select>
        </label>
        <label className="text-sm font-semibold text-slate-800 dark:text-slate-100">
          Difficulty
          <select value={difficultyFilter} onChange={(event) => setDifficultyFilter(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-normal dark:border-slate-700 dark:bg-slate-900">
            <option value="all">All levels</option>
            <option>Beginner</option>
            <option>Intermediate</option>
            <option>Advanced</option>
          </select>
        </label>
        <label className="text-sm font-semibold text-slate-800 dark:text-slate-100">
          Sort by
          <select value={sortOrder} onChange={(event) => setSortOrder(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-normal dark:border-slate-700 dark:bg-slate-900">
            <option value="newest">Newest (catalog order)</option>
            <option value="difficulty">Difficulty</option>
            <option value="alphabetical">Alphabetical</option>
          </select>
        </label>
      </div>
      <p className="mb-4 text-xs text-slate-500 dark:text-slate-400" aria-live="polite">
        {availableChallenges.length} {availableChallenges.length === 1 ? "challenge" : "challenges"}
      </p>

      <div className="divide-y divide-slate-200 border-y border-slate-200 dark:divide-slate-800 dark:border-slate-800">
        {availableChallenges.map((challenge) => (
          <article key={challenge.id} className="py-6 transition hover:bg-white/60 dark:hover:bg-slate-900/60">
            <div className="flex flex-wrap items-start justify-between gap-4 px-3">
              <Link href={`/challenges/${challenge.id}`} className="group min-w-0 flex-1">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">{challenge.tool} · {challenge.difficulty} · {challenge.duration}</p>
                  <h2 className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">{challenge.title}</h2>
                  <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">{challenge.goal}</p>
                </div>
                <span className="mt-3 inline-block text-sm font-semibold text-emerald-800 transition group-hover:translate-x-1 dark:text-emerald-300">
                  Start challenge →
                </span>
              </Link>
              <BookmarkButton itemType="challenge" itemId={challenge.id} title={challenge.title} />
            </div>
          </article>
        ))}
        {loaded && unfinishedChallenges.length > 0 && availableChallenges.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-600 dark:text-slate-300">No challenges match these filters.</p>
        ) : null}
        {loaded && unfinishedChallenges.length === 0 ? (
          <div className="py-8 text-center">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">You’ve finished all the challenges.</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Keep learning with a quiz.</p>
            <Link href="/quizzes" className="mt-4 inline-flex rounded-md bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white">Browse quizzes</Link>
          </div>
        ) : null}
        {!loaded ? <p className="py-6 text-sm text-slate-500 dark:text-slate-400">Loading your challenge history...</p> : null}
        {loadError ? <p className="py-6 text-sm text-rose-700 dark:text-rose-300" role="alert">{loadError}</p> : null}
      </div>
    </main>
  );
}
