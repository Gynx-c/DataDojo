import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Accessibility | DataDojo",
  description: "DataDojo's accessibility practices and reporting channel.",
};

export default function AccessibilityPage() {
  return (
    <main className="container-shell py-16 sm:py-20">
      <article className="max-w-3xl">
        <p className="section-kicker">Accessibility</p>
        <h1 className="mt-4 text-4xl font-black tracking-tight text-stone-900 sm:text-5xl dark:text-stone-50">
          Accessibility at DataDojo
        </h1>
        <div className="mt-8 space-y-8 text-base leading-7 text-stone-600 dark:text-stone-300">
          <section>
            <h2 className="text-2xl font-bold text-stone-900 dark:text-stone-50">Our approach</h2>
            <p className="mt-3">
              DataDojo aims to keep learning content readable, use clear headings and labels, support keyboard navigation, and provide light and dark display modes. Decorative animations respect the browser&apos;s reduced-motion preference.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-stone-900 dark:text-stone-50">Known limitations</h2>
            <p className="mt-3">
              DataDojo has not completed a formal accessibility audit or certification. Some third-party browser behavior or older content may still present barriers.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-stone-900 dark:text-stone-50">Report an issue</h2>
            <p className="mt-3">
              If you encounter an accessibility problem, email <a className="font-semibold underline underline-offset-4" href="mailto:support@example.com">support@example.com</a>. Include the page URL, the device and browser you used, and a description of the issue.
            </p>
            <p className="mt-3">
              This is a demo email address and is not a live support inbox. A real support address has not been set up yet.
            </p>
          </section>
        </div>
      </article>
    </main>
  );
}
