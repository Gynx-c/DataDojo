"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { isGuestMode } from "@/lib/guest";
import { getLocalCompletedChallengeIds, getLocalQuizHistory } from "@/lib/progressive-quizzes";
import { challenges } from "@/lib/challenges";
import { quizBankParsed, type Level, type Track } from "@/lib/content";
import type { RoadmapItem, Swimlane } from "@/lib/learning-paths";
import { learningPaths } from "@/lib/learning-paths";
import { getChallengeResults } from "@/lib/supabase";
import { getQuizHistory, getUserProgress, hasSignedInUser } from "@/lib/progressive-quiz-service";

type RoadmapProgress = {
  completedQuizIds: Set<string>;
  completedChallengeIds: Set<string>;
  activeTracks: Set<string>;
};

type RoadmapItemStatus = "done" | "in-progress" | "locked";
const stages: Level[] = ["beginner", "intermediate", "pro"];

function resolveItemStatuses(items: RoadmapItem[], progress: RoadmapProgress) {
  const statuses = new Map<string, RoadmapItemStatus>();

  for (const item of items) {
    const prerequisitesMet = (item.prerequisites ?? []).every(
      (prerequisite) => statuses.get(prerequisite) === "done",
    );
    if (!prerequisitesMet) {
      statuses.set(item.id, "locked");
      continue;
    }

    const quizIds = item.linkedQuizIds ?? [];
    const completedQuizCount = quizIds.filter((id) => progress.completedQuizIds.has(id)).length;
    const quizComplete = quizIds.length === 0 || completedQuizCount >= Math.ceil(quizIds.length * 0.8);
    const challengeIds = item.linkedChallengeIds ?? [];
    const challengesComplete = challengeIds.every((id) => progress.completedChallengeIds.has(id));
    statuses.set(item.id, quizComplete && challengesComplete ? "done" : "in-progress");
  }

  return statuses;
}

function getQuizHref(track: Track, quizIds: string[]) {
  const levels = Object.entries(quizBankParsed[track]) as Array<[Level, typeof quizBankParsed[Track][Level]]>;
  const level = levels.find(([, questions]) => questions.some((question) => quizIds.includes(question.id)))?.[0];
  return level ? `/quizzes/${track}/${level}` : `/quizzes/${track}`;
}

function getItemHref(lane: Swimlane, item: RoadmapItem) {
  const challengeId = item.linkedChallengeIds?.[0];
  if (challengeId && challenges.some((challenge) => challenge.id === challengeId)) {
    return `/challenges/${challengeId}`;
  }

  const track = lane.id as Track;
  return getQuizHref(track, item.linkedQuizIds ?? []);
}

function StatusMark({ status }: { status: RoadmapItemStatus }) {
  if (status === "done") {
    return <span aria-label="Completed" title="Completed" className="text-emerald-700 dark:text-emerald-300">✓</span>;
  }
  if (status === "locked") {
    return <span aria-label="Locked" title="Finish earlier steps to unlock" className="text-stone-400">🔒</span>;
  }
  return <span aria-label="In progress" title="In progress" className="text-amber-700 dark:text-amber-300">●</span>;
}

