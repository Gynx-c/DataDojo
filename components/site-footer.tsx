import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-white/60 bg-white/35 backdrop-blur-2xl dark:border-white/10 dark:bg-stone-950/35">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-sm text-stone-600 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8 dark:text-stone-300">
        <div>
          <div className="text-base font-bold text-stone-900 dark:text-stone-100">DataDojo</div>
          <p className="mt-1">A practical learning platform for analysts and data professionals.</p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/quizzes" className="transition hover:text-stone-900 dark:hover:text-white">
            Quizzes
          </Link>
          <Link href="/roadmaps" className="transition hover:text-stone-900 dark:hover:text-white">
            Roadmaps
          </Link>
          <Link href="/datasets" className="transition hover:text-stone-900 dark:hover:text-white">
            Datasets
          </Link>
          <Link href="/tools" className="transition hover:text-stone-900 dark:hover:text-white">
            Tools
          </Link>
          <Link href="/tasks" className="transition hover:text-stone-900 dark:hover:text-white">
            Tasks
          </Link>
          <Link href="/challenges" className="transition hover:text-stone-900 dark:hover:text-white">
            Challenges
          </Link>
          <a href="/datadojo-overview.txt" download className="transition hover:text-stone-900 dark:hover:text-white">
            Download overview
          </a>
        </div>
      </div>
    </footer>
  );
}
