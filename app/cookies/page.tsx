import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cookies & storage | DataDojo",
  description: "What DataDojo stores in browser cookies and localStorage.",
};

export default function CookiesPage() {
  return (
    <main className="container-shell py-16 sm:py-20">
      <article className="max-w-3xl">
        <p className="section-kicker">Cookies & browser storage</p>
        <h1 className="mt-4 text-4xl font-black tracking-tight text-stone-900 sm:text-5xl dark:text-stone-50">
          What DataDojo stores in your browser
        </h1>
        <div className="mt-8 space-y-8 text-base leading-7 text-stone-600 dark:text-stone-300">
          <section>
            <h2 className="text-2xl font-bold text-stone-900 dark:text-stone-50">Cookies</h2>
            <p className="mt-3">
              DataDojo does not currently use first-party analytics or advertising cookies. The app&apos;s account authentication is handled with Supabase, which uses browser storage for the authenticated session.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-stone-900 dark:text-stone-50">Local storage</h2>
            <p className="mt-3">
              DataDojo uses localStorage to keep guest mode active and to save guest learning activity on the current browser. This can include quiz history, saved quiz attempts, challenge completions, earned badges, task timer and completion data, and pending signup or email-change confirmation details.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-stone-900 dark:text-stone-50">Why this storage is used</h2>
            <p className="mt-3">
              Browser storage lets guest users continue practice without an account and lets the app remember short-lived confirmation details. Account-backed progress is stored separately in Supabase when you are signed in.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-stone-900 dark:text-stone-50">Clearing stored data</h2>
            <p className="mt-3">
              You can clear DataDojo data through your browser&apos;s site-data or localStorage controls. Clearing it will remove guest progress and saved local details. It does not delete account data stored in Supabase.
            </p>
          </section>
        </div>
      </article>
    </main>
  );
}
