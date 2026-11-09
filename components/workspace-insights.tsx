"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { trackDetails, type Track } from "@/lib/content";
import { isGuestMode } from "@/lib/guest";
import { getLocalQuizHistory, type LocalQuizHistoryEntry } from "@/lib/progressive-quizzes";
import { getQuizHistory, hasSignedInUser } from "@/lib/progressive-quiz-service";

type ActivityDay = {
  key: string;
  label: string;
  count: number;
};

function localDayKey(date: Date) {
  if (Number.isNaN(date.getTime())) return "";
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function buildActivity(history: LocalQuizHistoryEntry[], today: Date) {
  const counts = new Map<string, number>();
  const activeDays = new Set<string>();

  for (const entry of history) {
    const date = new Date(entry.completed_at);
    const key = localDayKey(date);
    if (!key || !Object.prototype.hasOwnProperty.call(trackDetails, entry.track) || (entry.score !== 0 && entry.score !== 1)) continue;
    counts.set(key, (counts.get(key) ?? 0) + 1);
    activeDays.add(key);
  }

  const days: ActivityDay[] = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));
    const key = localDayKey(date);
    return {
      key,
      label: date.toLocaleDateString(undefined, { weekday: "short" }),
      count: counts.get(key) ?? 0,
    };
  });

  const weekAnswers = days.reduce((total, day) => total + day.count, 0);
  const weekDays = days.filter((day) => day.count > 0).length;
  const maxAnswers = Math.max(1, ...days.map((day) => day.count));
  const streakDate = new Date(today);
  streakDate.setHours(0, 0, 0, 0);
  if (!activeDays.has(localDayKey(streakDate))) streakDate.setDate(streakDate.getDate() - 1);

  let streak = 0;
  while (activeDays.has(localDayKey(streakDate))) {
    streak += 1;
    streakDate.setDate(streakDate.getDate() - 1);
  }

  return { days, weekAnswers, weekDays, maxAnswers, streak };
}

