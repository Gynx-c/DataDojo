import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="footer-dojo border-t border-white/60 bg-white/35 backdrop-blur-2xl dark:border-white/10 dark:bg-stone-950/35">
      <div className="flex w-full flex-col gap-4 px-4 py-8 text-sm text-stone-600 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8 dark:text-stone-300">
        <div>
          <div className="text-base font-bold text-stone-900 dark:text-stone-100">DataDojo</div>
          <p className="mt-1">Build data skills with clear guides and hands-on practice.</p>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-4 text-right">
          <Link href="/quizzes" className="transition hover:text-stone-900 dark:hover:text-white">
            Quizzes
          </Link>
          <Link href="/roadmaps" className="transition hover:text-stone-900 dark:hover:text-white">
            My Progress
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
        </div>
      </div>
    </footer>
  );
}
