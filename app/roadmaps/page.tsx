"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BackButton } from "@/components/back-button";
import type { Track } from "@/lib/content";
import { isGuestMode } from "@/lib/guest";
import { getLocalLearningPathProgress, setLocalLearningPathMilestone } from "@/lib/learning-path-progress";
import { isLearningPathMilestone, isLearningPathTrack, learningPaths } from "@/lib/learning-path-milestones";
import { hasSignedInUser } from "@/lib/progressive-quiz-service";
import { getLearningPathProgress, saveLearningPathProgress } from "@/lib/supabase";

const tracks = Object.keys(learningPaths) as Track[];
type ProgressByTrack = Record<Track, string[]>;

function emptyProgress(): ProgressByTrack {
  return {
    sql: [],
    excel: [],
    powerbi: [],
    python: [],
    statistics: [],
    "data-cleaning": [],
  };
}

function validProgress(rows: Array<{ track: string; milestone_id: string }>): ProgressByTrack {
  const progress = emptyProgress();
  for (const row of rows) {
    if (isLearningPathTrack(row.track) && isLearningPathMilestone(row.track, row.milestone_id)) {
      progress[row.track].push(row.milestone_id);
    }
  }
  return progress;
}

export default function RoadmapsPage() {
  const [selectedTrack, setSelectedTrack] = useState<Track>("sql");
  const [progressByTrack, setProgressByTrack] = useState<ProgressByTrack>(emptyProgress);
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [loadError, setLoadError] = useState("");
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const signedIn = !isGuestMode() && await hasSignedInUser();
        const rows = signedIn ? await getLearningPathProgress() : getLocalLearningPathProgress();
        if (!active) return;
        setIsSignedIn(signedIn);
        setProgressByTrack(validProgress(rows));
      } catch {
        if (active) setLoadError("Could not load learning-path progress. Check your connection and confirm the latest Supabase migration has been applied, then refresh.");
      } finally {
        if (active) setLoaded(true);
      }
    })();
    return () => { active = false; };
  }, []);

  const path = learningPaths[selectedTrack];
  const completedIds = progressByTrack[selectedTrack];
  const completedCount = completedIds.length;
  const completionPercent = Math.round((completedCount / path.milestones.length) * 100);

  const toggleMilestone = async (milestoneId: string) => {
    const completed = !completedIds.includes(milestoneId);
    setSavingId(milestoneId);
    setSaveError("");
    try {
      if (isSignedIn) {
        await saveLearningPathProgress(selectedTrack, milestoneId, completed);
      } else {
        setLocalLearningPathMilestone({ track: selectedTrack, milestone_id: milestoneId }, completed);
      }
      setProgressByTrack((current) => ({
        ...current,
        [selectedTrack]: completed
          ? [...current[selectedTrack], milestoneId]
          : current[selectedTrack].filter((id) => id !== milestoneId),
      }));
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Could not save this milestone. Please try again.");
    } finally {
      setSavingId(null);
    }
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <BackButton
        label="← Back"
        className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-stone-600 transition hover:text-stone-950 dark:text-stone-300 dark:hover:text-white"
      />

      <header className="mb-8 border-b border-stone-300 pb-6 dark:border-stone-700">
        <p className="section-kicker">Guided learning</p>
        <h1 className="mt-2 text-4xl font-black tracking-tight">Learning roadmaps</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-stone-600 dark:text-stone-300">
          Choose a skill and follow a practical sequence of milestones, with direct links to quizzes and hands-on practice.
        </p>
      </header>

      {!loaded ? <p className="mb-5 text-sm text-stone-500 dark:text-stone-400">Loading your saved progress…</p> : null}
      {loadError ? <p className="mb-5 rounded-xl border border-rose-300 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200" role="alert">{loadError}</p> : null}

      {loaded && !isSignedIn ? (
        <p className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4 text-sm leading-6 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-100">
          Your progress is saved in this browser. <Link href="/login" className="font-bold underline underline-offset-2">Sign in</Link> to sync milestones across devices.
        </p>
      ) : null}

      <section aria-label="Choose a learning path" className="mb-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {tracks.map((track) => {
          const trackPath = learningPaths[track];
          const done = progressByTrack[track].length;
          const percent = Math.round((done / trackPath.milestones.length) * 100);
          const selected = track === selectedTrack;
          return (
            <button
              key={track}
              type="button"
              aria-pressed={selected}
              onClick={() => {
                setSelectedTrack(track);
                setSaveError("");
              }}
              className={`rounded-2xl border p-4 text-left transition ${selected ? "border-emerald-700 bg-emerald-50 shadow-sm dark:border-emerald-400 dark:bg-emerald-950/40" : "border-stone-200 bg-white/70 hover:border-emerald-400 dark:border-stone-700 dark:bg-stone-900/60"}`}
            >
              <span className="flex items-center justify-between gap-3">
                <span className="font-bold text-stone-900 dark:text-white">{trackPath.label}</span>
                <span className="text-xs font-semibold text-stone-500 dark:text-stone-400">{done}/{trackPath.milestones.length}</span>
              </span>
              <span className="mt-3 block h-1.5 overflow-hidden rounded-full bg-stone-200 dark:bg-stone-700">
                <span className="block h-full rounded-full bg-emerald-600 transition-all dark:bg-emerald-400" style={{ width: `${percent}%` }} />
              </span>
            </button>
          );
        })}
      </section>

      <section aria-labelledby="selected-roadmap-title" className="rounded-3xl border border-stone-200 bg-white/70 p-5 shadow-sm dark:border-stone-700 dark:bg-stone-900/50 sm:p-7">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-stone-200 pb-5 dark:border-stone-700">
          <div>
            <p className="section-kicker">{path.milestones.length} milestones</p>
            <h2 id="selected-roadmap-title" className="mt-2 text-3xl font-black tracking-tight">{path.label} roadmap</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-stone-600 dark:text-stone-300">{path.description}</p>
          </div>
          <div className="min-w-36">
            <p className="text-sm font-semibold text-stone-600 dark:text-stone-300">{completedCount} of {path.milestones.length} complete</p>
            <p className="mt-1 text-2xl font-black text-emerald-800 dark:text-emerald-300">{completionPercent}%</p>
          </div>
        </div>

        <ol className="divide-y divide-stone-200 dark:divide-stone-700">
          {path.milestones.map((milestone, index) => {
            const completed = completedIds.includes(milestone.id);
            return (
              <li key={milestone.id} className="py-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                  <label className="flex flex-1 cursor-pointer items-start gap-3">
                    <input
                      type="checkbox"
                      checked={completed}
                      disabled={!loaded || Boolean(loadError) || savingId === milestone.id}
                      onChange={() => void toggleMilestone(milestone.id)}
                      className="mt-1 h-5 w-5 rounded border-stone-400 text-emerald-700 focus:ring-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
                    />
                    <span>
                      <span className="block text-xs font-semibold uppercase tracking-[0.16em] text-stone-500 dark:text-stone-400">
                        Step {String(index + 1).padStart(2, "0")} · {milestone.level}
                      </span>
                      <span className={`mt-1 block text-lg font-bold ${completed ? "text-stone-500 line-through dark:text-stone-400" : "text-stone-900 dark:text-white"}`}>
                        {milestone.title}
                      </span>
                      <span className="mt-1 block max-w-3xl text-sm leading-6 text-stone-600 dark:text-stone-300">{milestone.description}</span>
                    </span>
                  </label>
                  <div className="flex flex-wrap gap-2 pl-8 sm:max-w-sm sm:justify-end sm:pl-0">
                    {milestone.resources.map((resource) => (
                      <Link
                        key={`${resource.href}:${resource.label}`}
                        href={resource.href}
                        className="rounded-full border border-stone-300 px-3 py-1.5 text-xs font-semibold text-stone-700 transition hover:border-emerald-600 hover:text-emerald-800 dark:border-stone-600 dark:text-stone-200 dark:hover:border-emerald-400 dark:hover:text-emerald-200"
                      >
                        {resource.label} →
                      </Link>
                    ))}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
        {saveError ? <p className="mt-4 rounded-xl border border-rose-300 bg-rose-50 p-3 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200" role="alert">{saveError}</p> : null}
        <p className="mt-4 text-xs leading-5 text-stone-500 dark:text-stone-400">
          Mark a milestone complete when you feel confident with it. You can revisit steps and change your progress at any time.
        </p>
      </section>
    </main>
  );
}
