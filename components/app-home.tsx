import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { RoadmapSwimlanes } from "@/components/roadmap-swimlanes";
import { WorkspaceInsights } from "@/components/workspace-insights";
import { DojoHall, Enso, Hanko, HeroBackdrop, HeroOrnaments, Lantern } from "@/components/japanese-theme";
import { trackDetails, quizBankParsed } from "@/lib/content";

const tracks = Object.entries(trackDetails) as Array<
  [keyof typeof trackDetails, (typeof trackDetails)[keyof typeof trackDetails]]
>;

export default function AppHome() {
  const totalQuestions = Object.values(quizBankParsed).reduce(
    (sum, levels) =>
      sum + Object.values(levels).reduce((inner, questions) => inner + questions.length, 0),
    0,
  );

  return (
    <div className="relative isolate min-h-screen text-[color:var(--foreground)]">
      <SiteHeader />
      <HeroBackdrop fadeEdges={false} />

      <main className="relative z-10">
        <div className="relative isolate">
          <section className="container-shell hero-stage relative z-10 isolate overflow-hidden py-16 sm:py-20 lg:py-24">
            <HeroOrnaments />
            <div className="relative z-10 grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
              <div>
                <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white/80 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.26em] text-stone-700 shadow-sm dark:border-stone-700 dark:bg-stone-900/80 dark:text-stone-200">
                  <span className="h-2 w-2 rounded-full bg-stone-700 dark:bg-stone-200" />
                  For anyone learning data skills
                </div>

                <h1 className="max-w-2xl text-5xl font-black leading-[0.92] tracking-[-0.07em] text-stone-900 sm:text-6xl lg:text-[4.6rem] dark:text-stone-50">
                  Learn data skills one step at a time.
                </h1>

                <p className="mt-6 max-w-xl text-lg leading-8 text-stone-600 dark:text-stone-300">
                  Practice SQL, Excel, Python, and more with short quizzes, useful examples, and hands-on challenges.
                </p>

                <div className="mt-8 flex flex-wrap gap-4">
                  <Link
                    href="/quizzes"
                    className="rounded-full bg-stone-900 px-6 py-3 text-sm font-semibold text-stone-50 shadow-[0_12px_28px_rgba(28,25,23,0.22)] transition hover:bg-stone-700"
                  >
                    Start a quiz
                  </Link>
                  <Link
                    href="/roadmaps"
                    className="rounded-full border border-emerald-300 bg-emerald-50 px-6 py-3 text-sm font-semibold text-emerald-800 transition hover:border-emerald-500 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200"
                  >
                    Explore practice paths
                  </Link>
                  <Link
                    href="/tools"
                    className="rounded-full border border-stone-300 bg-white/80 px-6 py-3 text-sm font-semibold text-stone-700 transition hover:border-stone-500 hover:text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200"
                  >
                    Explore data tools
                  </Link>
                </div>

                <div className="mt-10 grid gap-4 sm:grid-cols-3">
                  <div className="surface-panel p-4">
                    <div className="text-3xl font-black tracking-[-0.05em] text-stone-900 dark:text-stone-50">6</div>
                    <div className="mt-1 text-sm text-stone-600 dark:text-stone-300">topics</div>
                  </div>
                  <div className="surface-panel p-4">
                    <div className="text-3xl font-black tracking-[-0.05em] text-stone-900 dark:text-stone-50">18</div>
                    <div className="mt-1 text-sm text-stone-600 dark:text-stone-300">levels</div>
                  </div>
                  <div className="surface-panel p-4">
                    <div className="text-3xl font-black tracking-[-0.05em] text-stone-900 dark:text-stone-50">{totalQuestions}</div>
                    <div className="mt-1 text-sm text-stone-600 dark:text-stone-300">questions</div>
                  </div>
                </div>
              </div>

              <div className="relative">
                <div className="absolute inset-x-10 -top-6 h-24 rounded-full bg-emerald-200/50 blur-3xl dark:bg-emerald-700/20" />
                <WorkspaceInsights />
              </div>
            </div>
          </section>

          <section className="container-shell relative z-10 pb-20">
            <div className="section-header">
              <div>
                <p className="section-kicker">Choose a topic</p>
                <h2 className="mt-2 text-3xl font-black tracking-[-0.06em] text-stone-900 dark:text-stone-50">Build skills you can use</h2>
              </div>
              <Link href="/quizzes" className="premium-link">
                View all topics <span aria-hidden="true">→</span>
              </Link>
            </div>

            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {tracks.map(([trackKey, track]) => (
                <Link
                  key={trackKey}
                  href={`/quizzes/${trackKey}`}
                  className="glass-card group p-6 transition duration-200 hover:-translate-y-1 hover:shadow-[0_26px_60px_rgba(17,17,17,0.08)]"
                >
                  <div className="mb-4 inline-flex rounded-xl bg-stone-200 px-3 py-2 text-sm font-bold text-stone-800 dark:bg-stone-800 dark:text-stone-100">
                    {track.label}
                  </div>
                  <h3 className="text-2xl font-black tracking-[-0.05em] text-stone-900 dark:text-stone-50">{track.label} basics</h3>
                  <p className="mt-3 text-sm leading-6 text-stone-600 dark:text-stone-300">{track.description}</p>
                  <div className="mt-6 flex items-center justify-between border-t border-stone-200 pt-4 text-sm text-stone-500 dark:border-stone-700 dark:text-stone-400">
                    <span>3 levels</span>
                    <span className="font-semibold text-stone-800 dark:text-stone-200">Choose a level →</span>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          <div className="relative z-10">
            <RoadmapSwimlanes />
          </div>
        </div>

        <section className="container-shell relative isolate overflow-hidden pb-24">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 hidden xl:block">
            <DojoHall className="dojo-hall-art absolute opacity-20" />
            <Lantern delay={0.2} kanji="礼" opacity={0.75} className="dojo-lantern absolute right-24 top-8" />
            <Lantern delay={0.5} kanji="道" opacity={0.75} className="dojo-lantern absolute right-8 top-24" />
            <Hanko text="修行" opacity={0.8} className="absolute bottom-8 right-1/3" />
            <Enso delay={0.8} opacity={0.15} className="dojo-enso absolute" />
          </div>
          <div className="relative z-10 grid gap-6 lg:grid-cols-3">
            <div className="surface-panel p-6">
              <p className="section-kicker">01</p>
              <h3 className="mt-4 text-2xl font-black tracking-[-0.05em] text-stone-900 dark:text-stone-50">Learn by doing</h3>
              <p className="mt-3 text-sm leading-6 text-stone-600 dark:text-stone-300">
                Learn by answering short questions and seeing how you’re doing.
              </p>
              <Link href="/quizzes" className="mt-5 inline-flex text-sm font-semibold text-emerald-800 hover:text-emerald-600 dark:text-emerald-300">Start a quiz →</Link>
            </div>
            <div className="surface-panel p-6">
              <p className="section-kicker">02</p>
              <h3 className="mt-4 text-2xl font-black tracking-[-0.05em] text-stone-900 dark:text-stone-50">Practice with real examples</h3>
              <p className="mt-3 text-sm leading-6 text-stone-600 dark:text-stone-300">
                Explore sample data, write queries, use spreadsheets, and work through practical challenges.
              </p>
              <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                <Link href="/datasets" className="hover:text-emerald-600">Browse sample data</Link>
                <Link href="/playground" className="hover:text-emerald-600">Open the playground</Link>
                <Link href="/challenges" className="hover:text-emerald-600">Try a challenge</Link>
              </div>
            </div>
            <div className="surface-panel p-6">
              <p className="section-kicker">03</p>
              <h3 className="mt-4 text-2xl font-black tracking-[-0.05em] text-stone-900 dark:text-stone-50">See your progress</h3>
              <p className="mt-3 text-sm leading-6 text-stone-600 dark:text-stone-300">
                Keep track of quizzes you’ve finished and milestones you’ve reached.
              </p>
              <Link href="/dashboard" className="mt-5 inline-flex text-sm font-semibold text-emerald-800 hover:text-emerald-600 dark:text-emerald-300">View your progress →</Link>
            </div>
          </div>
        </section>
      </main>

      <div className="relative z-10">
        <SiteFooter />
      </div>
    </div>
  );
}
