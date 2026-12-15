import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { roadmapContent } from "@/lib/roadmap-content";
import { createPageMetadata } from "@/lib/seo";

type ToolRoadmapPageProps = {
  params: Promise<{ tool: string }>;
};

export async function generateMetadata({ params }: ToolRoadmapPageProps): Promise<Metadata> {
  const { tool } = await params;
  const roadmap = roadmapContent.find((entry) => entry.id === tool);

  return createPageMetadata({
    title: roadmap ? `${roadmap.toolName} Learning Roadmap | DataDojo` : "Data Learning Roadmap | DataDojo",
    description: "Explore this focused learning roadmap with step-by-step topics, useful resources, and focused practice that builds lasting data skills and confidence today.",
    path: `/learning-roadmap/${tool}`,
  });
}

export function generateStaticParams() {
  return roadmapContent.map((roadmap) => ({ tool: roadmap.id }));
}

export default async function ToolRoadmapPage({ params }: ToolRoadmapPageProps) {
  const { tool } = await params;
  const roadmap = roadmapContent.find((entry) => entry.id === tool);
  if (!roadmap) notFound();

  return (
      <main className="container-shell min-h-[70vh] py-12 sm:py-16 text-[color:var(--foreground)]">
        <Link
          href="/learning-roadmap"
          className="inline-flex items-center gap-2 text-sm font-semibold text-stone-600 transition hover:text-stone-950 dark:text-stone-300 dark:hover:text-white"
        >
          <span aria-hidden="true">←</span> All learning guides
        </Link>

        <header className="mb-10 mt-8 max-w-3xl">
          <p className="section-kicker">Learning guide</p>
          <div className="mt-3 flex items-center gap-4">
            <span aria-hidden="true" className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-xl font-black text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">
              {roadmap.icon}
            </span>
            <h1 className="text-4xl font-black tracking-[-0.06em] text-stone-900 dark:text-stone-50">{roadmap.toolName} Roadmap</h1>
          </div>
          <p className="mt-4 text-base leading-7 text-stone-600 dark:text-stone-300">{roadmap.description}</p>
        </header>

        <div className="space-y-7">
          {roadmap.stages.map((stage) => {
            const stageColor = stage.phase === 1
              ? "border-emerald-300 bg-emerald-600 dark:border-emerald-800 dark:bg-emerald-400"
              : stage.phase === 2
                ? "border-amber-300 bg-amber-500 dark:border-amber-800 dark:bg-amber-400"
                : "border-rose-300 bg-rose-600 dark:border-rose-800 dark:bg-rose-400";
            const topicGroups = stage.steps.reduce<Array<{ label: string; steps: typeof stage.steps }>>((groups, step) => {
              const label = step.group ?? "Topics";
              const currentGroup = groups[groups.length - 1];
              if (currentGroup?.label === label) {
                currentGroup.steps.push(step);
              } else {
                groups.push({ label, steps: [step] });
              }
              return groups;
            }, []);
            return (
              <section key={stage.phase} aria-labelledby={`phase-${stage.phase}-heading`} className="glass-card overflow-hidden">
                <div className="flex flex-wrap items-start gap-4 border-b border-stone-200 p-5 dark:border-stone-700 sm:p-7">
                  <span className={`mt-1 h-3 w-3 shrink-0 rounded-full border ${stageColor}`} />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-stone-500 dark:text-stone-400">
                      Phase {String(stage.phase).padStart(2, "0")}
                    </p>
                    <h2 id={`phase-${stage.phase}-heading`} className="mt-2 text-2xl font-black tracking-tight text-stone-900 dark:text-stone-50">
                      {stage.title}
                    </h2>
                    <p className="mt-2 max-w-2xl text-sm leading-6 text-stone-600 dark:text-stone-300">{stage.summary}</p>
                  </div>
                </div>
                <div className="space-y-5 p-5 sm:p-7">
                  {topicGroups.map((group) => (
                    <section key={group.label} aria-label={group.label}>
                      <h3 className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-emerald-800 dark:text-emerald-300">
                        {group.label}
                      </h3>
                      <ol className="divide-y divide-stone-200 rounded-2xl border border-stone-200 dark:divide-stone-700 dark:border-stone-700">
                        {group.steps.map((step, stepIndex) => (
                          <li key={step.id} className="flex gap-4 p-4 sm:px-5">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-stone-100 text-xs font-bold text-stone-600 dark:bg-stone-800 dark:text-stone-300">
                              {String(stepIndex + 1).padStart(2, "0")}
                            </span>
                            <div>
                              <h4 className="font-bold text-stone-900 dark:text-stone-50">{step.title}</h4>
                              <p className="mt-1 text-sm leading-6 text-stone-600 dark:text-stone-300">{step.description}</p>
                            </div>
                          </li>
                        ))}
                      </ol>
                    </section>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </main>
  );
}