export function RoadmapSwimlanes() {
  const [progress, setProgress] = useState<RoadmapProgress>({
    completedQuizIds: new Set(),
    completedChallengeIds: new Set(),
    activeTracks: new Set(),
  });
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const signedIn = !isGuestMode() && await hasSignedInUser();
        if (signedIn) {
          const [quizHistory, challengeResults, userProgress] = await Promise.all([
            getQuizHistory(),
            getChallengeResults(),
            getUserProgress(),
          ]);
          if (!active) return;
          setProgress({
            completedQuizIds: new Set(quizHistory.map((entry) => entry.quiz_id)),
            completedChallengeIds: new Set(challengeResults.map((entry) => entry.challenge_id)),
            activeTracks: new Set(userProgress.filter((entry) => entry.quizzes_completed > 0).map((entry) => entry.track)),
          });
        } else {
          const quizHistory = getLocalQuizHistory();
          if (!active) return;
          setProgress({
            completedQuizIds: new Set(quizHistory.map((entry) => entry.quiz_id)),
            completedChallengeIds: new Set(getLocalCompletedChallengeIds()),
            activeTracks: new Set(quizHistory.filter((entry) => entry.quiz_id).map((entry) => entry.track)),
          });
        }
      } catch {
        if (active) setLoadError("We couldn’t load your quiz and challenge progress. Refresh the page or check your internet connection.");
      } finally {
        if (active) setLoaded(true);
      }
    })();

    return () => { active = false; };
  }, []);

  const path = learningPaths[0];
  const laneStatuses = useMemo(
    () => new Map(path.swimlanes.map((lane) => [lane.id, resolveItemStatuses(lane.items, progress)])),
    [path.swimlanes, progress],
  );

  return (
    <section id="roadmap-learning-paths" className="container-shell pb-20" aria-labelledby="roadmap-heading">
      <div className="section-header">
        <div>
          <p className="section-kicker">Practice progress</p>
          <h2 id="roadmap-heading" className="mt-2 text-3xl font-black tracking-[-0.06em] text-stone-900 dark:text-stone-50">
            {path.title}
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-stone-600 dark:text-stone-300">{path.description}</p>
        </div>
        <Link href="/roadmaps" className="premium-link">
          View all progress <span aria-hidden="true">→</span>
        </Link>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-stone-600 dark:text-stone-300" aria-label="Roadmap legend">
        <span className="inline-flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />Beginner</span>
        <span className="inline-flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-amber-500" />Intermediate</span>
        <span className="inline-flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-rose-500" />Advanced</span>
        <span className="ml-auto inline-flex items-center gap-2"><span className="text-emerald-700 dark:text-emerald-300">✓</span>Done <span className="text-amber-700 dark:text-amber-300">●</span>In progress <span className="text-stone-400">🔒</span>Locked</span>
      </div>

      {!loaded ? <p className="mb-3 text-sm text-stone-500 dark:text-stone-400">Loading your learning progress…</p> : null}
      {loadError ? <p className="mb-3 rounded-xl border border-rose-300 bg-rose-50 p-3 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200" role="alert">{loadError}</p> : null}

      <div
        className="overflow-x-auto rounded-3xl border border-stone-200 bg-white/50 pb-2 dark:border-stone-700 dark:bg-stone-900/40"
        tabIndex={0}
        aria-label="Tool progress roadmap. Scroll horizontally to see every stage."
      >
        <div className="min-w-[1180px]">
          <div className="grid grid-cols-[150px_minmax(410px,2fr)_minmax(410px,2fr)_minmax(210px,1fr)] border-b border-stone-200 dark:border-stone-700">
            <div className="px-4 py-4 text-xs font-semibold uppercase tracking-[0.16em] text-stone-500 dark:text-stone-400">Tool</div>
            {stages.map((stage) => (
              <div
                key={stage}
                className={`border-l px-4 py-4 text-sm font-bold uppercase tracking-[0.14em] ${stage === "beginner" ? "border-emerald-200 text-emerald-800 dark:border-emerald-900 dark:text-emerald-300" : stage === "intermediate" ? "border-amber-200 text-amber-800 dark:border-amber-900 dark:text-amber-300" : "border-rose-200 text-rose-800 dark:border-rose-900 dark:text-rose-300"}`}
              >
                {stage}
              </div>
            ))}
          </div>

          {path.swimlanes.map((lane) => {
            const statuses = laneStatuses.get(lane.id) ?? new Map<string, RoadmapItemStatus>();
            return (
              <div key={lane.id} className="grid grid-cols-[150px_minmax(410px,2fr)_minmax(410px,2fr)_minmax(210px,1fr)] border-b border-stone-200 last:border-b-0 dark:border-stone-700">
                <div className="px-4 py-5">
                  <p className="text-sm font-black text-stone-900 dark:text-stone-50">
                    <span aria-hidden="true" className="mr-2 text-emerald-700 dark:text-emerald-300">{lane.icon}</span>
                    {lane.toolName}
                  </p>
                  {progress.activeTracks.has(lane.id) ? <p className="mt-2 text-[10px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">Progress started</p> : null}
                </div>

                {stages.map((stage) => (
                  <div
                    key={stage}
                    className={`flex flex-row items-stretch gap-3 border-l p-3 ${stage === "beginner" ? "border-emerald-200/70 dark:border-emerald-900/70" : stage === "intermediate" ? "border-amber-200/70 dark:border-amber-900/70" : "border-rose-200/70 dark:border-rose-900/70"}`}
                  >
                    {lane.items.filter((item) => item.level === stage).map((item) => {
                      const status = statuses.get(item.id) ?? "locked";
                      const color = stage === "beginner"
                        ? "border-emerald-200 dark:border-emerald-900"
                        : stage === "intermediate"
                          ? "border-amber-200 dark:border-amber-900"
                          : "border-rose-200 dark:border-rose-900";
                      const card = (
                        <>
                          <span className="flex items-start justify-between gap-3">
                            <span className="text-sm font-bold text-stone-900 dark:text-stone-50">{item.title}</span>
                            <StatusMark status={status} />
                          </span>
                          <span className="mt-2 block text-xs leading-5 text-stone-600 dark:text-stone-300">{item.description}</span>
                          <span className="mt-3 block text-[11px] font-semibold text-stone-500 dark:text-stone-400">
                            {item.estimatedHours} {item.estimatedHours === 1 ? "hour" : "hours"}
                            {item.linkedChallengeIds?.length ? " · Quiz + challenge" : " · Quiz"}
                          </span>
                          {status === "locked" ? <span className="mt-2 block text-[11px] font-semibold text-stone-500 dark:text-stone-400">Complete the previous step to unlock</span> : null}
                        </>
                      );
                      return status === "locked" ? (
                        <div
                          key={item.id}
                          aria-disabled="true"
                          className={`min-h-36 min-w-[185px] flex-1 cursor-not-allowed rounded-2xl border bg-stone-100/80 p-4 opacity-65 dark:bg-stone-950/70 ${color}`}
                        >
                          {card}
                        </div>
                      ) : (
                        <Link
                          key={item.id}
                          href={getItemHref(lane, item)}
                          className={`min-h-36 min-w-[185px] flex-1 rounded-2xl border bg-white/90 p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:bg-stone-950/80 ${color}`}
                        >
                          {card}
                        </Link>
                      );
                    })}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>
      <p className="mt-3 text-xs leading-5 text-stone-500 dark:text-stone-400">
        Quiz steps are complete after at least 80% of their linked questions are answered. Challenge steps also require the linked challenge to be completed. Scroll horizontally to explore all stages on smaller screens.
      </p>
    </section>
  );
}
