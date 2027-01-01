import type { Metadata } from "next";
import Link from "next/link";
import { SUPPORT_EMAIL, supportMailto } from "@/lib/support";

export const metadata: Metadata = {
  title: "Help | DataDojo",
  description: "Frequently asked questions about using DataDojo.",
};

export default function HelpPage() {
  return (
    <main className="container-shell py-16 sm:py-20">
      <article className="max-w-3xl">
        <p className="section-kicker">Help</p>
        <h1 className="mt-4 text-4xl font-black tracking-tight text-stone-900 sm:text-5xl dark:text-stone-50">
          How DataDojo works
        </h1>
        <div className="mt-8 space-y-8 text-base leading-7 text-stone-600 dark:text-stone-300">
          <section>
            <h2 className="text-2xl font-bold text-stone-900 dark:text-stone-50">How do I start?</h2>
            <p className="mt-3">
              Choose a topic from <Link className="font-semibold underline underline-offset-4" href="/quizzes">Quizzes</Link>, select a level, and answer the questions. You can explore as a guest or create an account to save progress across devices.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-stone-900 dark:text-stone-50">What is the difference between guest and account progress?</h2>
            <p className="mt-3">
              Guest progress is saved in this browser&apos;s localStorage. It can be removed when browser data is cleared or when you switch devices. Account progress is stored in Supabase and can be viewed on your dashboard when signed in.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-stone-900 dark:text-stone-50">How do learning paths and levels work?</h2>
            <p className="mt-3">
              Each topic has beginner, intermediate, and professional levels. Complete quizzes to build your progress and unlock the next level where available.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-stone-900 dark:text-stone-50">I forgot my password or did not receive a confirmation email.</h2>
            <p className="mt-3">
              Use the password reset option on the login page and check your spam folder for the confirmation email. If the issue continues, email DataDojo Support from your account address and include the error message you saw. Never send your password or a sign-in code.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-stone-900 dark:text-stone-50">How do I get support?</h2>
            <p className="mt-3">
              Email{" "}
              <a className="font-semibold underline underline-offset-4" href={supportMailto()}>
                {SUPPORT_EMAIL}
              </a>{" "}
              or visit the <Link className="font-semibold underline underline-offset-4" href="/contact">contact page</Link>. We aim to respond within three business days.
            </p>
          </section>
        </div>
      </article>
    </main>
  );
}
