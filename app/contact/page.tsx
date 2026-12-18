import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact | DataDojo",
  description: "Contact DataDojo about the platform or account data.",
};

export default function ContactPage() {
  return (
    <main className="container-shell py-16 sm:py-20">
      <article className="max-w-3xl">
        <p className="section-kicker">Contact</p>
        <h1 className="mt-4 text-4xl font-black tracking-tight text-stone-900 sm:text-5xl dark:text-stone-50">
          Get in touch
        </h1>
        <div className="mt-8 space-y-6 text-base leading-7 text-stone-600 dark:text-stone-300">
          <p>
            DataDojo does not yet have a live support inbox or contact form. A working contact method will be published here when one is available.
          </p>
          <p>
            Do not send personal or account information through public GitHub issues. Account-deletion requests cannot currently be received or processed.
          </p>
        </div>
      </article>
    </main>
  );
}
