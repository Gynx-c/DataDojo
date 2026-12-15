import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms | DataDojo",
  description: "Basic terms for using DataDojo.",
};

export default function TermsPage() {
  return (
    <main className="container-shell py-16 sm:py-20">
      <article className="max-w-3xl">
        <p className="section-kicker">Terms of use</p>
        <h1 className="mt-4 text-4xl font-black tracking-tight text-stone-900 sm:text-5xl dark:text-stone-50">
          Basic terms for using DataDojo
        </h1>
        <div className="mt-8 space-y-8 text-base leading-7 text-stone-600 dark:text-stone-300">
          <section>
            <h2 className="text-2xl font-bold text-stone-900 dark:text-stone-50">Using the platform</h2>
            <p className="mt-3">
              DataDojo is a free learning platform for practicing data skills. You may use it for personal learning, study, and legitimate professional development.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-stone-900 dark:text-stone-50">Accounts and access</h2>
            <p className="mt-3">
              Keep your account details accurate and protect your sign-in credentials. You are responsible for activity performed through your account. Guest mode is available for exploration, but guest progress is stored in your browser and may be lost when browser data is cleared.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-stone-900 dark:text-stone-50">Learning content</h2>
            <p className="mt-3">
              DataDojo provides educational examples and practice activities. The content is intended for learning and is not a guarantee of employment, certification, financial results, or the correctness of any real-world decision.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-stone-900 dark:text-stone-50">Availability and changes</h2>
            <p className="mt-3">
              DataDojo is provided as available. Features, learning content, account storage, and access may change, be interrupted, or be removed as the platform develops. Do not rely on the platform as the only copy of important learning records.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-stone-900 dark:text-stone-50">Acceptable use</h2>
            <p className="mt-3">
              Do not misuse the platform, interfere with its operation, attempt unauthorized access, or use it to distribute harmful or unlawful content. DataDojo may restrict access when these terms are violated.
            </p>
          </section>
        </div>
      </article>
    </main>
  );
}
