"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { setGuestMode } from "@/lib/guest";
import { clearPendingEmailChange, clearPendingSignupEmail, getPendingEmailChange } from "@/lib/pending-signup-confirmation";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { safeNextPath } from "@/lib/auth-redirect";

export default function AuthCallbackPage() {
  const router = useRouter();
  const [message, setMessage] = useState("Checking your sign-in...");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;

    const finishConfirmation = async () => {
      if (!isSupabaseConfigured() || !supabase) {
        setFailed(true);
        setMessage("Account sign-in isn’t available yet. Please try again later.");
        return;
      }

      const searchParams = new URLSearchParams(window.location.search);
      const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
      const authError =
        searchParams.get("error_description") ||
        hashParams.get("error_description") ||
        searchParams.get("error") ||
        hashParams.get("error");
      if (authError) {
        setFailed(true);
        setMessage(
          `${authError.replace(/\+/g, " ")} If this was an email confirmation link, request a fresh one from the sign-in page and open it on the same device/browser where DataDojo is running.`,
        );
        return;
      }

      const { data, error } = await supabase.auth.getSession();
      if (!active) return;

      if (error) {
        setFailed(true);
        setMessage(error.message);
        return;
      }

      if (data.session) {
        try {
          clearPendingSignupEmail();
          const pendingEmailChange = getPendingEmailChange();
          if (pendingEmailChange?.toLowerCase() === data.session.user.email?.toLowerCase()) {
            clearPendingEmailChange();
          }
        } catch {
          setMessage("Your email was confirmed, but this browser couldn’t clear its saved pending status.");
        }
        setGuestMode(false);
        router.replace(safeNextPath(searchParams.get("next")));
        return;
      }

      try {
        clearPendingSignupEmail();
      } catch {
        setMessage("Your email was confirmed, but this browser couldn’t clear its saved pending status.");
        return;
      }
      setMessage("Email confirmed. You can now sign in to DataDojo.");
    };

    void finishConfirmation();
    return () => {
      active = false;
    };
  }, [router]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[color:var(--background)] px-4 text-stone-900 dark:text-stone-50">
      <section className="w-full max-w-md rounded-[28px] border border-stone-200 bg-white p-8 text-center shadow-sm dark:border-stone-700 dark:bg-stone-900">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-stone-500 dark:text-stone-400">DataDojo account</p>
        <h1 className="mt-3 text-3xl font-black tracking-[-0.05em]">Sign-in confirmation</h1>
        <p className="mt-4 text-sm leading-6 text-stone-600 dark:text-stone-300" role="status">{message}</p>
        {failed || message.startsWith("Email confirmed") ? (
          <Link href="/login" className="mt-6 inline-flex rounded-full bg-stone-900 px-5 py-3 text-sm font-semibold text-white hover:bg-stone-700 dark:bg-stone-100 dark:text-stone-900">
            Go to sign in
          </Link>
        ) : null}
      </section>
    </main>
  );
}