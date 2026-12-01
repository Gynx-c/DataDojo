"use client";

import Link from "next/link";
import Image from "next/image";
import { type ChangeEvent, type FormEvent, useEffect, useState } from "react";
import { BackButton } from "@/components/back-button";
import { getLevelDisplayName, getQuizQuestionPrompt, getTrackDisplayName, trackDetails, type Track } from "@/lib/content";
import { getAchievements } from "@/lib/achievements";
import { getGuestChallengeResults, getGuestProfile, getGuestQuizResults, isGuestMode, setGuestMode } from "@/lib/guest";
import { ChallengeResult, getChallengeResults, getProfile, getQuizResults, isSupabaseConfigured, ProfileRecord, QuizResult, saveAccountProfile, signOut } from "@/lib/supabase";
import { formatChosenQuizAnswer, getLocalPreservedBadgeIds, getLocalProgress, getLocalQuizHistory, resetLocalQuizProgress, type LocalQuizHistoryEntry, type UserProgress } from "@/lib/progressive-quizzes";
import { getPreservedBadgeIds, getQuizHistory, getUserProgress, hasSignedInUser, resetQuizProgress } from "@/lib/progressive-quiz-service";

export default function DashboardPage() {
  const [profile, setProfile] = useState<Awaited<ReturnType<typeof getProfile>>>(null);
  const [results, setResults] = useState<QuizResult[]>([]);
  const [challengeResults, setChallengeResults] = useState<ChallengeResult[]>([]);
  const [quizHistory, setQuizHistory] = useState<LocalQuizHistoryEntry[]>([]);
  const [userProgress, setUserProgress] = useState<UserProgress[]>([]);
  const [preservedBadgeIds, setPreservedBadgeIds] = useState<string[]>([]);
  const [resultsAvailable, setResultsAvailable] = useState(true);
  const [challengeResultsAvailable, setChallengeResultsAvailable] = useState(true);
  const [historyAvailable, setHistoryAvailable] = useState(true);
  const [progressAvailable, setProgressAvailable] = useState(true);
  const [analyticsTrack, setAnalyticsTrack] = useState<"all" | Track>("all");
  const [resetScope, setResetScope] = useState<"all" | Track>("all");
  const [resetConfirmation, setResetConfirmation] = useState("");
  const [resetPromptOpen, setResetPromptOpen] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [resetMessage, setResetMessage] = useState("");
  const [exportingPdf, setExportingPdf] = useState(false);
  const [pdfExportError, setPdfExportError] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isGuestMode()) {
      setProfile(getGuestProfile());
      setResults(getGuestQuizResults());
      setChallengeResults(getGuestChallengeResults());
      setQuizHistory(getLocalQuizHistory());
      setUserProgress(Object.keys(trackDetails).map((track) => getLocalProgress(track as Track)));
      setPreservedBadgeIds(getLocalPreservedBadgeIds());
      setResultsAvailable(true);
      setChallengeResultsAvailable(true);
      setHistoryAvailable(true);
      setProgressAvailable(true);
      setLoading(false);
      return;
    }

    if (!isSupabaseConfigured()) {
      setLoading(false);
      return;
    }

    void Promise.allSettled([getProfile(), getQuizResults(), getChallengeResults(), getQuizHistory(), getUserProgress(), getPreservedBadgeIds()])
      .then(([profileResult, resultsResult, challengeResultsResult, historyResult, progressResult, badgesResult]) => {
        if (profileResult.status === "fulfilled") {
          setProfile(profileResult.value);
        } else {
          setError("You’re signed in, but we couldn’t load your profile. Refresh the page or contact support.");
        }

        if (resultsResult.status === "fulfilled") {
          setResults(resultsResult.value);
        } else {
          setResultsAvailable(false);
        }

        if (challengeResultsResult.status === "fulfilled") {
          setChallengeResults(challengeResultsResult.value);
        } else {
          setChallengeResultsAvailable(false);
        }
        if (historyResult.status === "fulfilled") setQuizHistory(historyResult.value);
        else setHistoryAvailable(false);
        if (progressResult.status === "fulfilled") setUserProgress(progressResult.value);
        else setProgressAvailable(false);
        if (badgesResult.status === "fulfilled") setPreservedBadgeIds(badgesResult.value);
      })
      .finally(() => setLoading(false));
  }, []);

  const averageScore = results.length
    ? Math.round(results.reduce((total, result) => total + (result.score / result.total_questions) * 100, 0) / results.length)
    : 0;
  const completedTracks = new Set(results.map((result) => result.track)).size;
  const achievements = getAchievements(results, challengeResults.length, preservedBadgeIds);
  const validQuizHistory = quizHistory.filter((entry) =>
    Object.prototype.hasOwnProperty.call(trackDetails, entry.track)
    && (entry.level === "beginner" || entry.level === "intermediate" || entry.level === "pro")
    && (entry.score === 0 || entry.score === 1)
    && Boolean(getLocalDayKey(new Date(entry.completed_at))),
  );
  const analyticsHistory = analyticsTrack === "all"
    ? validQuizHistory
    : validQuizHistory.filter((entry) => entry.track === analyticsTrack);
  const analyticsCorrect = analyticsHistory.reduce((total, entry) => total + entry.score, 0);
  const analyticsAccuracy = analyticsHistory.length ? Math.round((analyticsCorrect / analyticsHistory.length) * 100) : null;
  const reportCorrectAnswers = validQuizHistory.reduce((total, entry) => total + entry.score, 0);
  const reportMissedAnswers = validQuizHistory.length - reportCorrectAnswers;
  const reportAccuracy = validQuizHistory.length
    ? Math.round((reportCorrectAnswers / validQuizHistory.length) * 100)
    : 0;
  const reportByTrack = Object.entries(trackDetails).map(([track, details]) => {
    const entries = validQuizHistory.filter((entry) => entry.track === track);
    const correct = entries.reduce((total, entry) => total + entry.score, 0);
    return {
      track: track as Track,
      label: details.label,
      answered: entries.length,
      correct,
      missed: entries.length - correct,
      accuracy: entries.length ? Math.round((correct / entries.length) * 100) : null,
    };
  });
  const difficultyStats = (["beginner", "intermediate", "pro"] as const).map((level) => {
    const levelHistory = analyticsHistory.filter((entry) => entry.level === level);
    const correct = levelHistory.reduce((total, entry) => total + entry.score, 0);
    return {
      level,
      answered: levelHistory.length,
      correct,
      failed: levelHistory.length - correct,
    };
  });
  const today = new Date();
  const todayKey = getLocalDayKey(today);
  const activityByDay = new Map<string, number>();
  const historyDays = new Set<string>();
  for (const entry of analyticsHistory) {
    const dayKey = getLocalDayKey(new Date(entry.completed_at));
    if (!dayKey) continue;
    activityByDay.set(dayKey, (activityByDay.get(dayKey) ?? 0) + 1);
    historyDays.add(dayKey);
  }
  const weeklyActivity = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));
    const dayKey = getLocalDayKey(date);
    return {
      dayKey,
      label: date.toLocaleDateString(undefined, { weekday: "short" }),
      count: activityByDay.get(dayKey) ?? 0,
    };
  });
  const weeklyQuestionCount = weeklyActivity.reduce((sum, day) => sum + day.count, 0);
  const activeDaysThisWeek = weeklyActivity.filter((day) => day.count > 0).length;
  const maxDailyActivity = Math.max(1, ...weeklyActivity.map((day) => day.count));
  const analyticsLatestEntry = analyticsHistory.reduce<LocalQuizHistoryEntry | null>(
    (latest, entry) => !latest || entry.completed_at > latest.completed_at ? entry : latest,
    null,
  );
  const analyticsProgress = analyticsTrack === "all"
    ? null
    : userProgress.find((entry) => entry.track === analyticsTrack) ?? null;
  const streakCursor = new Date(today);
  streakCursor.setHours(0, 0, 0, 0);
  if (!historyDays.has(todayKey)) streakCursor.setDate(streakCursor.getDate() - 1);
  let practiceStreak = 0;
  while (historyDays.has(getLocalDayKey(streakCursor))) {
    practiceStreak += 1;
    streakCursor.setDate(streakCursor.getDate() - 1);
  }
  const accuracyByTrack = new Map<string, { correct: number; answered: number }>();
  for (const entry of validQuizHistory) {
    const current = accuracyByTrack.get(entry.track) ?? { correct: 0, answered: 0 };
    current.correct += entry.score;
    current.answered += 1;
    accuracyByTrack.set(entry.track, current);
  }
  const focusTrack = [...accuracyByTrack.entries()]
    .filter(([track, stats]) => Object.prototype.hasOwnProperty.call(trackDetails, track) && stats.answered > 0)
    .sort(([, a], [, b]) => a.correct / a.answered - b.correct / b.answered)[0];
  const focusTrackDetails = focusTrack ? trackDetails[focusTrack[0] as Track] : null;
  const focusAccuracy = focusTrack ? Math.round((focusTrack[1].correct / focusTrack[1].answered) * 100) : null;
  const learnerName = profile?.full_name.trim().split(/\s+/)[0] || "learner";

  const handleExportPdf = async () => {
    setExportingPdf(true);
    setPdfExportError("");
    try {
      const { downloadQuizReportPdf } = await import("@/lib/quiz-report-pdf");
      downloadQuizReportPdf({
        learnerName: profile?.full_name || "DataDojo learner",
        email: profile?.email || "",
        quizResults: results,
        questionHistory: validQuizHistory,
      });
    } catch (exportError) {
      setPdfExportError(exportError instanceof Error ? exportError.message : "We couldn’t create your PDF report. Please try again.");
    } finally {
      setExportingPdf(false);
    }
  };

  const handleResetProgress = async () => {
    if (resetConfirmation !== "RESET") return;
    setResetting(true);
    setResetMessage("");
    try {
      const signedIn = await hasSignedInUser();
      if (signedIn) {
        await resetQuizProgress(resetScope === "all" ? undefined : resetScope);
      } else {
        resetLocalQuizProgress(resetScope === "all" ? undefined : resetScope);
      }
      window.location.reload();
    } catch (resetError) {
      setResetMessage(resetError instanceof Error ? resetError.message : "We couldn’t reset your quiz progress. Please try again.");
      setResetting(false);
    }
  };

  const handleSignOut = async () => {
    if (isGuestMode()) {
      setGuestMode(false);
      window.location.href = "/";
      return;
    }

    await signOut();
    window.location.href = "/";
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[color:var(--background)] px-4 text-stone-600 dark:text-stone-300">
        <p>Loading your progress...</p>
      </main>
    );
  }

  if ((!isSupabaseConfigured() && !isGuestMode()) || !profile) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[color:var(--background)] px-4 text-stone-900 dark:text-stone-50">
        <div className="w-full max-w-md rounded-[30px] border border-stone-200 bg-white/80 p-8 text-center shadow-[0_22px_60px_rgba(17,17,17,0.08)] dark:border-stone-700 dark:bg-stone-900/80">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-stone-900 text-lg font-black text-stone-50">D</div>
          <h1 className="mt-6 text-3xl font-black tracking-[-0.06em]">Your progress, all in one place</h1>
          <p className="mt-3 text-sm leading-6 text-stone-600 dark:text-stone-300">
            {isSupabaseConfigured()
              ? "Sign in to see your profile and saved quiz results."
              : "Accounts aren’t set up yet. You can continue as a guest."}
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/login" className="rounded-full bg-stone-900 px-5 py-2.5 text-sm font-semibold text-stone-50 hover:bg-stone-700">Log in</Link>
            <Link href="/signup" className="rounded-full border border-stone-300 px-5 py-2.5 text-sm font-semibold text-stone-700 hover:border-stone-500 dark:border-stone-700 dark:text-stone-200">Sign up</Link>
          </div>
          {error ? <p className="mt-4 text-sm text-rose-700 dark:text-rose-300">{error}</p> : null}
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[color:var(--background)] px-4 py-10 text-stone-900 dark:text-stone-50">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex flex-col gap-4 rounded-[28px] border border-stone-200 bg-white/80 p-6 shadow-[0_20px_60px_rgba(17,17,17,0.06)] dark:border-stone-700 dark:bg-stone-900/80 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            {profile.avatar_url ? (
              <Image src={profile.avatar_url} alt="" width={56} height={56} unoptimized className="h-14 w-14 rounded-full object-cover ring-2 ring-stone-200 dark:ring-stone-700" />
            ) : (
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-stone-200 text-xl font-bold dark:bg-stone-700">{profile.full_name.slice(0, 1).toUpperCase()}</div>
            )}
            <div>
              <div className="text-[10px] uppercase tracking-[0.22em] text-stone-500 dark:text-stone-400">Your profile</div>
              <h1 className="text-3xl font-black tracking-[-0.06em]">{profile.full_name}</h1>
              <p className="text-sm text-stone-500 dark:text-stone-400">{profile.email}</p>
            </div>
          </div>
          <div className="flex gap-3">
            {!isGuestMode() ? <Link href="/settings" className="rounded-full border border-stone-300 px-4 py-2 text-sm font-semibold text-stone-700 transition hover:border-stone-500 dark:border-stone-700 dark:text-stone-200">Account settings</Link> : null}
            <BackButton label="Back" className="rounded-full border border-stone-300 px-4 py-2 text-sm font-semibold text-stone-700 transition hover:border-stone-500 dark:border-stone-700 dark:text-stone-200" />
            <button onClick={() => void handleSignOut()} className="rounded-full bg-stone-900 px-4 py-2 text-sm font-semibold text-white hover:bg-stone-700 dark:bg-stone-100 dark:text-stone-900">Sign out</button>
          </div>
        </header>

        {!isGuestMode() ? <ProfileDetailsEditor profile={profile} onSaved={setProfile} /> : null}

        {error ? (
          <p className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200" role="status">
            {error}
          </p>
        ) : null}

        <section className="relative overflow-hidden rounded-[30px] border border-stone-200 bg-gradient-to-br from-white via-white to-emerald-50 p-6 shadow-[0_24px_70px_rgba(17,17,17,0.07)] dark:border-stone-700 dark:from-stone-900 dark:via-stone-900 dark:to-emerald-950/50 sm:p-8">
          <div className="pointer-events-none absolute -right-14 -top-20 h-64 w-64 rounded-full bg-emerald-200/50 blur-3xl dark:bg-emerald-700/20" />
          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-800 dark:text-emerald-300">Learning workspace</p>
              <h2 className="mt-3 text-3xl font-black tracking-[-0.06em] sm:text-4xl">Welcome back, {learnerName}</h2>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-stone-600 dark:text-stone-300">
                {focusTrackDetails
                  ? `Your answers suggest ${focusTrackDetails.label} is a good area to strengthen next. Keep building your skills at your own pace.`
                  : "Your learning journey starts with one small step. Pick a topic and build your confidence through practice."}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href={focusTrack ? `/quizzes/${focusTrack[0]}` : "/quizzes"}
                className="inline-flex items-center justify-center rounded-full bg-stone-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-stone-700 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-white"
              >
                {focusTrackDetails ? `Practice ${focusTrackDetails.label}` : "Choose a topic"}
                <span className="ml-2" aria-hidden="true">→</span>
              </Link>
              <Link
                href="/challenges"
                className="inline-flex items-center justify-center rounded-full border border-stone-300 bg-white/70 px-5 py-3 text-sm font-semibold text-stone-700 transition hover:border-stone-500 dark:border-stone-700 dark:bg-stone-900/70 dark:text-stone-200"
              >
                Explore challenges
              </Link>
            </div>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]" aria-label="Learning analytics">
          <div className="rounded-[28px] border border-stone-200 bg-white/80 p-6 shadow-[0_20px_60px_rgba(17,17,17,0.06)] dark:border-stone-700 dark:bg-stone-900/80">
            <div className="flex flex-col gap-4 border-b border-stone-200 pb-4 dark:border-stone-700 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-500 dark:text-stone-400">Tool performance</p>
                <h2 className="mt-2 text-xl font-bold">{analyticsTrack === "all" ? "All tools" : trackDetails[analyticsTrack].label} analytics</h2>
              </div>
              <label className="flex flex-col gap-1.5 text-xs font-semibold text-stone-600 dark:text-stone-300 sm:min-w-48">
                Choose a tool
                <select
                  aria-label="Choose a tool for analytics"
                  value={analyticsTrack}
                  onChange={(event) => setAnalyticsTrack(event.target.value as "all" | Track)}
                  className="rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm font-medium text-stone-800 shadow-sm dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
                >
                  <option value="all">All tools</option>
                  {Object.entries(trackDetails).map(([track, details]) => (
                    <option key={track} value={track}>{details.label}</option>
                  ))}
                </select>
              </label>
            </div>
            {historyAvailable ? (
              <>
                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <Metric label="Questions answered" value={String(analyticsHistory.length)} />
                  <Metric label="Answer accuracy" value={analyticsAccuracy === null ? "—" : `${analyticsAccuracy}%`} />
                  <Metric label="This week" value={String(weeklyQuestionCount)} />
                  <Metric label="Active days" value={`${activeDaysThisWeek} / 7`} />
                </div>
                <div className="mt-6 flex items-end justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-stone-800 dark:text-stone-200">Practice activity</p>
                    <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">Questions answered in the last 7 days</p>
                  </div>
                  <p className="text-xs text-stone-500 dark:text-stone-400">{analyticsTrack === "all" ? "All tools" : trackDetails[analyticsTrack].label}</p>
                </div>
                <div className="mt-4 grid h-36 grid-cols-7 items-end gap-3" role="img" aria-label={`${weeklyQuestionCount} questions answered across ${activeDaysThisWeek} active days in the last seven days for ${analyticsTrack === "all" ? "all tools" : trackDetails[analyticsTrack].label}`}>
                  {weeklyActivity.map((day) => (
                    <div key={day.dayKey} className="flex h-full flex-col items-center justify-end gap-2">
                      <span className="text-xs font-semibold text-stone-600 dark:text-stone-300">{day.count || ""}</span>
                      <div className="flex h-24 w-full items-end rounded-t-xl bg-stone-100 dark:bg-stone-800">
                        <div
                          className="w-full rounded-t-xl bg-emerald-600 transition-all dark:bg-emerald-400"
                          style={{ height: `${day.count ? Math.max(10, (day.count / maxDailyActivity) * 100) : 3}%` }}
                        />
                      </div>
                      <span className="text-[11px] text-stone-500 dark:text-stone-400">{day.label}</span>
                    </div>
                  ))}
                </div>
                <p className="mt-4 text-xs text-stone-500 dark:text-stone-400">
                  {analyticsTrack === "all" ? "Combined learning activity across every tool." : `Showing activity for ${trackDetails[analyticsTrack].label} only.`}
                </p>
              </>
            ) : (
              <p className="mt-6 text-sm leading-6 text-stone-600 dark:text-stone-300">Practice activity is temporarily unavailable. Refresh the page to try again.</p>
            )}
          </div>

          <div className="flex flex-col rounded-[28px] border border-stone-200 bg-white/80 p-6 shadow-[0_20px_60px_rgba(17,17,17,0.06)] dark:border-stone-700 dark:bg-stone-900/80">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-500 dark:text-stone-400">{analyticsTrack === "all" ? "Your momentum" : `${trackDetails[analyticsTrack].label} momentum`}</p>
            <div className="mt-3 flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-2xl dark:bg-amber-950/50" aria-hidden="true">✦</div>
              <div>
                <p className="text-3xl font-black tracking-[-0.05em]">{historyAvailable ? practiceStreak : "—"} <span className="text-base font-semibold text-stone-500 dark:text-stone-400">days</span></p>
                <p className="text-sm text-stone-500 dark:text-stone-400">current practice streak</p>
              </div>
            </div>
            <div className="mt-6 flex-1 rounded-2xl bg-stone-50 p-4 dark:bg-stone-950/60">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-stone-500 dark:text-stone-400">{analyticsTrack === "all" ? "Recommended focus" : "Tool snapshot"}</p>
              {analyticsTrack !== "all" && analyticsHistory.length > 0 ? (
                <>
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <span className="font-bold">{trackDetails[analyticsTrack].label}</span>
                    <span className="text-sm font-semibold text-stone-600 dark:text-stone-300">{analyticsAccuracy}% accuracy</span>
                  </div>
                  <p className="mt-2 text-xs leading-5 text-stone-500 dark:text-stone-400">
                    {analyticsProgress ? `${getLevelDisplayName(analyticsProgress.current_tier)} level · ${analyticsProgress.quizzes_completed} quizzes completed.` : `${analyticsHistory.length} questions answered.`}
                    {analyticsLatestEntry ? ` Last practiced ${new Date(analyticsLatestEntry.completed_at).toLocaleDateString()}.` : ""}
                  </p>
                  <Link href={`/quizzes/${analyticsTrack}`} className="mt-4 inline-flex text-sm font-semibold text-emerald-800 hover:text-emerald-600 dark:text-emerald-300">
                    Practice {trackDetails[analyticsTrack].label} <span className="ml-1" aria-hidden="true">→</span>
                  </Link>
                </>
              ) : analyticsTrack !== "all" ? (
                <div className="mt-3">
                  <p className="text-sm leading-6 text-stone-600 dark:text-stone-300">No quiz answers recorded for {trackDetails[analyticsTrack].label} yet.</p>
                  <Link href={`/quizzes/${analyticsTrack}`} className="mt-4 inline-flex text-sm font-semibold text-emerald-800 hover:text-emerald-600 dark:text-emerald-300">
                    Start this tool <span className="ml-1" aria-hidden="true">→</span>
                  </Link>
                </div>
              ) : focusTrackDetails && focusTrack && focusAccuracy !== null ? (
                <>
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <span className="font-bold">{focusTrackDetails.label}</span>
                    <span className="text-sm font-semibold text-stone-600 dark:text-stone-300">{focusAccuracy}% accuracy</span>
                  </div>
                  <p className="mt-2 text-xs leading-5 text-stone-500 dark:text-stone-400">Based on {focusTrack[1].answered} answered {focusTrack[1].answered === 1 ? "question" : "questions"} in this topic.</p>
                  <Link href={`/quizzes/${focusTrack[0]}`} className="mt-4 inline-flex text-sm font-semibold text-emerald-800 hover:text-emerald-600 dark:text-emerald-300">
                    Continue practicing <span className="ml-1" aria-hidden="true">→</span>
                  </Link>
                </>
              ) : (
                <p className="mt-3 text-sm leading-6 text-stone-600 dark:text-stone-300">
                  {historyAvailable ? "Complete a few questions and we’ll suggest a topic to focus on." : "Your focus recommendation is unavailable right now."}
                </p>
              )}
            </div>
          </div>
        </section>

        <section className="rounded-[28px] border border-stone-200 bg-white/80 p-6 shadow-[0_20px_60px_rgba(17,17,17,0.06)] dark:border-stone-700 dark:bg-stone-900/80 sm:p-7" aria-labelledby="difficulty-outcomes-heading">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-500 dark:text-stone-400">Answer breakdown</p>
              <h2 id="difficulty-outcomes-heading" className="mt-2 text-xl font-bold">Question outcomes by difficulty</h2>
            </div>
            <p className="text-sm text-stone-500 dark:text-stone-400">
              {analyticsTrack === "all" ? "All tools" : trackDetails[analyticsTrack].label}
              {" · "}Correct and missed answers
            </p>
          </div>

          {!historyAvailable ? (
            <p className="mt-5 text-sm leading-6 text-stone-600 dark:text-stone-300">Question outcomes are temporarily unavailable. Refresh the page to try again.</p>
          ) : analyticsHistory.length === 0 ? (
            <p className="mt-5 rounded-2xl bg-stone-50 p-5 text-sm leading-6 text-stone-600 dark:bg-stone-950/50 dark:text-stone-300">
              No answers to display for this selection yet. Complete some quiz questions to see your breakdown by difficulty.
            </p>
          ) : (
            <div className="mt-5 grid gap-4 md:grid-cols-3">
              {difficultyStats.map((stats) => (
                <DifficultyDonut
                  key={stats.level}
                  title={getLevelDisplayName(stats.level)}
                  answered={stats.answered}
                  correct={stats.correct}
                  failed={stats.failed}
                />
              ))}
            </div>
          )}
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-[28px] border border-stone-200 bg-white/80 p-6 shadow-[0_20px_60px_rgba(17,17,17,0.06)] dark:border-stone-700 dark:bg-stone-900/80">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-500 dark:text-stone-400">Your learning</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <Metric label="Quizzes completed" value={resultsAvailable ? String(results.length) : "—"} />
              <Metric label="Skills practiced" value={resultsAvailable ? String(completedTracks) : "—"} />
              <Metric label="Average score" value={resultsAvailable ? `${averageScore}%` : "—"} />
            </div>
            <div className="mt-6 rounded-[22px] border border-stone-200 bg-stone-50 p-5 dark:border-stone-700 dark:bg-stone-950/60">
              <div className="mb-3 text-xs uppercase tracking-[0.18em] text-stone-500 dark:text-stone-400">About you</div>
              <p className="text-sm leading-7 text-stone-700 dark:text-stone-200">{profile.bio || "Add a few words about yourself to your profile."}</p>
            </div>
          </div>

          <section className="rounded-[28px] border border-stone-200 bg-white/80 p-6 shadow-[0_20px_60px_rgba(17,17,17,0.06)] dark:border-stone-700 dark:bg-stone-900/80 lg:col-span-2">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-500 dark:text-stone-400">Your progress by tool</p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {Object.entries(trackDetails).map(([track, details]) => {
                const progress = userProgress.find((entry) => entry.track === track) ?? { current_tier: "beginner", quizzes_completed: 0, average_score: 0 };
                return (
                  <div key={track} className="rounded-2xl border border-stone-200 bg-stone-50/70 p-4 dark:border-stone-700 dark:bg-stone-950/40">
                    <h3 className="font-semibold">{details.label}</h3>
                    {progressAvailable ? (
                      <>
                        <p className="mt-2 text-sm text-stone-600 dark:text-stone-300">{getLevelDisplayName(progress.current_tier)} level</p>
                        <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">{progress.quizzes_completed} quizzes · {Math.round(Number(progress.average_score))}% average score</p>
                        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-stone-200 dark:bg-stone-800" aria-label={`${details.label} average score ${Math.round(Number(progress.average_score))}%`}>
                          <div className="h-full rounded-full bg-emerald-600 dark:bg-emerald-400" style={{ width: `${Math.min(100, Math.max(0, Number(progress.average_score)))}%` }} />
                        </div>
                      </>
                    ) : (
                      <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">Progress is temporarily unavailable.</p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          <section className="rounded-[28px] border border-stone-200 bg-white/80 p-6 shadow-[0_20px_60px_rgba(17,17,17,0.06)] dark:border-stone-700 dark:bg-stone-900/80 lg:col-span-2">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-500 dark:text-stone-400">Achievements</p>
                <h2 className="mt-2 text-xl font-bold">Earned by practicing and learning</h2>
              </div>
              <span className="text-sm text-stone-500 dark:text-stone-400">
                {resultsAvailable ? `${achievements.filter((achievement) => achievement.unlocked && (challengeResultsAvailable || !achievement.id.includes("challenge") && !achievement.id.includes("workflow") && !achievement.id.includes("practitioner"))).length} of ${achievements.length} earned` : "Progress isn’t available"}
              </span>
            </div>
            {!resultsAvailable ? (
              <p className="mt-5 text-sm text-stone-600 dark:text-stone-300">Your achievements will show here when your quiz results are available.</p>
            ) : (
              <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {achievements.map((achievement) => {
                  const unlocked = achievement.unlocked;
                  const progress = Math.min(achievement.progress, achievement.target);
                  return (
                    <li key={achievement.id} className={`rounded-2xl border p-4 ${unlocked ? "border-emerald-200 bg-emerald-50/70 dark:border-emerald-900 dark:bg-emerald-950/30" : "border-stone-200 bg-stone-50 dark:border-stone-700 dark:bg-stone-950/50"}`}>
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="font-semibold">{achievement.title}</h3>
                        <span className={`text-xs font-semibold ${unlocked ? "text-emerald-700 dark:text-emerald-300" : "text-stone-500 dark:text-stone-400"}`}>
                          {!challengeResultsAvailable && (achievement.id === "workflow-builder" || achievement.id === "versatile-practitioner") ? "Unavailable" : unlocked ? "Unlocked" : `${progress}/${achievement.target}`}
                        </span>
                      </div>
                      <p className="mt-2 text-sm text-stone-600 dark:text-stone-300">{achievement.description}</p>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="rounded-[28px] border border-stone-200 bg-white/80 p-6 shadow-[0_20px_60px_rgba(17,17,17,0.06)] dark:border-stone-700 dark:bg-stone-900/80 lg:col-span-2" aria-labelledby="all-quiz-results-heading">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-500 dark:text-stone-400">Learning report</p>
                <h2 id="all-quiz-results-heading" className="mt-2 text-xl font-bold">All quiz results</h2>
                <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">Answer-level outcomes, skill breakdowns, and completed quiz sessions.</p>
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => void handleExportPdf()}
                  disabled={exportingPdf || (!results.length && !validQuizHistory.length)}
                  className="inline-flex items-center justify-center rounded-full bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-stone-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-white"
                >
                  {exportingPdf ? "Creating PDF..." : "Download PDF report"}
                </button>
                <Link href="/quizzes" className="text-sm font-semibold text-stone-700 hover:text-stone-950 dark:text-stone-200 dark:hover:text-white">Practice</Link>
              </div>
            </div>

            {pdfExportError ? <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200" role="alert">{pdfExportError}</p> : null}
            {!resultsAvailable && !historyAvailable ? (
              <p className="mt-5 text-sm leading-6 text-stone-600 dark:text-stone-300">Your saved results aren’t available right now. Refresh the page to try again.</p>
            ) : (
              <>
                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <Metric label="Questions answered" value={historyAvailable ? String(validQuizHistory.length) : "—"} />
                  <Metric label="Correct" value={historyAvailable ? String(reportCorrectAnswers) : "—"} />
                  <Metric label="Missed" value={historyAvailable ? String(reportMissedAnswers) : "—"} />
                  <Metric label="Accuracy" value={historyAvailable && validQuizHistory.length ? `${reportAccuracy}%` : "—"} />
                </div>

                <div className="mt-7">
                  <h3 className="text-sm font-bold text-stone-900 dark:text-stone-50">Performance by tool</h3>
                  {historyAvailable ? (
                    <div className="mt-3 overflow-x-auto rounded-2xl border border-stone-200 dark:border-stone-700">
                      <table className="w-full min-w-[560px] text-left text-sm">
                        <thead className="bg-stone-50 text-xs uppercase tracking-[0.14em] text-stone-500 dark:bg-stone-950/60 dark:text-stone-400">
                          <tr>
                            <th scope="col" className="px-4 py-3 font-semibold">Tool</th>
                            <th scope="col" className="px-4 py-3 text-right font-semibold">Answered</th>
                            <th scope="col" className="px-4 py-3 text-right font-semibold">Correct</th>
                            <th scope="col" className="px-4 py-3 text-right font-semibold">Missed</th>
                            <th scope="col" className="px-4 py-3 text-right font-semibold">Accuracy</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-200 dark:divide-stone-700">
                          {reportByTrack.map((track) => (
                            <tr key={track.track}>
                              <th scope="row" className="px-4 py-3 font-semibold">{track.label}</th>
                              <td className="px-4 py-3 text-right tabular-nums">{track.answered}</td>
                              <td className="px-4 py-3 text-right tabular-nums text-emerald-700 dark:text-emerald-300">{track.correct}</td>
                              <td className="px-4 py-3 text-right tabular-nums text-rose-700 dark:text-rose-300">{track.missed}</td>
                              <td className="px-4 py-3 text-right tabular-nums">{track.accuracy === null ? "—" : `${track.accuracy}%`}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : <p className="mt-3 text-sm text-stone-500 dark:text-stone-400">Question-level results are unavailable.</p>}
                </div>

                <div className="mt-7">
                  <h3 className="text-sm font-bold text-stone-900 dark:text-stone-50">Completed quiz sessions</h3>
                  {!resultsAvailable ? (
                    <p className="mt-3 text-sm text-stone-500 dark:text-stone-400">Quiz session records are unavailable.</p>
                  ) : results.length ? (
                    <div className="mt-3 overflow-x-auto rounded-2xl border border-stone-200 dark:border-stone-700">
                      <table className="w-full min-w-[600px] text-left text-sm">
                        <thead className="bg-stone-50 text-xs uppercase tracking-[0.14em] text-stone-500 dark:bg-stone-950/60 dark:text-stone-400">
                          <tr>
                            <th scope="col" className="px-4 py-3 font-semibold">Date</th>
                            <th scope="col" className="px-4 py-3 font-semibold">Tool</th>
                            <th scope="col" className="px-4 py-3 font-semibold">Difficulty</th>
                            <th scope="col" className="px-4 py-3 text-right font-semibold">Score</th>
                            <th scope="col" className="px-4 py-3 text-right font-semibold">Accuracy</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-200 dark:divide-stone-700">
                          {results.map((result) => (
                            <tr key={result.id}>
                              <td className="px-4 py-3 text-stone-600 dark:text-stone-300">{new Date(result.completed_at).toLocaleDateString()}</td>
                              <td className="px-4 py-3 font-semibold">{getTrackDisplayName(result.track)}</td>
                              <td className="px-4 py-3 text-stone-600 dark:text-stone-300">{getLevelDisplayName(result.level)}</td>
                              <td className="px-4 py-3 text-right font-semibold tabular-nums">{result.score}/{result.total_questions}</td>
                              <td className="px-4 py-3 text-right tabular-nums">{result.total_questions > 0 ? `${Math.round((result.score / result.total_questions) * 100)}%` : "—"}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="mt-3 text-sm text-stone-500 dark:text-stone-400">No completed quiz sessions yet.</p>
                  )}
                </div>

                <div className="mt-7">
                  <div className="flex flex-wrap items-end justify-between gap-2">
                    <h3 className="text-sm font-bold text-stone-900 dark:text-stone-50">Question answer history</h3>
                    {historyAvailable ? <p className="text-xs text-stone-500 dark:text-stone-400">{validQuizHistory.length} recorded answers</p> : null}
                  </div>
                  {!historyAvailable ? (
                    <p className="mt-3 text-sm text-stone-500 dark:text-stone-400">Question-level results are unavailable.</p>
                  ) : validQuizHistory.length ? (
                    <div className="mt-3 max-h-80 overflow-auto rounded-2xl border border-stone-200 dark:border-stone-700">
                      <table className="w-full min-w-[600px] text-left text-sm">
                        <thead className="sticky top-0 bg-stone-50 text-xs uppercase tracking-[0.14em] text-stone-500 dark:bg-stone-950 dark:text-stone-400">
                          <tr>
                            <th scope="col" className="px-4 py-3 font-semibold">Date</th>
                            <th scope="col" className="px-4 py-3 font-semibold">Tool</th>
                            <th scope="col" className="px-4 py-3 font-semibold">Difficulty</th>
                            <th scope="col" className="px-4 py-3 font-semibold">Question</th>
                            <th scope="col" className="px-4 py-3 text-right font-semibold">Outcome</th>
                            <th scope="col" className="px-4 py-3 font-semibold">Your answer</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-200 dark:divide-stone-700">
                          {[...validQuizHistory].sort((a, b) => b.completed_at.localeCompare(a.completed_at)).map((entry, index) => (
                            <tr key={`${entry.quiz_id}-${entry.completed_at}-${index}`}>
                              <td className="whitespace-nowrap px-4 py-3 text-stone-600 dark:text-stone-300">{new Date(entry.completed_at).toLocaleDateString()}</td>
                              <td className="px-4 py-3 font-semibold">{getTrackDisplayName(entry.track)}</td>
                              <td className="px-4 py-3 text-stone-600 dark:text-stone-300">{getLevelDisplayName(entry.level)}</td>
                              <td className="max-w-md px-4 py-3 text-xs leading-5">{getQuizQuestionPrompt(entry.track, entry.level, entry.quiz_id) ?? "Question text unavailable"}</td>
                              <td className={`px-4 py-3 text-right font-semibold ${entry.score === 1 ? "text-emerald-700 dark:text-emerald-300" : "text-rose-700 dark:text-rose-300"}`}>{entry.score === 1 ? "Correct" : "Missed"}</td>
                              <td className="max-w-xs px-4 py-3 text-xs leading-5 text-stone-700 dark:text-stone-200">{formatChosenQuizAnswer(entry)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="mt-3 text-sm text-stone-500 dark:text-stone-400">You haven’t answered any quiz questions yet. Choose a topic to get started.</p>
                  )}
                </div>
              </>
            )}
          </section>
        </section>

        <section className="rounded-[28px] border border-rose-200 bg-white/75 p-6 shadow-[0_20px_60px_rgba(17,17,17,0.04)] dark:border-rose-900/60 dark:bg-stone-900/65" aria-labelledby="reset-progress-heading">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-rose-700 dark:text-rose-300">Progress management</p>
              <h2 id="reset-progress-heading" className="mt-2 text-xl font-bold">Reset quiz progress</h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-stone-600 dark:text-stone-300">This permanently deletes the selected quiz answers, saved sessions, and level unlocks. Your achievements and challenge records will stay.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <select aria-label="Choose progress to reset" value={resetScope} onChange={(event) => setResetScope(event.target.value as "all" | Track)} className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm dark:border-stone-700 dark:bg-stone-950">
                <option value="all">Everything</option>
                {Object.entries(trackDetails).map(([track, details]) => <option key={track} value={track}>{details.label}</option>)}
              </select>
              <button type="button" onClick={() => { setResetPromptOpen(true); setResetConfirmation(""); setResetMessage(""); }} className="rounded-md border border-rose-300 px-4 py-2 text-sm font-semibold text-rose-800 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-200 dark:hover:bg-rose-950/40">Reset progress</button>
            </div>
          </div>
          {resetPromptOpen ? (
            <div className="mt-5 border-t border-rose-200 pt-5 dark:border-rose-900/60">
              <p className="text-sm font-semibold">Type RESET to confirm you want to delete {resetScope === "all" ? "all quiz progress" : `${trackDetails[resetScope].label} progress`}.</p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <input value={resetConfirmation} onChange={(event) => setResetConfirmation(event.target.value)} aria-label="Type RESET to confirm" className="rounded-md border border-stone-300 px-3 py-2 text-sm uppercase dark:border-stone-700 dark:bg-stone-950" autoComplete="off" />
                <button type="button" onClick={() => void handleResetProgress()} disabled={resetConfirmation !== "RESET" || resetting} className="rounded-md bg-rose-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-40">{resetting ? "Resetting..." : "Confirm reset"}</button>
                <button type="button" onClick={() => { setResetPromptOpen(false); setResetConfirmation(""); }} className="rounded-md border border-stone-300 px-4 py-2 text-sm font-semibold dark:border-stone-700">Cancel</button>
              </div>
              {resetMessage ? <p className="mt-3 text-sm text-rose-700 dark:text-rose-300" role="alert">{resetMessage}</p> : null}
            </div>
          ) : null}
        </section>
      </div>
    </main>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[22px] bg-stone-100 p-4 dark:bg-stone-950">
      <div className="text-xs uppercase tracking-[0.18em] text-stone-500 dark:text-stone-400">{label}</div>
      <div className="mt-2 text-3xl font-black tracking-[-0.05em]">{value}</div>
    </div>
  );
}

function ProfileDetailsEditor({ profile, onSaved }: { profile: ProfileRecord; onSaved: (profile: ProfileRecord) => void }) {
  const [editing, setEditing] = useState(false);
  const [bio, setBio] = useState(profile.bio);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [removeAvatar, setRemoveAvatar] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!avatarFile) {
      setAvatarPreview("");
      return;
    }
    const previewUrl = URL.createObjectURL(avatarFile);
    setAvatarPreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [avatarFile]);

  const handleAvatarChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Choose a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Profile pictures must be 5 MB or smaller.");
      return;
    }
    setError("");
    setNotice("");
    setAvatarFile(file);
    setRemoveAvatar(false);
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const result = await saveAccountProfile({
        full_name: profile.full_name,
        bio,
        avatar_url: removeAvatar ? "" : profile.avatar_url,
      }, avatarFile ?? undefined);
      onSaved(result.profile);
      setAvatarFile(null);
      setRemoveAvatar(false);
      setEditing(false);
      setNotice(result.warning || "Your profile details have been saved.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "We couldn’t save your profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const visibleAvatar = avatarPreview || (!removeAvatar ? profile.avatar_url : "");

  return (
    <section className="rounded-[28px] border border-stone-200 bg-white/80 p-6 shadow-[0_20px_60px_rgba(17,17,17,0.06)] dark:border-stone-700 dark:bg-stone-900/80">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold">Profile details</h2>
          <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">Edit your profile picture and bio here.</p>
        </div>
        {!editing ? (
          <button
            type="button"
            onClick={() => {
              setBio(profile.bio);
              setError("");
              setNotice("");
              setEditing(true);
            }}
            className="rounded-full border border-stone-300 px-4 py-2 text-sm font-semibold text-stone-700 transition hover:border-stone-500 dark:border-stone-700 dark:text-stone-200"
          >
            Edit profile
          </button>
        ) : null}
      </div>

      {notice ? <p className="mt-4 text-sm text-emerald-800 dark:text-emerald-300" role="status">{notice}</p> : null}
      {editing ? (
        <form onSubmit={handleSave} className="mt-5 border-t border-stone-200 pt-5 dark:border-stone-700">
          <div className="mb-5 flex flex-wrap items-center gap-4">
            {visibleAvatar ? (
              <Image src={visibleAvatar} alt="Profile picture preview" width={80} height={80} unoptimized className="h-20 w-20 rounded-full object-cover ring-2 ring-stone-200 dark:ring-stone-700" />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-stone-200 text-2xl font-bold text-stone-700 dark:bg-stone-700 dark:text-stone-100">{profile.full_name.slice(0, 1).toUpperCase()}</div>
            )}
            <div>
              <label htmlFor="profile-avatar-file" className="inline-flex cursor-pointer rounded-full border border-stone-300 px-4 py-2 text-sm font-semibold text-stone-700 transition hover:border-stone-500 dark:border-stone-700 dark:text-stone-200">
                {avatarFile || profile.avatar_url ? "Change picture" : "Add a picture"}
              </label>
              <input id="profile-avatar-file" type="file" accept="image/jpeg,image/png,image/webp" onChange={handleAvatarChange} className="sr-only" />
              <p className="mt-2 text-xs text-stone-500 dark:text-stone-400">JPG, PNG, or WebP. Maximum 5 MB.</p>
              {profile.avatar_url || avatarFile ? (
                <button
                  type="button"
                  onClick={() => {
                    setAvatarFile(null);
                    setRemoveAvatar(true);
                    setError("");
                    setNotice("");
                  }}
                  className="mt-2 text-xs font-semibold text-rose-700 hover:text-rose-900 dark:text-rose-300 dark:hover:text-rose-200"
                >
                  Remove picture
                </button>
              ) : null}
            </div>
          </div>

          <label className="block text-sm font-semibold text-stone-700 dark:text-stone-200" htmlFor="profile-bio">
            About you
            <textarea id="profile-bio" maxLength={500} rows={4} value={bio} onChange={(event) => setBio(event.target.value)} className="mt-2 w-full rounded-2xl border border-stone-300 bg-white px-4 py-3 text-sm text-stone-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-50 dark:focus:border-emerald-400 dark:focus:ring-emerald-950" placeholder="Share a little about your learning goals." />
            <span className="mt-1 block text-right text-xs font-normal text-stone-500 dark:text-stone-400">{bio.length}/500</span>
          </label>
          {error ? <p className="mt-4 text-sm text-rose-700 dark:text-rose-300" role="alert">{error}</p> : null}
          <div className="mt-5 flex justify-end gap-3">
            <button type="button" onClick={() => { setEditing(false); setAvatarFile(null); setRemoveAvatar(false); setError(""); }} className="rounded-full border border-stone-300 px-5 py-3 text-sm font-semibold text-stone-700 dark:border-stone-700 dark:text-stone-200">Cancel</button>
            <button type="submit" disabled={saving} className="rounded-full bg-stone-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-stone-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-white">{saving ? "Saving profile…" : "Save profile"}</button>
          </div>
        </form>
      ) : null}
    </section>
  );
}

function DifficultyDonut({ title, answered, correct, failed }: { title: string; answered: number; correct: number; failed: number }) {
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const correctArc = answered ? (correct / answered) * circumference : 0;

  return (
    <article className="flex items-center gap-5 rounded-[22px] border border-stone-200 bg-stone-50/80 p-4 dark:border-stone-700 dark:bg-stone-950/50">
      <div className="relative h-24 w-24 shrink-0">
        <svg viewBox="0 0 96 96" className="h-full w-full" role="img" aria-label={`${title}: ${correct} correct, ${failed} missed, ${answered} answered`}>
          <circle
            cx="48"
            cy="48"
            r={radius}
            fill="none"
            strokeWidth="10"
            className={answered ? "stroke-rose-200 dark:stroke-rose-950" : "stroke-stone-200 dark:stroke-stone-800"}
          />
          {answered > 0 ? (
            <circle
              cx="48"
              cy="48"
              r={radius}
              fill="none"
              strokeWidth="10"
              strokeDasharray={`${correctArc} ${circumference}`}
              transform="rotate(-90 48 48)"
              className="stroke-emerald-600 dark:stroke-emerald-400"
            />
          ) : null}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-black tracking-tight text-stone-900 dark:text-stone-50">{answered}</span>
          <span className="text-[9px] font-semibold uppercase tracking-[0.12em] text-stone-500 dark:text-stone-400">answered</span>
        </div>
      </div>
      <div className="min-w-0">
        <h3 className="font-bold text-stone-900 dark:text-stone-50">{title}</h3>
        <div className="mt-3 space-y-2 text-sm">
          <div className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-2 text-stone-600 dark:text-stone-300">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-600 dark:bg-emerald-400" aria-hidden="true" />
              Correct
            </span>
            <span className="font-bold tabular-nums">{correct}</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-2 text-stone-600 dark:text-stone-300">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-300 dark:bg-rose-800" aria-hidden="true" />
              Missed
            </span>
            <span className="font-bold tabular-nums">{failed}</span>
          </div>
        </div>
      </div>
    </article>
  );
}

function getLocalDayKey(date: Date) {
  if (Number.isNaN(date.getTime())) return "";
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}