import type { Metadata } from "next";
import { ACCOUNT_DELETION_MAILTO, SUPPORT_EMAIL, supportMailto } from "@/lib/support";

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
            Email DataDojo Support at{" "}
            <a className="font-semibold text-stone-900 underline underline-offset-4 dark:text-stone-50" href={supportMailto()}>
              {SUPPORT_EMAIL}
            </a>
            . We aim to respond within three business days.
          </p>
          <p>
            For account help, email from the address on your DataDojo account and describe the problem, the page where it happened, and any error message you saw. Never send your password, sign-in code, or payment details by email.
          </p>
          <p>
            To request account deletion, email from your account address with the subject “Account deletion request”, or start here:{" "}
            <a className="font-semibold text-stone-900 underline underline-offset-4 dark:text-stone-50" href={ACCOUNT_DELETION_MAILTO}>
              request account deletion
            </a>
            . We may verify ownership before deleting the account and associated account data, normally within seven days after verification.
          </p>
          <p>
            Do not send personal or account information through public GitHub issues.
          </p>
        </div>
      </article>
    </main>
  );
}
