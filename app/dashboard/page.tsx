"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BackButton } from "@/components/back-button";
import { getLevelDisplayName, getTrackDisplayName, trackDetails, type Track } from "@/lib/content";
import { getAchievements } from "@/lib/achievements";
import { getGuestChallengeResults, getGuestProfile, getGuestQuizResults, isGuestMode, setGuestMode } from "@/lib/guest";
import { ChallengeResult, getChallengeResults, getProfile, getQuizResults, isSupabaseConfigured, QuizResult, signOut } from "@/lib/supabase";
import { downloadQuizHistoryCsv, getLocalPreservedBadgeIds, getLocalProgress, getLocalQuizHistory, resetLocalQuizProgress, type LocalQuizHistoryEntry, type UserProgress } from "@/lib/progressive-quizzes";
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
  const [resetScope, setResetScope] = useState<"all" | Track>("all");
  const [resetConfirmation, setResetConfirmation] = useState("");
  const [resetPromptOpen, setResetPromptOpen] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [resetMessage, setResetMessage] = useState("");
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
          setError("Your account is signed in, but the profile could not be loaded. Check the Supabase profiles table and connection.");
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
        if (progressResult.status === "fulfilled") setUserProgress(progressResult.value);
        if (badgesResult.status === "fulfilled") setPreservedBadgeIds(badgesResult.value);
      })
      .finally(() => setLoading(false));
  }, []);

  const averageScore = results.length
    ? Math.round(results.reduce((total, result) => total + (result.score / result.total_questions) * 100, 0) / results.length)
    : 0;
  const completedTracks = new Set(results.map((result) => result.track)).size;
  const achievements = getAchievements(results, challengeResults.length, preservedBadgeIds);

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
      setResetMessage(resetError instanceof Error ? resetError.message : "Could not reset quiz progress.");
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
        <p>Loading your dashboard...</p>
      </main>
    );
  }

  if ((!isSupabaseConfigured() && !isGuestMode()) || !profile) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[color:var(--background)] px-4 text-stone-900 dark:text-stone-50">
        <div className="w-full max-w-md rounded-[30px] border border-stone-200 bg-white/80 p-8 text-center shadow-[0_22px_60px_rgba(17,17,17,0.08)] dark:border-stone-700 dark:bg-stone-900/80">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-stone-900 text-lg font-black text-stone-50">D</div>
          <h1 className="mt-6 text-3xl font-black tracking-[-0.06em]">Your progress lives here</h1>
          <p className="mt-3 text-sm leading-6 text-stone-600 dark:text-stone-300">
            {isSupabaseConfigured()
              ? "Sign in to see your profile and saved quiz results."
              : "Connect Supabase to enable accounts and durable progress tracking."}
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
              <img src={profile.avatar_url} alt="" className="h-14 w-14 rounded-full object-cover ring-2 ring-stone-200 dark:ring-stone-700" />
            ) : (
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-stone-200 text-xl font-bold dark:bg-stone-700">{profile.full_name.slice(0, 1).toUpperCase()}</div>
            )}
            <div>
              <div className="text-[10px] uppercase tracking-[0.22em] text-stone-500 dark:text-stone-400">Profile</div>
              <h1 className="text-3xl font-black tracking-[-0.06em]">{profile.full_name}</h1>
              <p className="text-sm text-stone-500 dark:text-stone-400">{profile.email}</p>
            </div>
          </div>
          <div className="flex gap-3">
            <BackButton label="Back" className="rounded-full border border-stone-300 px-4 py-2 text-sm font-semibold text-stone-700 transition hover:border-stone-500 dark:border-stone-700 dark:text-stone-200" />
            <button onClick={() => void handleSignOut()} className="rounded-full bg-stone-900 px-4 py-2 text-sm font-semibold text-white hover:bg-stone-700 dark:bg-stone-100 dark:text-stone-900">Sign out</button>
          </div>
        </header>

        {error ? (
          <p className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200" role="status">
            {error}
          </p>
        ) : null}

        <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-[28px] border border-stone-200 bg-white/80 p-6 shadow-[0_20px_60px_rgba(17,17,17,0.06)] dark:border-stone-700 dark:bg-stone-900/80">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-500 dark:text-stone-400">Learning progress</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <Metric label="Quiz attempts" value={resultsAvailable ? String(results.length) : "—"} />
              <Metric label="Tracks practiced" value={resultsAvailable ? String(completedTracks) : "—"} />
              <Metric label="Average score" value={resultsAvailable ? `${averageScore}%` : "—"} />
            </div>
            <div className="mt-6 rounded-[22px] border border-stone-200 bg-stone-50 p-5 dark:border-stone-700 dark:bg-stone-950/60">
              <div className="mb-3 text-xs uppercase tracking-[0.18em] text-stone-500 dark:text-stone-400">Bio</div>
              <p className="text-sm leading-7 text-stone-700 dark:text-stone-200">{profile.bio || "Add a short introduction to your profile."}</p>
            </div>
          </div>

          <section className="rounded-[28px] border border-stone-200 bg-white/80 p-6 shadow-[0_20px_60px_rgba(17,17,17,0.06)] dark:border-stone-700 dark:bg-stone-900/80 lg:col-span-2">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-500 dark:text-stone-400">Tool progression</p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {Object.entries(trackDetails).map(([track, details]) => {
                const progress = userProgress.find((entry) => entry.track === track) ?? { current_tier: "beginner", quizzes_completed: 0, average_score: 0 };
                return (
                  <div key={track} className="rounded-2xl border border-stone-200 bg-stone-50/70 p-4 dark:border-stone-700 dark:bg-stone-950/40">
                    <h3 className="font-semibold">{details.label}</h3>
                    <p className="mt-2 text-sm text-stone-600 dark:text-stone-300">{getLevelDisplayName(progress.current_tier)} tier</p>
                    <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">{progress.quizzes_completed} completed · {Math.round(Number(progress.average_score))}% average</p>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="rounded-[28px] border border-stone-200 bg-white/80 p-6 shadow-[0_20px_60px_rgba(17,17,17,0.06)] dark:border-stone-700 dark:bg-stone-900/80 lg:col-span-2">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-500 dark:text-stone-400">Achievements</p>
                <h2 className="mt-2 text-xl font-bold">Earned from your saved quiz results</h2>
              </div>
              <span className="text-sm text-stone-500 dark:text-stone-400">
                {resultsAvailable ? `${achievements.filter((achievement) => achievement.unlocked && (challengeResultsAvailable || !achievement.id.includes("challenge") && !achievement.id.includes("workflow") && !achievement.id.includes("practitioner"))).length} of ${achievements.length} unlocked` : "Progress unavailable"}
              </span>
            </div>
            {!resultsAvailable ? (
              <p className="mt-5 text-sm text-stone-600 dark:text-stone-300">Achievements will appear when your saved quiz results are available.</p>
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

          <div className="rounded-[28px] border border-stone-200 bg-white/80 p-6 shadow-[0_20px_60px_rgba(17,17,17,0.06)] dark:border-stone-700 dark:bg-stone-900/80">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-500 dark:text-stone-400">All quiz results</p>
              <div className="flex gap-4">
                <button type="button" onClick={() => downloadQuizHistoryCsv(quizHistory)} disabled={!quizHistory.length} className="text-sm font-semibold text-emerald-800 hover:text-emerald-600 disabled:opacity-40 dark:text-emerald-300">Export CSV</button>
                <Link href="/quizzes" className="text-sm font-semibold text-stone-700 hover:text-stone-950 dark:text-stone-200 dark:hover:text-white">Practice</Link>
              </div>
            </div>
            {!resultsAvailable ? (
              <p className="mt-5 text-sm leading-6 text-stone-600 dark:text-stone-300">Your account is signed in. Saved results are temporarily unavailable; refresh this page to try again.</p>
            ) : results.length ? (
              <ul className="mt-5 divide-y divide-stone-200 dark:divide-stone-700">
                {results.map((result) => (
                  <li key={result.id} className="flex items-center justify-between gap-4 py-4">
                    <div>
                      <p className="font-semibold">{getTrackDisplayName(result.track)} · {getLevelDisplayName(result.level)}</p>
                      <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">{new Date(result.completed_at).toLocaleDateString()}</p>
                    </div>
                    <span className="text-sm font-bold">{result.score}/{result.total_questions} ({Math.round((result.score / result.total_questions) * 100)}%)</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-5 text-sm leading-6 text-stone-600 dark:text-stone-300">No quiz attempts yet. Pick a track and your results will appear here.</p>
            )}
          </div>
        </section>

        <section className="rounded-[28px] border border-rose-200 bg-white/75 p-6 shadow-[0_20px_60px_rgba(17,17,17,0.04)] dark:border-rose-900/60 dark:bg-stone-900/65" aria-labelledby="reset-progress-heading">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-rose-700 dark:text-rose-300">Account settings</p>
              <h2 id="reset-progress-heading" className="mt-2 text-xl font-bold">Reset quiz progress</h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-stone-600 dark:text-stone-300">This permanently removes the selected quiz answers, saved quiz sessions, and tier unlocks. Earned badges and challenge records are kept.</p>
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
              <p className="text-sm font-semibold">Type RESET to confirm {resetScope === "all" ? "all quiz progress" : `${trackDetails[resetScope].label} progress`} will be erased.</p>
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