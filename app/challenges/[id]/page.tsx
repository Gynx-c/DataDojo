"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { BackButton } from "@/components/back-button";
import { challenges } from "@/lib/challenges";
import { getLocalCompletedChallengeIds, recordLocalChallengeCompletion } from "@/lib/progressive-quizzes";
import { hasSignedInUser } from "@/lib/progressive-quiz-service";
import { getChallengeResults, isSupabaseConfigured, saveChallengeResult } from "@/lib/supabase";

export default function ChallengeDetailPage() {
  const params = useParams<{ id: string }>();
  const challenge = challenges.find((item) => item.id === params.id);
  const [checkedSteps, setCheckedSteps] = useState<boolean[]>([]);
  const [stepsLoaded, setStepsLoaded] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [completionChecked, setCompletionChecked] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const allStepsComplete = useMemo(() => Boolean(challenge?.steps.length) && checkedSteps.length === challenge?.steps.length && checkedSteps.every(Boolean), [challenge, checkedSteps]);

  useEffect(() => {
    if (!challenge) return;
    try {
      const savedSteps = window.localStorage.getItem(`datadojo-challenge-steps-${challenge.id}`);
      const parsedSteps: unknown = savedSteps ? JSON.parse(savedSteps) : [];
      if (Array.isArray(parsedSteps) && parsedSteps.length === challenge.steps.length && parsedSteps.every((step) => typeof step === "boolean")) {
        setCheckedSteps(parsedSteps);
      } else {
        setCheckedSteps(challenge.steps.map(() => false));
      }
    } catch {
      setCheckedSteps(challenge.steps.map(() => false));
    }
    setStepsLoaded(true);

    void hasSignedInUser()
      .then(async (hasAccount) => {
        setSignedIn(hasAccount);
        if (hasAccount) {
          const results = await getChallengeResults();
          setCompleted(results.some((result) => result.challenge_id === challenge.id));
        } else {
          setCompleted(getLocalCompletedChallengeIds().includes(challenge.id));
        }
      })
      .catch(() => setMessage("Could not check saved challenge history. Refresh the page or check your internet connection."))
      .finally(() => setCompletionChecked(true));
  }, [challenge]);

  const toggleStep = (index: number) => {
    setCheckedSteps((current) => {
      const next = current.map((checked, stepIndex) => stepIndex === index ? !checked : checked);
      try {
        window.localStorage.setItem(`datadojo-challenge-steps-${challenge?.id}`, JSON.stringify(next));
      } catch {
        setMessage("This browser can’t save your steps, so they may be lost if you reload the page.");
      }
      return next;
    });
  };

  const markComplete = async () => {
    if (!challenge || !allStepsComplete || completed) return;
    setSaving(true);
    setMessage("");
    try {
      if (!signedIn || !isSupabaseConfigured()) {
        recordLocalChallengeCompletion(challenge.id);
        setCompleted(true);
        setMessage("Challenge complete. Your result is saved in this browser.");
        return;
      }
      const saved = await saveChallengeResult(challenge.id);
      if (saved) {
        setCompleted(true);
        setMessage("Challenge complete. Your result is saved to your profile.");
      } else {
        setMessage("All steps are done. Sign in to save this challenge to your profile.");
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "We couldn’t save this challenge. Check your internet connection and try again.");
    } finally {
      setSaving(false);
    }
  };

  if (!challenge) {
    return <main className="mx-auto max-w-3xl px-4 py-16"><h1 className="text-2xl font-bold">We couldn’t find that challenge.</h1><BackButton label="← Back to challenges" className="mt-4 inline-block text-sm font-semibold text-emerald-800 dark:text-emerald-300" /></main>;
  }

  if (!completionChecked) {
    return <main className="mx-auto max-w-3xl px-4 py-16 text-stone-600 dark:text-stone-300" role="status">Loading your challenge history...</main>;
  }

  if (message.startsWith("Could not check saved challenge history")) {
    return <main className="mx-auto max-w-3xl px-4 py-16"><p className="text-sm text-rose-700 dark:text-rose-300" role="alert">{message}</p><BackButton label="← Back to challenges" className="mt-4 inline-block text-sm font-semibold text-emerald-800 dark:text-emerald-300" /></main>;
  }

  if (completed) {
    return (
      <main className="min-h-screen bg-[color:var(--background)] px-4 py-16 text-[color:var(--foreground)]">
        <section className="mx-auto max-w-2xl rounded-[28px] border border-stone-200 bg-white/80 p-8 text-center shadow-sm dark:border-stone-700 dark:bg-stone-900/80">
          <p className="section-kicker">Already finished</p>
          <h1 className="mt-3 text-3xl font-black">You’ve completed this challenge.</h1>
          <p className="mt-3 text-sm leading-6 text-stone-600 dark:text-stone-300">Finished challenges leave your practice list so you can focus on new ones.</p>
          <Link href="/challenges" className="mt-6 inline-flex rounded-md bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white">Choose another challenge</Link>
        </section>
      </main>
    );
  }

  const playgroundHref = `/playground?lang=${challenge.language}&code=${encodeURIComponent(challenge.starterCode)}`;
  const completedCount = checkedSteps.filter(Boolean).length;

  return (
    <main className="min-h-screen bg-[color:var(--background)] px-4 py-10 text-[color:var(--foreground)] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <BackButton label="← All challenges" className="inline-flex items-center gap-2 text-sm font-semibold text-stone-600 hover:text-stone-950 dark:text-stone-300 dark:hover:text-white" />
        <header className="mt-6 border-b border-stone-300 pb-6 dark:border-stone-700">
          <p className="section-kicker">{challenge.tool} · {challenge.difficulty} · {challenge.duration} workflow</p>
          <h1 className="mt-2 text-3xl font-black sm:text-4xl">{challenge.title}</h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-stone-600 dark:text-stone-300">{challenge.scenario}</p>
        </header>

        <div className="mt-7 grid gap-8 lg:grid-cols-[minmax(0,1fr)_290px]">
          <section>
            <div className="flex items-end justify-between gap-4">
                <div><p className="section-kicker">Your goal</p><h2 className="mt-2 text-xl font-bold">{challenge.goal}</h2></div>
                <span className="shrink-0 text-sm font-semibold text-stone-500 dark:text-stone-400">{stepsLoaded ? `${completedCount}/${challenge.steps.length}` : "Loading saved steps..."}</span>
            </div>
            <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-stone-200 dark:bg-stone-800" role="progressbar" aria-label="Challenge steps completed" aria-valuemin={0} aria-valuemax={challenge.steps.length} aria-valuenow={completedCount}>
              <div className="h-full rounded-full bg-emerald-700 transition-all dark:bg-emerald-400" style={{ width: `${(completedCount / challenge.steps.length) * 100}%` }} />
            </div>
            <ol className="mt-5 divide-y divide-stone-200 border-y border-stone-200 dark:divide-stone-700 dark:border-stone-700">
              {challenge.steps.map((step, index) => (
                <li key={step.title} className="py-4">
                  <label className="flex cursor-pointer items-start gap-3">
                    <input type="checkbox" checked={checkedSteps[index] ?? false} disabled={!stepsLoaded} onChange={() => toggleStep(index)} className="mt-1 h-4 w-4 rounded border-stone-400 accent-emerald-700 disabled:cursor-wait" />
                    <span>
                      <span className={`block font-semibold ${checkedSteps[index] ? "text-stone-500 line-through dark:text-stone-400" : ""}`}>{step.title}</span>
                      <span className="mt-1 block text-sm leading-6 text-stone-600 dark:text-stone-300">{step.detail}</span>
                    </span>
                  </label>
                </li>
              ))}
            </ol>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button type="button" onClick={() => void markComplete()} disabled={!allStepsComplete || completed || saving} className="rounded-md bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50">
                {saving ? "Saving..." : completed ? "Completed" : "Finish challenge"}
              </button>
              {completed ? <span className="text-sm font-semibold text-emerald-800 dark:text-emerald-300">Saved to profile</span> : null}
            </div>
            {message ? <p className="mt-3 text-sm text-stone-600 dark:text-stone-300" role="status">{message}</p> : null}
          </section>

          <aside className="h-fit border-t border-stone-300 pt-5 dark:border-stone-700 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
            <p className="section-kicker">Practice tool</p>
            <h2 className="mt-2 text-lg font-bold">Start with a sample</h2>
            <p className="mt-2 text-sm leading-6 text-stone-600 dark:text-stone-300">Open the sample in the {challenge.language.toUpperCase()} playground. Edit and run it as you work through the steps.</p>
            <Link href={playgroundHref} className="mt-4 inline-flex rounded-md bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-stone-700 dark:bg-stone-100 dark:text-stone-900">Open in playground</Link>
            <div className="mt-6 border-t border-stone-200 pt-4 dark:border-stone-700">
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">When you’re done</p>
              <p className="mt-2 text-sm leading-6 text-stone-600 dark:text-stone-300">Check off every step to earn the achievement. Your checklist is saved in this browser.</p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
