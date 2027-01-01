"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { OAuthButtons } from "@/components/oauth-buttons";
import { PasswordInput } from "@/components/password-input";
import { setGuestMode } from "@/lib/guest";
import { savePendingSignupEmail } from "@/lib/pending-signup-confirmation";
import { isSupabaseConfigured, resendSignupConfirmation, signInToAccount } from "@/lib/supabase";
import { safeNextPath } from "@/lib/auth-redirect";

export default function LoginPage() {
  const nextPath =
    typeof window !== "undefined"
      ? safeNextPath(new URLSearchParams(window.location.search).get("next"))
      : "/";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [resending, setResending] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      await signInToAccount(email, password);
      setGuestMode(false);
      setStatus("success");
      setMessage("You’re signed in.");
      window.location.href = nextPath;
    } catch (error) {
      setStatus("error");
      const errorMessage = error instanceof Error ? error.message : "We couldn’t sign you in.";
      const normalizedError = errorMessage.toLowerCase();
      if (normalizedError.includes("email not confirmed")) {
        try {
          savePendingSignupEmail(email);
          setMessage("Your email is still unconfirmed. A pending verification is now listed in Account settings. Resend the confirmation email below, or ask your site administrator to confirm it.");
        } catch {
          setMessage("Your email is still unconfirmed. Resend the confirmation email below, or ask your site administrator to confirm it. This browser couldn’t save the pending status.");
        }
      } else if (normalizedError.includes("invalid login credentials")) {
        setMessage("That email and password don’t match. Check them and try again.");
      } else if (normalizedError.includes("failed to fetch") || normalizedError.includes("network") || normalizedError.includes("quic")) {
        setMessage("We couldn’t reach the sign-in service, so your account wasn’t checked. Try again. If it still doesn’t work, check your internet connection.");
      } else {
        setMessage(errorMessage);
      }
    }
  };

  const continueAsGuest = () => {
    setGuestMode(true);
    window.location.href = nextPath;
  };

  const handleResendConfirmation = async () => {
    if (!email) {
      setStatus("error");
      setMessage("Enter your account email first.");
      return;
    }

    setResending(true);
    try {
      await resendSignupConfirmation(email);
      setStatus("success");
      setMessage("If this account can receive email, a confirmation message is on its way. Check your inbox and spam folder.");
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "We couldn’t resend the confirmation email.");
    } finally {
      setResending(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[color:var(--background)] px-4 py-12 text-stone-900 dark:text-stone-50">
      <div className="w-full max-w-md rounded-[30px] border border-stone-200 bg-white/80 p-6 shadow-[0_22px_60px_rgba(17,17,17,0.07)] backdrop-blur dark:border-stone-700 dark:bg-stone-900/80 sm:p-8">
        <div className="mb-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-stone-900 text-base font-black text-stone-50">D</span>
            <div>
              <div className="text-xl font-black tracking-[-0.05em] text-stone-900 dark:text-stone-50">DataDojo</div>
              <div className="text-[10px] uppercase tracking-[0.22em] text-stone-500 dark:text-stone-400">Welcome back</div>
            </div>
          </div>
          <Link href="/signup" className="text-sm font-semibold text-stone-700 transition hover:text-stone-900 dark:text-stone-200 dark:hover:text-white">
            Sign up
          </Link>
        </div>

        <h1 className="text-3xl font-black tracking-[-0.06em] text-stone-900 dark:text-stone-50">Log in</h1>
        <p className="mt-2 text-sm leading-6 text-stone-600 dark:text-stone-300">
          Access your learning dashboard, progress, and profile settings.
        </p>

        <div className="mt-7">
          <OAuthButtons
            nextPath={nextPath}
            onError={(oauthMessage) => {
              setStatus("error");
              setMessage(oauthMessage);
            }}
          />
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-stone-700 dark:text-stone-200">Email</span>
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-2xl border border-stone-300 bg-white px-4 py-3 text-sm text-stone-900 outline-none transition focus:border-stone-500 focus:ring-2 focus:ring-stone-200 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-50"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-stone-700 dark:text-stone-200">Password</span>
            <PasswordInput
              required
              autoComplete="current-password"
              value={password}
              onChange={setPassword}
              placeholder="••••••••"
              className="w-full rounded-2xl border border-stone-300 bg-white px-4 py-3 text-sm text-stone-900 outline-none transition focus:border-stone-500 focus:ring-2 focus:ring-stone-200 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-50"
            />
          </label>

          {status !== "idle" ? (
            <div
              className={`rounded-2xl border px-4 py-3 text-sm ${
                status === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300"
                  : "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300"
              }`}
            >
              {message}
            </div>
          ) : null}

          {message.toLowerCase().includes("unconfirmed") ? (
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => void handleResendConfirmation()}
                disabled={resending || !isSupabaseConfigured()}
                className="w-full rounded-full border border-stone-300 px-5 py-3 text-sm font-semibold text-stone-700 transition hover:border-stone-500 disabled:opacity-50 dark:border-stone-700 dark:text-stone-200"
              >
                {resending ? "Sending..." : "Resend confirmation email"}
              </button>
              <p className="text-xs leading-5 text-stone-500 dark:text-stone-400">
                If you manage this site, ask its administrator to check that your email is confirmed.
              </p>
              <Link href="/settings#confirmations-heading" className="block text-center text-sm font-semibold text-emerald-800 underline underline-offset-2 dark:text-emerald-300">
                View pending confirmations
              </Link>
            </div>
          ) : null}

          {!isSupabaseConfigured() ? (
            <p className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
              Account sign-in isn’t set up yet. You can still continue as a guest.
            </p>
          ) : null}

          <button
            type="submit"
            disabled={!isSupabaseConfigured()}
            className="w-full rounded-full bg-stone-900 px-5 py-3 text-sm font-semibold text-stone-50 transition hover:bg-stone-700"
          >
            Sign in
          </button>
        </form>

        <div className="mt-4">
          <button
            type="button"
            onClick={continueAsGuest}
            className="w-full rounded-full border border-stone-300 bg-white px-5 py-3 text-sm font-semibold text-stone-800 transition hover:border-stone-500 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
          >
            Continue as guest
          </button>
        </div>

        <div className="mt-6 text-center text-sm text-stone-600 dark:text-stone-300">
          New here? <Link href="/signup" className="font-semibold text-stone-900 dark:text-white">Create an account</Link>
        </div>
      </div>
    </main>
  );
}
