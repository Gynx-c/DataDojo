"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { BackButton } from "@/components/back-button";
import { BookmarkButton } from "@/components/bookmark-button";
import type { Level, QuizQuestion, Track } from "@/lib/content";

type QuizQuestionDetailProps = {
  question: QuizQuestion;
  track: Track;
  level: Level;
  trackLabel: string;
  levelLabel: string;
  questionId: string;
};

export function QuizQuestionDetail({
  question,
  track,
  level,
  trackLabel,
  levelLabel,
  questionId,
}: QuizQuestionDetailProps) {
  const [answer, setAnswer] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const expectedAnswers = Array.isArray(question.answer) ? question.answer : [question.answer];
  const normalizedExpected = expectedAnswers.map((value) => value.trim().toLocaleLowerCase());
  const normalizedAnswer = answer.map((value) => value.trim().toLocaleLowerCase());
  const isCorrect = normalizedExpected.length === normalizedAnswer.length
    && normalizedExpected.every((value) => normalizedAnswer.includes(value));

  const toggleAnswer = (option: string) => {
    setAnswer((current) => current.includes(option)
      ? current.filter((value) => value !== option)
      : [...current, option]);
  };

  const submitAnswer = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!answer.some((value) => value.trim()) || submitted) return;
    setSubmitted(true);
  };

  return (
    <main className="min-h-[65vh] bg-[color:var(--background)] px-4 py-10 text-[color:var(--foreground)] sm:px-6 lg:px-8">
      <article className="mx-auto max-w-3xl">
        <BackButton
          label="← Back to quiz"
          className="inline-flex items-center gap-2 text-sm font-semibold text-stone-600 hover:text-stone-950 dark:text-stone-300 dark:hover:text-white"
        />
        <header className="mt-6 border-b border-stone-300 pb-6 dark:border-stone-700">
          <p className="section-kicker">{trackLabel} · {levelLabel} quiz question</p>
          <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
            <h1 className="min-w-0 flex-1 text-3xl font-black tracking-tight sm:text-4xl">{question.prompt}</h1>
            <BookmarkButton itemType="quiz" itemId={questionId} title={question.prompt} />
          </div>
        </header>

        <form onSubmit={submitAnswer} className="mt-7">
          <fieldset disabled={submitted} className="space-y-3">
            <legend className="mb-4 text-sm font-semibold text-stone-700 dark:text-stone-200">
              {question.type === "multi-select" ? "Select every correct answer." : "Choose your answer."}
            </legend>
            {question.options ? question.options.map((option) => (
              <label key={option} className="flex cursor-pointer items-start gap-3 rounded-xl border border-stone-200 bg-white/70 p-4 text-sm transition hover:border-emerald-500 dark:border-stone-700 dark:bg-stone-900/70">
                <input
                  type={question.type === "multi-select" ? "checkbox" : "radio"}
                  name="quiz-answer"
                  checked={answer.includes(option)}
                  onChange={() => question.type === "multi-select" ? toggleAnswer(option) : setAnswer([option])}
                  className="mt-0.5 accent-emerald-700"
                />
                <span>{option}</span>
              </label>
            )) : (
              <label className="block">
                <span className="sr-only">Your answer</span>
                <input
                  type="text"
                  value={answer[0] ?? ""}
                  onChange={(event) => setAnswer([event.target.value])}
                  className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20 dark:border-stone-700 dark:bg-stone-900"
                />
              </label>
            )}
          </fieldset>

          {!submitted ? (
            <button type="submit" disabled={!answer.some((value) => value.trim())} className="mt-5 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50">
              Check answer
            </button>
          ) : (
            <section aria-live="polite" className={`mt-5 rounded-xl border p-4 ${isCorrect ? "border-emerald-300 bg-emerald-50 dark:border-emerald-900 dark:bg-emerald-950/40" : "border-amber-300 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/40"}`}>
              <h2 className="font-bold">{isCorrect ? "Correct" : "Not quite"}</h2>
              <p className="mt-2 text-sm leading-6">{question.explanation}</p>
            </section>
          )}
        </form>

        <Link href={`/quizzes/${track}/${level}`} className="mt-8 inline-flex rounded-xl border border-stone-300 px-4 py-2.5 text-sm font-semibold hover:border-stone-500 dark:border-stone-700">
          Practice the full {trackLabel} {levelLabel.toLowerCase()} quiz
        </Link>
      </article>
    </main>
  );
}
