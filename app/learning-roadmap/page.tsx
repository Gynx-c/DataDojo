import type { Metadata } from "next";
import Link from "next/link";
import { roadmapContent } from "@/lib/roadmap-content";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Data Learning Roadmaps | DataDojo",
  description: "Follow clear learning roadmaps that connect data skills, guided practice, quizzes, challenges, and projects into a practical sequence for steady progress.",
  path: "/learning-roadmap",
});

export default function LearningRoadmapPage() {
  return (
      <main className="container-shell min-h-[70vh] py-12 sm:py-16 text-[color:var(--foreground)]">
        <header className="mb-9 max-w-3xl">
          <p className="section-kicker">Learning guide</p>
          <h1 className="mt-2 text-4xl font-black tracking-[-0.06em] text-stone-900 dark:text-stone-50">
            Learning Roadmap
          </h1>
          <p className="mt-3 text-base leading-7 text-stone-600 dark:text-stone-300">
            Pick a tool to see a step-by-step guide to its key topics. These guides are for reference and don’t track your progress.
          </p>
        </header>

        <section aria-label="Available tool roadmaps" className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {roadmapContent.map((roadmap) => (
            <Link
              key={roadmap.id}
              href={`/learning-roadmap/${roadmap.id}`}
              className="glass-card group flex min-h-56 flex-col p-6 transition hover:-translate-y-1 hover:shadow-[0_26px_60px_rgba(17,17,17,0.08)]"
            >
              <span aria-hidden="true" className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-xl font-black text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">
                {roadmap.icon}
              </span>
              <h2 className="mt-5 text-2xl font-black tracking-tight text-stone-900 dark:text-stone-50">{roadmap.toolName}</h2>
              <p className="mt-2 flex-1 text-sm leading-6 text-stone-600 dark:text-stone-300">{roadmap.description}</p>
              <span className="mt-5 border-t border-stone-200 pt-4 text-sm font-semibold text-emerald-800 group-hover:text-emerald-600 dark:border-stone-700 dark:text-emerald-300">
                View learning guide <span aria-hidden="true">→</span>
              </span>
            </Link>
          ))}
        </section>
      </main>
  );
}
