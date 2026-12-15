import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy | DataDojo",
  description: "How DataDojo handles account details, learning progress, and browser-stored data.",
};

export default function PrivacyPage() {
  return (
    <main className="container-shell py-16 sm:py-20">
      <article className="max-w-3xl">
        <p className="section-kicker">Privacy</p>
        <h1 className="mt-4 text-4xl font-black tracking-tight text-stone-900 sm:text-5xl dark:text-stone-50">
          How DataDojo uses your data
        </h1>
        <div className="mt-8 space-y-8 text-base leading-7 text-stone-600 dark:text-stone-300">
          <section>
            <h2 className="text-2xl font-bold text-stone-900 dark:text-stone-50">Information collected</h2>
            <p className="mt-3">
              If you create an account, DataDojo uses Supabase to store account information such as your email address, name, profile bio, avatar URL, and account identifier. Supabase also handles authentication and the account session.
            </p>
            <p className="mt-3">
              When you use account-backed learning features, DataDojo may store quiz progress, quiz answers and scores, challenge completions, learning-path progress, earned badges, and related timestamps in Supabase.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-stone-900 dark:text-stone-50">How information is used</h2>
            <p className="mt-3">
              Account information is used to authenticate you, show your profile, and provide account settings. Learning progress is used to display your dashboard, unlock the next practice level, preserve completed work, and show achievements.
            </p>
            <p className="mt-3">
              DataDojo does not claim to sell personal information or use it for advertising. It uses account and progress data only to provide the learning features described here.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-stone-900 dark:text-stone-50">Browser storage</h2>
            <p className="mt-3">
              Guest mode and some learning activity are saved in your browser&apos;s localStorage. This can include guest-mode status, quiz history and saved attempts, challenge completions, badges, task timers, and pending email confirmation details. Clearing browser storage removes those local records.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-stone-900 dark:text-stone-50">Requesting deletion</h2>
            <p className="mt-3">
              To request deletion of your account or Supabase-stored account data, email <a className="font-semibold underline underline-offset-4" href="mailto:support@example.com">support@example.com</a>. Include the email address associated with your account so the request can be identified.
            </p>
            <p className="mt-3">
              This is currently a demo support address, not a live support inbox. It is shown until a real DataDojo support address is set up.
            </p>
          </section>
        </div>
      </article>
    </main>
  );
}
