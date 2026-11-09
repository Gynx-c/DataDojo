import Link from "next/link";
import { type Level, type Track, getTrackLevelQuestions, levelDetails } from "@/lib/content";

const levels = Object.keys(levelDetails) as Level[];
const descriptions: Record<Level, string> = {
  beginner: "Build core knowledge with essential terms and straightforward examples.",
  intermediate: "Apply concepts to common workflows and interpret their results.",
  pro: "Use advanced features and techniques across real-world workflows.",
};

export function TrackLevelPicker({ track, label }: { track: Track; label: string }) {
  return (
    <section className="grid gap-4 md:grid-cols-3" aria-label={`${label} quiz levels`}>
      {levels.map((levelKey) => {
        const level = levelDetails[levelKey];
        const questionCount = getTrackLevelQuestions(track, levelKey).length;

        return (
          <Link
            key={levelKey}
            href={`/quizzes/${track}/${levelKey}`}
            className="group flex min-h-64 flex-col rounded-[24px] border border-stone-200 bg-white p-6 transition hover:-translate-y-1 hover:border-stone-400 hover:shadow-[0_18px_40px_rgba(17,17,17,0.08)] dark:border-stone-700 dark:bg-stone-900 dark:hover:border-stone-500"
          >
            <div className="flex items-center justify-between gap-3">
              <span className={`h-2.5 w-2.5 rounded-full ${level.accent}`} />
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-stone-500 dark:text-stone-400">{questionCount} questions</span>
            </div>
            <h2 className="mt-7 text-2xl font-black tracking-[-0.04em]">{level.label}</h2>
            <p className="mt-3 flex-1 text-sm leading-6 text-stone-600 dark:text-stone-300">{descriptions[levelKey]}</p>
            <div className="mt-6 flex items-center justify-between border-t border-stone-200 pt-4 text-sm dark:border-stone-700">
              <span className="font-semibold text-stone-800 dark:text-stone-100">Start this quiz</span>
              <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
            </div>
          </Link>
        );
      })}
    </section>
  );
}
