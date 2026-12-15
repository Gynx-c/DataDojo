import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="footer-dojo border-t border-white/60 bg-white/35 backdrop-blur-2xl dark:border-white/10 dark:bg-stone-950/35">
      <div className="flex w-full flex-col gap-6 px-4 py-8 text-sm text-stone-600 sm:px-6 lg:flex-row lg:items-start lg:justify-between lg:px-8 dark:text-stone-300">
        <div>
          <div className="text-base font-bold text-stone-900 dark:text-stone-100">DataDojo</div>
          <p className="mt-1">Build data skills with clear guides and hands-on practice.</p>
        </div>
        <div className="flex flex-col gap-6 sm:flex-row sm:gap-10 lg:justify-end">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-stone-500 dark:text-stone-400">Explore</p>
            <div className="flex flex-wrap gap-x-4 gap-y-2">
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
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-stone-500 dark:text-stone-400">More</p>
            <div className="flex flex-wrap gap-x-4 gap-y-2">
              <Link href="/about" className="transition hover:text-stone-900 dark:hover:text-white">About</Link>
              <Link href="/privacy" className="transition hover:text-stone-900 dark:hover:text-white">Privacy</Link>
              <Link href="/terms" className="transition hover:text-stone-900 dark:hover:text-white">Terms</Link>
              <Link href="/cookies" className="transition hover:text-stone-900 dark:hover:text-white">Cookies</Link>
              <Link href="/help" className="transition hover:text-stone-900 dark:hover:text-white">Help</Link>
              <Link href="/contact" className="transition hover:text-stone-900 dark:hover:text-white">Contact</Link>
              <Link href="/accessibility" className="transition hover:text-stone-900 dark:hover:text-white">Accessibility</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
