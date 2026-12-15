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
            For questions about DataDojo, account access, or a request to delete account data, email{" "}
            <a className="font-semibold underline underline-offset-4" href="mailto:support@example.com">support@example.com</a>.
          </p>
          <p>
            This is a demo email address and is not a live support inbox. A real support address has not been set up yet. DataDojo does not currently provide a support ticket system or contact form.
          </p>
          <p>
            For account deletion requests, include the email address associated with your DataDojo account so the request can be identified.
          </p>
        </div>
      </article>
    </main>
  );
}
