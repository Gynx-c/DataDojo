"use client";

import Link from "next/link";
import { notFound, useParams, useSearchParams } from "next/navigation";
import { BackButton } from "@/components/back-button";
import { Suspense, useEffect, useState, type FormEvent } from "react";
import {
  getLevelDisplayName,
  getTrackDisplayName,
  getTrackLevelQuestions,
  levelSchema,
  trackSchema,
} from "@/lib/content";
import { getTopicById } from "@/lib/topic-content";
import {
  getLocalMissedQuestionIds,
  getLocalUnseenQuestionIds,
  QUIZ_ATTEMPT_STORAGE_PREFIX,
  recordLocalQuizAnswer,
} from "@/lib/progressive-quizzes";
import {
  getMissedQuestionIds,
  getUnseenQuestionIds,
  hasSignedInUser,
  recordQuestionAnswer,
} from "@/lib/progressive-quiz-service";
import { isSupabaseConfigured, saveQuizResult } from "@/lib/supabase";

export default function QuizLevelPage() {
  return (
    <Suspense fallback={<main className="min-h-[65vh] px-4 py-12 text-center text-sm text-stone-600 dark:text-stone-300" role="status">Loading your quiz...</main>}>
      <QuizLevelSession />
    </Suspense>
  );
}

function QuizLevelSession() {
  const params = useParams<{ track: string; level: string }>();
  const searchParams = useSearchParams();
  const topicId = searchParams.get("topic");
  const selectedTopic = topicId ? getTopicById(topicId) : null;
  const questions = selectedTopic?.questions ?? getTrackLevelQuestions(params.track, params.level);
  const parsedTrack = trackSchema.safeParse(params.track);
  const parsedLevel = levelSchema.safeParse(params.level);
  const track = parsedTrack.success ? parsedTrack.data : null;
  const level = parsedLevel.success ? parsedLevel.data : null;
  const [questionIndex, setQuestionIndex] = useState(0);
  const [deliveredQuestions, setDeliveredQuestions] = useState<typeof questions>([]);
  const [answer, setAnswer] = useState<string | string[]>("");
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [savingResult, setSavingResult] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [loadingQuestions, setLoadingQuestions] = useState(true);
  const [sessionReady, setSessionReady] = useState(false);
  const [sessionResumed, setSessionResumed] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [reviewMode, setReviewMode] = useState(false);
  const [hasMissedQuestions, setHasMissedQuestions] = useState(false);
  const [missedInSession, setMissedInSession] = useState<string[]>([]);
  const [loadError, setLoadError] = useState("");

  if (
    !questions.length ||
    (topicId && (
      !selectedTopic ||
      selectedTopic.track !== params.track ||
      selectedTopic.level !== params.level
    ))
  ) {
    notFound();
  }

  const question = deliveredQuestions[questionIndex];
  const isComplete = questionIndex >= deliveredQuestions.length;
  const expected = Array.isArray(question?.answer) ? question.answer : [question?.answer ?? ""];
  const provided = Array.isArray(answer) ? answer : [answer];
  const isCorrect =
    expected.length === provided.length &&
    expected.every((value) => provided.some((entry) => entry.trim().toLowerCase() === value.trim().toLowerCase()));

  const attemptKey = track && level
    ? `${QUIZ_ATTEMPT_STORAGE_PREFIX}:${track}:${level}${selectedTopic ? `:${selectedTopic.id}` : ""}`
    : "";
  const reviewHref = `/quizzes/${track}/${level}?review=1${selectedTopic ? `&topic=${encodeURIComponent(selectedTopic.id)}` : ""}`;

  useEffect(() => {
    if (!track || !level) return;
    let active = true;

    const loadQuestions = async () => {
      setSessionReady(false);
      setLoadingQuestions(true);
      setLoadError("");
      setSessionResumed(false);
      const isReview = new URLSearchParams(window.location.search).get("review") === "1";
      setReviewMode(isReview);

      try {
        const accountSession = await hasSignedInUser();
        if (!active) return;
        setSignedIn(accountSession);

        const allMissedIds = accountSession ? await getMissedQuestionIds(track, level) : getLocalMissedQuestionIds(track, level);
        const missedIds = questions.filter((item) => allMissedIds.includes(item.id)).map((item) => item.id);
        setHasMissedQuestions(missedIds.length > 0);
        const questionIds = isReview
          ? missedIds
          : accountSession ? await getUnseenQuestionIds(track, level, questions) : getLocalUnseenQuestionIds(track, level, questions);
        if (!active) return;

        const selectedQuestions = questions.filter((item) => questionIds.includes(item.id));
        setDeliveredQuestions(selectedQuestions);

        let restored = false;
        if (!isReview && attemptKey) {
          try {
            const rawAttempt = window.localStorage.getItem(attemptKey);
            if (rawAttempt) {
              const saved = JSON.parse(rawAttempt) as { questionIds?: string[]; questionIndex?: number; answer?: string | string[]; submitted?: boolean; score?: number; missed?: string[] };
              const savedQuestions = (saved.questionIds ?? []).map((id) => questions.find((item) => item.id === id)).filter((item): item is (typeof questions)[number] => Boolean(item));
              const savedIndex = Math.min(saved.questionIndex ?? 0, savedQuestions.length);
              if (savedQuestions.length && savedQuestions.slice(savedIndex).every((item) => selectedQuestions.some((candidate) => candidate.id === item.id))) {
                setDeliveredQuestions(savedQuestions);
                setQuestionIndex(savedIndex);
                setAnswer(saved.answer ?? "");
                setSubmitted(saved.submitted ?? false);
                setScore(saved.score ?? 0);
                setMissedInSession(saved.missed ?? []);
                setSessionResumed(savedIndex > 0);
                restored = true;
              }
            }
          } catch {
            window.localStorage.removeItem(attemptKey);
          }
        }

        if (!restored) {
          setQuestionIndex(0);
          setAnswer("");
          setSubmitted(false);
          setScore(0);
          setMissedInSession([]);
          setSessionResumed(false);
        }
      } catch (error) {
        if (!active) return;
        setLoadError(error instanceof Error ? error.message : "We couldn’t load your quiz progress. Please refresh the page.");
        setDeliveredQuestions([]);
      } finally {
        if (active) {
          setLoadingQuestions(false);
          setSessionReady(true);
        }
      }
    };

    void loadQuestions();
    return () => { active = false; };
  }, [track, level, attemptKey, questions]);

  useEffect(() => {
    if (!sessionReady || !attemptKey || reviewMode) return;
    if (questionIndex >= deliveredQuestions.length) {
      window.localStorage.removeItem(attemptKey);
      return;
    }
    try {
      window.localStorage.setItem(attemptKey, JSON.stringify({
        questionIds: deliveredQuestions.map((item) => item.id),
        questionIndex,
        answer,
        submitted,
        score,
        missed: missedInSession,
      }));
    } catch {
      // The active quiz remains usable if browser storage is unavailable.
    }
  }, [sessionReady, attemptKey, reviewMode, deliveredQuestions, questionIndex, answer, submitted, score, missedInSession]);

  const submitAnswer = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!answer.length || submitted) return;
    if (isCorrect) setScore((current) => current + 1);
    setSubmitted(true);
  };

  const skipQuestion = () => {
    if (submitted) return;
    setAnswer("");
    setSubmitted(true);
  };

  const advance = async () => {
    if (!question || !track || !level) return;
    const finalScore = score;
    if (!reviewMode) {
      const historyEntry = {
        quiz_id: question.id,
        track,
        level,
        score: isCorrect ? 1 : 0,
        chosen_answer: answer,
        completed_at: new Date().toISOString(),
      } as const;
      if (signedIn) {
        try {
          await recordQuestionAnswer(track, level, question.id, historyEntry.score, questions.length, answer);
        } catch (error) {
          recordLocalQuizAnswer(historyEntry);
          setSaveMessage(error instanceof Error ? `Your progress was saved in this browser. ${error.message}` : "Your progress was saved in this browser because we couldn’t reach your account.");
        }
      } else {
        recordLocalQuizAnswer(historyEntry);
      }
    }
    if (!isCorrect) setMissedInSession((current) => current.includes(question.id) ? current : [...current, question.id]);

    const nextIndex = questionIndex + 1;
    setQuestionIndex(nextIndex);
    setAnswer("");
    setSubmitted(false);

    if (nextIndex === deliveredQuestions.length && !reviewMode && signedIn && isSupabaseConfigured()) {
      setSavingResult(true);
      try {
        const saved = await saveQuizResult({ track, level, score: finalScore, total_questions: deliveredQuestions.length });
        setSaveMessage(saved ? "Your result was saved to your account." : "Your quiz progress was saved.");
      } catch {
        setSaveMessage("Your quiz progress was saved, but we couldn’t save the session summary.");
      } finally {
        setSavingResult(false);
      }
    } else if (nextIndex === deliveredQuestions.length) {
      setSaveMessage(reviewMode ? "Review complete. Your progress wasn’t changed." : signedIn ? "Your quiz progress is saved." : "Your progress is saved in this browser.");
    }
  };

  return (
    <main className="min-h-screen bg-[color:var(--background)] px-4 py-12 text-stone-900 dark:text-stone-50">
      <div className="mx-auto max-w-3xl">
        <BackButton
          label="← All quizzes"
          className="text-sm font-semibold text-stone-600 hover:text-stone-900 dark:text-stone-300 dark:hover:text-white"
        />

        <header className="mb-8 mt-8">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-stone-500 dark:text-stone-400">
            {getTrackDisplayName(params.track)} / {selectedTopic?.title ?? getLevelDisplayName(params.level)}
          </p>
          <h1 className="mt-2 text-4xl font-black tracking-[-0.06em]">{selectedTopic ? `${selectedTopic.title} quiz` : "Practice session"}</h1>
          {selectedTopic ? <p className="mt-2 text-sm leading-6 text-stone-600 dark:text-stone-300">{selectedTopic.summary}</p> : null}
          <div className="mt-5 flex items-center justify-between text-sm text-stone-600 dark:text-stone-300">
            <span>{loadingQuestions ? "Loading questions..." : isComplete ? "Quiz complete" : `${sessionResumed ? "Resumed · " : ""}Question ${questionIndex + 1} of ${deliveredQuestions.length}`}</span>
            <span>Score {score}</span>
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-stone-200 dark:bg-stone-800" aria-label="Quiz progress">
            <div
              className="h-full rounded-full bg-stone-800 transition-all dark:bg-stone-200"
              style={{ width: `${deliveredQuestions.length ? (questionIndex / deliveredQuestions.length) * 100 : 0}%` }}
            />
          </div>
        </header>

        {selectedTopic ? (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm dark:border-sky-900 dark:bg-sky-950/30">
            <span className="text-sky-900 dark:text-sky-100">Ready to apply this topic to a practical task?</span>
            <Link href={`/playground?project=${encodeURIComponent(selectedTopic.project.id)}`} className="font-semibold text-sky-800 underline underline-offset-2 dark:text-sky-200">
              Open the project in Playground
            </Link>
          </div>
        ) : null}

        {loadingQuestions ? (
          <section className="rounded-[28px] border border-stone-200 bg-white p-7 dark:border-stone-700 dark:bg-stone-900" role="status">Getting your next questions ready...</section>
        ) : loadError ? (
          <section className="rounded-[28px] border border-rose-200 bg-rose-50 p-7 text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200" role="alert">{loadError}</section>
        ) : !deliveredQuestions.length ? (
          <section className="rounded-[28px] border border-stone-200 bg-white p-7 dark:border-stone-700 dark:bg-stone-900">
            <h2 className="text-2xl font-bold">{reviewMode ? "No missed questions to review" : "You’ve answered all the questions at this level"}</h2>
            <p className="mt-3 text-stone-600 dark:text-stone-300">Choose another level or topic to keep practicing.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              {!reviewMode && hasMissedQuestions ? <a href={reviewHref} className="rounded-full border border-amber-300 px-5 py-3 text-sm font-semibold text-amber-900 dark:border-amber-800 dark:text-amber-200">Review missed questions</a> : null}
              <Link href={`/quizzes/${track}`} className="rounded-full bg-stone-900 px-5 py-3 text-sm font-semibold text-white dark:bg-stone-100 dark:text-stone-900">View track levels</Link>
              <Link href="/quizzes#topic-explorer" className="rounded-full border border-stone-300 px-5 py-3 text-sm font-semibold dark:border-stone-700">Explore topics</Link>
              <Link href="/quizzes" className="rounded-full border border-stone-300 px-5 py-3 text-sm font-semibold dark:border-stone-700">Choose another tool</Link>
            </div>
          </section>
        ) : isComplete ? (
          <section className="rounded-[28px] border border-stone-200 bg-white p-7 shadow-sm dark:border-stone-700 dark:bg-stone-900 sm:p-9">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-stone-500 dark:text-stone-400">{reviewMode ? "Review" : "Results"}</p>
            <h2 className="mt-3 text-3xl font-black tracking-[-0.05em]">You scored {score} / {deliveredQuestions.length}</h2>
            <p className="mt-3 text-stone-600 dark:text-stone-300">
              {reviewMode ? "Review questions don’t count toward your level progress." : "Each question counts once, so answered questions won’t appear again."}
            </p>
            <p className="mt-3 text-sm text-stone-500 dark:text-stone-400" role="status">
              {savingResult ? "Saving your result..." : saveMessage}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              {!reviewMode && missedInSession.length ? (
                <a href={reviewHref} className="rounded-full border border-amber-300 px-5 py-3 text-sm font-semibold text-amber-900 dark:border-amber-800 dark:text-amber-200">Review missed questions</a>
              ) : null}
              {selectedTopic ? <Link href={`/playground?project=${encodeURIComponent(selectedTopic.project.id)}`} className="rounded-full border border-sky-300 px-5 py-3 text-sm font-semibold text-sky-800 dark:border-sky-800 dark:text-sky-200">Try the project</Link> : null}
              {saveMessage === "Your result was saved to your account." ? (
                <Link href="/dashboard" className="rounded-full border border-stone-300 px-5 py-3 text-sm font-semibold text-stone-700 hover:border-stone-500 dark:border-stone-700 dark:text-stone-200">
                  View profile and achievements
                </Link>
              ) : null}
              <Link href="/quizzes" className="rounded-full border border-stone-300 px-5 py-3 text-sm font-semibold text-stone-700 hover:border-stone-500 dark:border-stone-700 dark:text-stone-200">
                Choose another quiz
              </Link>
            </div>
          </section>
        ) : (
          <section className="rounded-[28px] border border-stone-200 bg-white p-7 shadow-sm dark:border-stone-700 dark:bg-stone-900 sm:p-9">
            {reviewMode ? <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-amber-700 dark:text-amber-300">Review missed question</p> : null}
            <h2 className="text-2xl font-bold leading-snug tracking-[-0.03em]">{question.prompt}</h2>

            <form onSubmit={submitAnswer} className="mt-7 space-y-3">
              {question.options ? (
                question.options.map((option) => {
                  const selected = Array.isArray(answer) ? answer.includes(option) : answer === option;
                  const correctOption = expected.includes(option);
                  const resultStyle = submitted && correctOption
                    ? "border-emerald-500 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/40"
                    : submitted && selected
                      ? "border-rose-500 bg-rose-50 dark:border-rose-900 dark:bg-rose-950/40"
                      : selected
                        ? "border-stone-800 bg-stone-100 dark:border-stone-300 dark:bg-stone-800"
                        : "border-stone-200 hover:border-stone-400 dark:border-stone-700 dark:hover:border-stone-500";

                  return (
                    <label key={option} className={`flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 text-sm transition ${resultStyle}`}>
                      <input
                        type={question.type === "multi-select" ? "checkbox" : "radio"}
                        name="quiz-answer"
                        value={option}
                        checked={selected}
                        disabled={submitted}
                        onChange={() => {
                          if (question.type === "multi-select") {
                            const current = Array.isArray(answer) ? answer : [];
                            setAnswer(selected ? current.filter((value) => value !== option) : [...current, option]);
                          } else {
                            setAnswer(option);
                          }
                        }}
                        className="h-4 w-4 accent-stone-800"
                      />
                      <span>{option}</span>
                    </label>
                  );
                })
              ) : (
                <input
                  type="text"
                  value={Array.isArray(answer) ? answer.join(", ") : answer}
                  disabled={submitted}
                  onChange={(event) => setAnswer(event.target.value)}
                  placeholder="Enter your answer"
                  className="w-full rounded-2xl border border-stone-300 bg-white px-4 py-3 text-sm outline-none focus:border-stone-600 dark:border-stone-700 dark:bg-stone-950 dark:text-white"
                  autoComplete="off"
                />
              )}

              {submitted ? (
                <div className={`mt-5 rounded-2xl border p-4 text-sm ${isCorrect ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200" : "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200"}`}>
                  <p className="font-semibold">{isCorrect ? "Correct" : `Not quite — the answer is: ${expected.join(", ")}`}</p>
                  <p className="mt-1">{question.explanation}</p>
                </div>
              ) : null}

              <div className="pt-3">
                {submitted ? (
                  <button type="button" onClick={() => void advance()} disabled={savingResult} className="rounded-full bg-stone-900 px-5 py-3 text-sm font-semibold text-white hover:bg-stone-700 disabled:opacity-50 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-white">
                    {questionIndex === deliveredQuestions.length - 1 ? "See results" : "Next question"}
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center gap-3">
                    <button type="submit" disabled={!answer.length} className="rounded-full bg-stone-900 px-5 py-3 text-sm font-semibold text-white hover:bg-stone-700 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-white">
                      Check answer
                    </button>
                    <button type="button" onClick={skipQuestion} className="rounded-full border border-stone-300 px-5 py-3 text-sm font-semibold text-stone-700 transition hover:border-rose-400 hover:text-rose-800 dark:border-stone-700 dark:text-stone-200 dark:hover:border-rose-800 dark:hover:text-rose-200">
                      Skip question (counts as incorrect)
                    </button>
                  </div>
                )}
              </div>
            </form>
          </section>
        )}
      </div>
    </main>
  );
}