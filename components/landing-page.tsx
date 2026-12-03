"use client";

import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Enso, HeroBackdrop, HeroOrnaments, Sakura, Torii } from "@/components/japanese-theme";

const features = [
  {
    number: "01",
    title: "Quizzes",
    description: "Learn the core ideas in SQL, Excel, Python, Power BI, and more with clear explanations.",
    href: "/quizzes",
    action: "Browse quizzes",
  },
  {
    number: "02",
    title: "Challenges",
    description: "Use what you know to solve practical data tasks, one step at a time.",
    href: "/challenges",
    action: "See challenges",
  },
  {
    number: "03",
    title: "Sample datasets",
    description: "Explore and download small datasets you can use to practice analysis.",
    href: "/datasets",
    action: "Explore datasets",
  },
  {
    number: "04",
    title: "Learning roadmaps",
    description: "Follow clear topic guides that show what to learn next for each tool.",
    href: "/learning-roadmap",
    action: "View roadmaps",
  },
  {
    number: "05",
    title: "Data tools",
    description: "Try SQL and Python in your browser, preview CSV files, and convert formulas.",
    href: "/tools",
    action: "Explore tools",
  },
];

export function LandingPage({ onTryAsGuest }: { onTryAsGuest: () => void }) {
  return (
    <div className="relative isolate min-h-screen text-[color:var(--foreground)]">
      <SiteHeader variant="public" />
      <HeroBackdrop fadeEdges={false} />

      <main className="relative z-10">
        <section className="container-shell hero-stage relative isolate grid gap-12 overflow-hidden py-16 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:py-28">
          <HeroOrnaments />
          <div className="relative z-10">
            <p className="section-kicker">Practical data skills, built by doing</p>
            <h1 className="mt-5 max-w-3xl text-5xl font-black leading-[0.98] tracking-[-0.065em] text-stone-900 sm:text-6xl lg:text-7xl dark:text-stone-50">
              Get better with data, one real skill at a time.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-stone-600 dark:text-stone-300">
              Learn SQL, Excel, Python, and Power BI with short quizzes, hands-on challenges, sample datasets, and clear learning guides. Start with the basics and build skills you can use at work.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/signup"
                className="rounded-full bg-stone-900 px-6 py-3 text-sm font-semibold text-white shadow-[0_12px_28px_rgba(28,25,23,0.18)] transition hover:bg-stone-700 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-white"
              >
                Sign up free
              </Link>
              <Link
                href="/login"
                className="rounded-full border border-stone-300 bg-white/70 px-6 py-3 text-sm font-semibold text-stone-700 transition hover:border-stone-500 hover:text-stone-950 dark:border-stone-700 dark:bg-stone-900/70 dark:text-stone-200 dark:hover:text-white"
              >
                Log in
              </Link>
              <button
                type="button"
                onClick={onTryAsGuest}
                className="text-sm font-semibold text-emerald-800 underline decoration-emerald-300 underline-offset-4 transition hover:text-emerald-600 dark:text-emerald-300 dark:hover:text-emerald-200"
              >
                Explore as a guest
              </button>
            </div>
            <p className="mt-4 text-xs text-stone-500 dark:text-stone-400">
              No experience needed. Start for free.
            </p>
          </div>

          <aside className="glass-card relative z-10 overflow-hidden p-6 sm:p-8" aria-label="How DataDojo helps you learn">
            <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-emerald-200/50 blur-3xl dark:bg-emerald-700/20" />
            <div className="relative">
              <p className="section-kicker">A clear way to get started</p>
              <h2 className="mt-3 max-w-sm text-2xl font-black tracking-tight text-stone-900 dark:text-stone-50">
                Learn a concept. Try it. Build on it.
              </h2>
              <ol className="mt-7 divide-y divide-stone-200 dark:divide-stone-700">
                <li className="flex gap-4 py-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-stone-900 text-xs font-bold text-white dark:bg-stone-100 dark:text-stone-900">1</span>
                  <div>
                    <h3 className="font-semibold text-stone-900 dark:text-stone-50">Choose a skill</h3>
                    <p className="mt-1 text-sm leading-6 text-stone-600 dark:text-stone-300">Pick a tool and a level that feels right for you.</p>
                  </div>
                </li>
                <li className="flex gap-4 py-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-stone-900 text-xs font-bold text-white dark:bg-stone-100 dark:text-stone-900">2</span>
                  <div>
                    <h3 className="font-semibold text-stone-900 dark:text-stone-50">Practice with feedback</h3>
                    <p className="mt-1 text-sm leading-6 text-stone-600 dark:text-stone-300">Answer questions and learn why each answer works.</p>
                  </div>
                </li>
                <li className="flex gap-4 py-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-stone-900 text-xs font-bold text-white dark:bg-stone-100 dark:text-stone-900">3</span>
                  <div>
                    <h3 className="font-semibold text-stone-900 dark:text-stone-50">Use it on a real task</h3>
                    <p className="mt-1 text-sm leading-6 text-stone-600 dark:text-stone-300">Work through challenges with sample data and familiar tools.</p>
                  </div>
                </li>
              </ol>
            </div>
          </aside>
        </section>

        <section className="container-shell pb-20 sm:pb-24" aria-labelledby="features-heading">
          <div className="mb-8 max-w-2xl">
            <p className="section-kicker">Everything you need to practice</p>
            <h2 id="features-heading" className="mt-3 text-3xl font-black tracking-[-0.05em] text-stone-900 sm:text-4xl dark:text-stone-50">
              A hands-on place to build your data skills.
            </h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <Link
                key={feature.number}
                href={feature.href}
                className="glass-card group flex min-h-52 flex-col p-5 transition hover:-translate-y-0.5 hover:border-emerald-400 sm:p-6"
              >
                <span className="text-xs font-bold tracking-[0.18em] text-emerald-800 dark:text-emerald-300">{feature.number}</span>
                <h3 className="mt-4 text-xl font-bold text-stone-900 dark:text-stone-50">{feature.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-6 text-stone-600 dark:text-stone-300">{feature.description}</p>
                <span className="mt-5 text-sm font-semibold text-stone-800 transition group-hover:text-emerald-700 dark:text-stone-200 dark:group-hover:text-emerald-300">
                  {feature.action} <span aria-hidden="true">→</span>
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section className="container-shell pb-20 sm:pb-24">
          <div className="glass-card relative isolate flex flex-col gap-6 overflow-hidden p-6 sm:flex-row sm:items-center sm:justify-between sm:p-9">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
              <Sakura count={14} />
              <Torii className="absolute -right-4 -top-20 h-56 w-64" />
              <Enso opacity={0.15} className="absolute -bottom-16 right-20 h-52 w-52" />
              <span className="animate-spin-slow absolute right-8 top-8 h-40 w-40 rounded-full border border-dashed border-[color:var(--primary)] opacity-20" />
            </div>
            <div className="relative z-10 max-w-2xl">
              <p className="section-kicker">Start learning today</p>
              <h2 className="mt-3 text-2xl font-black tracking-tight text-stone-900 sm:text-3xl dark:text-stone-50">
                Your next data skill is closer than you think.
              </h2>
              <p className="mt-2 text-sm leading-6 text-stone-600 dark:text-stone-300">
                Create a free account to save your quiz results and track your progress.
              </p>
            </div>
            <Link
              href="/signup"
              className="relative z-10 inline-flex shrink-0 items-center justify-center rounded-full bg-emerald-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 dark:bg-emerald-500 dark:text-stone-950 dark:hover:bg-emerald-400"
            >
              Get started
            </Link>
          </div>
        </section>
      </main>

      <div className="relative z-10">
        <SiteFooter />
      </div>
    </div>
  );
}