export function WorkspaceInsights() {
  const [history, setHistory] = useState<LocalQuizHistoryEntry[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const signedIn = !isGuestMode() && await hasSignedInUser();
        const entries = signedIn ? await getQuizHistory() : getLocalQuizHistory();
        if (active) setHistory(entries);
      } catch {
        if (active) setLoadError("We couldn’t load your learning insights. Refresh the page or check your connection.");
      } finally {
        if (active) setLoaded(true);
      }
    })();

    return () => { active = false; };
  }, []);

  const today = new Date();
  const activity = buildActivity(history, today);
  const validHistory = history.filter((entry) =>
    Object.prototype.hasOwnProperty.call(trackDetails, entry.track)
    && (entry.score === 0 || entry.score === 1)
    && Boolean(localDayKey(new Date(entry.completed_at))),
  );
  const correctAnswers = validHistory.reduce((total, entry) => total + entry.score, 0);
  const accuracy = validHistory.length ? Math.round((correctAnswers / validHistory.length) * 100) : null;
  const answersByTrack = new Map<Track, { correct: number; answered: number }>();
  for (const entry of validHistory) {
    const track = entry.track;
    const current = answersByTrack.get(track) ?? { correct: 0, answered: 0 };
    current.correct += entry.score;
    current.answered += 1;
    answersByTrack.set(track, current);
  }
  const practicedTracks = answersByTrack.size;
  const focusTrack = [...answersByTrack.entries()]
    .sort(([, first], [, second]) => first.correct / first.answered - second.correct / second.answered)[0];
  const focusDetails = focusTrack ? trackDetails[focusTrack[0]] : null;

  return (
    <section className="glass-card relative overflow-hidden p-5 sm:p-6" aria-labelledby="workspace-insights-title">
      <div className="absolute -right-14 -top-14 h-48 w-48 rounded-full bg-emerald-200/40 blur-3xl dark:bg-emerald-700/15" />
      <div className="relative">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-stone-200 pb-4 dark:border-stone-700">
          <div>
            <p className="section-kicker">Your workspace</p>
            <h2 id="workspace-insights-title" className="mt-2 text-2xl font-black tracking-[-0.05em] text-stone-900 dark:text-stone-50">Analytics growth</h2>
          </div>
          <Link href="/dashboard" className="text-sm font-semibold text-emerald-800 transition hover:text-emerald-600 dark:text-emerald-300">
            Full progress <span aria-hidden="true">→</span>
          </Link>
        </div>

        {loadError ? (
          <p className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm leading-6 text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200" role="alert">
            {loadError}
          </p>
        ) : (
          <>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <InsightMetric label="Answer accuracy" value={!loaded ? "…" : accuracy === null ? "—" : `${accuracy}%`} detail={accuracy === null && loaded ? "Answer a quiz to get started" : "Across all answers"} />
              <InsightMetric label="Questions answered" value={loaded ? String(validHistory.length) : "…"} detail={activity.weekAnswers ? `${activity.weekAnswers} this week` : "Keep building your practice"} />
              <InsightMetric label="Topics explored" value={loaded ? `${practicedTracks} / ${Object.keys(trackDetails).length}` : "…"} detail="Skills you’ve practiced" />
              <InsightMetric label="Current streak" value={loaded ? `${activity.streak}d` : "…"} detail="Consecutive days with practice" />
            </div>

            <div className="mt-5 rounded-[22px] border border-stone-200 bg-stone-50 p-4 dark:border-stone-700 dark:bg-stone-900/80">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-stone-500 dark:text-stone-400">Practice activity</p>
                  <p className="mt-1 text-sm font-semibold text-stone-800 dark:text-stone-200">Last 7 days</p>
                </div>
                <p className="text-xs text-stone-500 dark:text-stone-400">{loaded ? `${activity.weekDays} active ${activity.weekDays === 1 ? "day" : "days"}` : "Loading…"}</p>
              </div>
              {loaded ? (
                <div className="mt-4 grid h-24 grid-cols-7 items-end gap-2" role="img" aria-label={`${activity.weekAnswers} questions answered across ${activity.weekDays} active days in the last seven days`}>
                  {activity.days.map((day) => (
                    <div key={day.key} className="flex h-full flex-col items-center justify-end gap-1.5">
                      <div className="flex h-16 w-full items-end rounded-t-lg bg-stone-200/80 dark:bg-stone-800">
                        <div
                          className="w-full rounded-t-lg bg-emerald-600 dark:bg-emerald-400"
                          style={{ height: `${day.count ? Math.max(10, (day.count / activity.maxAnswers) * 100) : 3}%` }}
                          title={`${day.count} questions`}
                        />
                      </div>
                      <span className="text-[10px] text-stone-500 dark:text-stone-400">{day.label}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-5 h-16 text-sm text-stone-500 dark:text-stone-400" role="status">Loading your activity…</p>
              )}
            </div>

            <div className="mt-4 flex flex-col gap-3 rounded-[22px] border border-emerald-200/80 bg-emerald-50/70 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/30 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-800 dark:text-emerald-300">
                  {focusDetails ? "Suggested practice" : "Ready when you are"}
                </p>
                <p className="mt-1 font-bold text-stone-900 dark:text-stone-50">
                  {focusDetails ? `${focusDetails.label} · ${focusTrack?.[1].correct}/${focusTrack?.[1].answered} correct` : "Choose a topic to begin"}
                </p>
                <p className="mt-1 text-xs leading-5 text-stone-600 dark:text-stone-300">
                  {focusDetails ? "A chance to reinforce this skill with a few more questions." : "Your activity will turn into useful insights as you practice."}
                </p>
              </div>
              <Link
                href={focusTrack ? `/quizzes/${focusTrack[0]}` : "/quizzes"}
                className="inline-flex shrink-0 items-center justify-center rounded-full bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-stone-700 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-white"
              >
                {focusDetails ? "Practice now" : "Browse quizzes"}
                <span className="ml-2" aria-hidden="true">→</span>
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

function InsightMetric({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div className="rounded-[20px] border border-stone-200 bg-white/70 p-3.5 dark:border-stone-700 dark:bg-stone-950/50">
      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-500 dark:text-stone-400">{label}</p>
      <p className="mt-2 text-2xl font-black tracking-[-0.05em] text-stone-900 dark:text-stone-50">{value}</p>
      <p className="mt-1 text-[11px] leading-4 text-stone-500 dark:text-stone-400">{detail}</p>
    </div>
  );
}
