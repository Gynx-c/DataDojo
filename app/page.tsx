import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { RoadmapSwimlanes } from "@/components/roadmap-swimlanes";
import { levelDetails, trackDetails, quizBankParsed } from "@/lib/content";

const tracks = Object.entries(trackDetails) as Array<
  [keyof typeof trackDetails, (typeof trackDetails)[keyof typeof trackDetails]]
>;

export default function HomePage() {
  const totalQuestions = Object.values(quizBankParsed).reduce(
    (sum, levels) =>
      sum + Object.values(levels).reduce((inner, questions) => inner + questions.length, 0),
    0,
  );

  return (
    <div className="min-h-screen text-[color:var(--foreground)]">
      <SiteHeader />

      <main>
        <section className="container-shell py-16 sm:py-20 lg:py-24">
          <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
            <div>
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white/80 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.26em] text-stone-700 shadow-sm dark:border-stone-700 dark:bg-stone-900/80 dark:text-stone-200">
                <span className="h-2 w-2 rounded-full bg-stone-700 dark:bg-stone-200" />
                Built for analysts who want depth
              </div>

              <h1 className="max-w-2xl text-5xl font-black leading-[0.92] tracking-[-0.07em] text-stone-900 sm:text-6xl lg:text-[4.6rem] dark:text-stone-50">
                Learn data skills with taste, precision, and momentum.
              </h1>

              <p className="mt-6 max-w-xl text-lg leading-8 text-stone-600 dark:text-stone-300">
                DataDojo helps analysts sharpen SQL, spreadsheet logic, and Python fluency through structured practice, challenge-based learning, and polished real-world workflows.
              </p>

              <div className="mt-8 flex flex-wrap gap-4">
                <Link
                  href="/quizzes"
                  className="rounded-full bg-stone-900 px-6 py-3 text-sm font-semibold text-stone-50 shadow-[0_12px_28px_rgba(28,25,23,0.22)] transition hover:bg-stone-700"
                >
                  Explore quizzes
                </Link>
                <Link
                  href="/roadmaps"
                  className="rounded-full border border-emerald-300 bg-emerald-50 px-6 py-3 text-sm font-semibold text-emerald-800 transition hover:border-emerald-500 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200"
                >
                  Explore learning paths
                </Link>
                <Link
                  href="/tools"
                  className="rounded-full border border-stone-300 bg-white/80 px-6 py-3 text-sm font-semibold text-stone-700 transition hover:border-stone-500 hover:text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200"
                >
                  Open data tools
                </Link>
                <a
                  href="/datadojo-overview.txt"
                  download
                  className="rounded-full border border-emerald-300 bg-emerald-50 px-6 py-3 text-sm font-semibold text-emerald-800 transition hover:border-emerald-500 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200"
                >
                  Download overview
                </a>
              </div>

              <div className="mt-10 grid gap-4 sm:grid-cols-3">
                <div className="surface-panel p-4">
                  <div className="text-3xl font-black tracking-[-0.05em] text-stone-900 dark:text-stone-50">6</div>
                  <div className="mt-1 text-sm text-stone-600 dark:text-stone-300">tracks</div>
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
              <div className="absolute inset-x-10 -top-6 h-24 rounded-full bg-stone-200/60 blur-3xl dark:bg-stone-700/40" />
              <div className="glass-card relative overflow-hidden p-5">
                <div className="flex items-center justify-between border-b border-stone-200 pb-4 dark:border-stone-700">
                  <div>
                    <p className="section-kicker">Workspace</p>
                    <h2 className="mt-2 text-2xl font-black tracking-[-0.05em] text-stone-900 dark:text-stone-50">Analytics growth</h2>
                  </div>
                  <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/70 dark:text-emerald-300">
                    +18.4%
                  </span>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-[22px] border border-stone-200 bg-stone-50 p-4 dark:border-stone-700 dark:bg-stone-900/80">
                    <div className="text-xs uppercase tracking-[0.2em] text-stone-500 dark:text-stone-400">SQL score</div>
                    <div className="mt-3 text-3xl font-black tracking-[-0.05em] text-stone-900 dark:text-stone-50">92%</div>
                    <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-stone-200 dark:bg-stone-800">
                      <div className="h-full w-[92%] rounded-full bg-stone-900 dark:bg-stone-100" />
                    </div>
                  </div>
                  <div className="rounded-[22px] border border-stone-200 bg-stone-50 p-4 dark:border-stone-700 dark:bg-stone-900/80">
                    <div className="text-xs uppercase tracking-[0.2em] text-stone-500 dark:text-stone-400">Streak</div>
                    <div className="mt-3 text-3xl font-black tracking-[-0.05em] text-stone-900 dark:text-stone-50">12d</div>
                    <div className="mt-4 inline-flex rounded-full bg-stone-200 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-700 dark:bg-stone-800 dark:text-stone-300">
                      consistency
                    </div>
                  </div>
                </div>

                <div className="mt-5 rounded-[22px] border border-stone-200 bg-stone-50 p-4 dark:border-stone-700 dark:bg-stone-900/80">
                  <div className="mb-3 flex items-center justify-between">
                    <p className="text-xs uppercase tracking-[0.2em] text-stone-500 dark:text-stone-400">Practice trend</p>
                    <p className="text-xs font-medium text-stone-500 dark:text-stone-400">Last 7 days</p>
                  </div>
                  <div className="grid-fade flex h-28 items-end gap-2 rounded-[16px] border border-stone-200 bg-white/60 p-3 dark:border-stone-800 dark:bg-stone-950/50">
                    {[34, 48, 42, 62, 78, 88, 92].map((point, index) => (
                      <div key={index} className="flex-1 rounded-t-2xl bg-stone-900 dark:bg-stone-100" style={{ height: `${point}%` }} />
                    ))}
                  </div>
                </div>

                <div className="mt-5 space-y-3 rounded-[22px] border border-stone-200 bg-stone-50 p-4 dark:border-stone-700 dark:bg-stone-900/80">
                  <div className="flex items-center justify-between">
                    <span className="text-xs uppercase tracking-[0.2em] text-stone-500 dark:text-stone-400">Next up</span>
                    <span className="text-xs font-medium text-stone-500 dark:text-stone-400">15 min</span>
                  </div>
                  <div className="rounded-2xl bg-white px-3 py-2 text-sm font-medium text-stone-700 shadow-sm dark:bg-stone-950 dark:text-stone-200">
                    SQL JOIN patterns — beginner path
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="container-shell pb-20">
          <div className="section-header">
            <div>
              <p className="section-kicker">Learning paths</p>
              <h2 className="mt-2 text-3xl font-black tracking-[-0.06em] text-stone-900 dark:text-stone-50">A curriculum built for real analyst work</h2>
            </div>
            <Link href="/quizzes" className="premium-link">
              View all tracks <span aria-hidden="true">→</span>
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
                <h3 className="text-2xl font-black tracking-[-0.05em] text-stone-900 dark:text-stone-50">{track.label} fundamentals</h3>
                <p className="mt-3 text-sm leading-6 text-stone-600 dark:text-stone-300">{track.description}</p>
                <div className="mt-6 flex items-center justify-between border-t border-stone-200 pt-4 text-sm text-stone-500 dark:border-stone-700 dark:text-stone-400">
                  <span>3 levels</span>
                  <span className="font-semibold text-stone-800 dark:text-stone-200">Start now →</span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <RoadmapSwimlanes />

        <section className="container-shell pb-24">
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="surface-panel p-6">
              <p className="section-kicker">01</p>
              <h3 className="mt-4 text-2xl font-black tracking-[-0.05em] text-stone-900 dark:text-stone-50">Learn by doing</h3>
              <p className="mt-3 text-sm leading-6 text-stone-600 dark:text-stone-300">
                Short, focused exercises keep momentum high without the friction of a generic course platform.
              </p>
              <Link href="/quizzes" className="mt-5 inline-flex text-sm font-semibold text-emerald-800 hover:text-emerald-600 dark:text-emerald-300">Start a quiz →</Link>
            </div>
            <div className="surface-panel p-6">
              <p className="section-kicker">02</p>
              <h3 className="mt-4 text-2xl font-black tracking-[-0.05em] text-stone-900 dark:text-stone-50">Practice real workflows</h3>
              <p className="mt-3 text-sm leading-6 text-stone-600 dark:text-stone-300">
                Work with datasets, SQL queries, spreadsheets, and challenge-based tasks that resemble analyst day-to-day work.
              </p>
              <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                <Link href="/datasets" className="hover:text-emerald-600">Browse data</Link>
                <Link href="/playground" className="hover:text-emerald-600">Open playground</Link>
                <Link href="/challenges" className="hover:text-emerald-600">Try a challenge</Link>
              </div>
            </div>
            <div className="surface-panel p-6">
              <p className="section-kicker">03</p>
              <h3 className="mt-4 text-2xl font-black tracking-[-0.05em] text-stone-900 dark:text-stone-50">Track your growth</h3>
              <p className="mt-3 text-sm leading-6 text-stone-600 dark:text-stone-300">
                Structured progression turns scattered learning into a clearer journey toward confidence and mastery.
              </p>
              <Link href="/dashboard" className="mt-5 inline-flex text-sm font-semibold text-emerald-800 hover:text-emerald-600 dark:text-emerald-300">View your progress →</Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
