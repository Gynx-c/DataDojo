"use client";

import Link from "next/link";
import { ChangeEvent, FormEvent, useState } from "react";
import { OAuthButtons } from "@/components/oauth-buttons";
import { PasswordInput } from "@/components/password-input";
import { setGuestMode } from "@/lib/guest";
import { savePendingSignupEmail } from "@/lib/pending-signup-confirmation";
import { createAccount, getAuthCallbackUrl, isSupabaseConfigured, resendSignupConfirmation, saveAccountProfile } from "@/lib/supabase";

export default function SignUpPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [bio, setBio] = useState("");
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [pendingEmail, setPendingEmail] = useState("");
  const [resending, setResending] = useState(false);

  const handleAvatarChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      setAvatarPreview(null);
      setAvatarFile(null);
      return;
    }
    setAvatarFile(file);

    const reader = new FileReader();
    reader.onload = () => setAvatarPreview(String(reader.result ?? ""));
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      const result = await createAccount({
        email,
        password,
        full_name: fullName,
        bio,
        // Never send the preview data URL to Supabase Auth: user metadata is
        // copied into every access token, so a base64 picture can break all
        // signed-in requests. The file is uploaded to Storage below when a
        // session exists, or from the dashboard after email confirmation.
        avatar_url: "",
        emailRedirectTo: getAuthCallbackUrl(),
      });

      let avatarNotice = "";
      if (!result.needsEmailConfirmation && avatarFile) {
        try {
          await saveAccountProfile(
            { full_name: fullName, bio, avatar_url: "" },
            avatarFile,
          );
        } catch {
          avatarNotice = " Your account is ready, but the profile picture could not be saved; add it from your dashboard.";
        }
      } else if (result.needsEmailConfirmation && avatarFile) {
        avatarNotice = " After confirming and signing in, add your profile picture from your dashboard.";
      }

      setStatus("success");
      setPendingEmail(result.needsEmailConfirmation ? email : "");
      if (!result.needsEmailConfirmation) setGuestMode(false);
      let confirmationStorageFailed = false;
      if (result.needsEmailConfirmation) {
        try {
          savePendingSignupEmail(email);
        } catch {
          confirmationStorageFailed = true;
        }
      }
      setMessage(
        result.needsEmailConfirmation
          ? confirmationStorageFailed
            ? `Your account was created and email verification is pending, but this browser couldn’t save the pending status. Check ${email} for the confirmation link.${avatarNotice}`
            : `Your account was created. Check ${email} for a confirmation email. If you don’t see it, check your spam folder or resend it below.${avatarNotice}`
          : `Your account was created. You can now sign in.${avatarNotice}`,
      );
      setPassword("");
      if (!result.needsEmailConfirmation) {
        setFullName("");
        setEmail("");
        setBio("");
        setAvatarPreview(null);
        setAvatarFile(null);
      }
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "We couldn’t create your account. Please try again.");
    }
  };

  const handleResendConfirmation = async () => {
    if (!pendingEmail) return;

    setResending(true);
    try {
      await resendSignupConfirmation(pendingEmail);
      setStatus("success");
      setMessage(`We sent a new confirmation email to ${pendingEmail}. Check your inbox and spam folder.`);
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "We couldn’t resend the confirmation email.");
    } finally {
      setResending(false);
    }
  };

  return (
    <main className="min-h-screen bg-[color:var(--background)] px-4 py-12 text-stone-900 dark:text-stone-50">
      <div className="mx-auto max-w-5xl overflow-hidden rounded-[32px] border border-stone-200 bg-white/80 shadow-[0_22px_60px_rgba(17,17,17,0.07)] backdrop-blur dark:border-stone-700 dark:bg-stone-900/80">
        <div className="grid min-h-[760px] lg:grid-cols-[1.1fr_0.9fr]">
          <div className="flex flex-col justify-between bg-stone-100 p-8 dark:bg-stone-950/60 sm:p-10">
            <div>
              <Link href="/" className="inline-flex items-center gap-3 text-sm font-semibold uppercase tracking-[0.2em] text-stone-700 dark:text-stone-200">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-stone-900 text-base font-black text-stone-50">D</span>
                DataDojo
              </Link>
              <h1 className="mt-10 max-w-md text-4xl font-black tracking-[-0.06em] text-stone-900 dark:text-stone-50">
                Create your profile and start learning.
              </h1>
              <p className="mt-4 max-w-md text-base leading-7 text-stone-600 dark:text-stone-300">
                Save your progress, add a photo, and find your results in one place.
              </p>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              <div className="rounded-[24px] border border-stone-200 bg-white p-4 dark:border-stone-700 dark:bg-stone-900">
                <div className="text-2xl font-black text-stone-900 dark:text-stone-50">1</div>
                <div className="mt-2 text-sm text-stone-600 dark:text-stone-300">Create</div>
              </div>
              <div className="rounded-[24px] border border-stone-200 bg-white p-4 dark:border-stone-700 dark:bg-stone-900">
                <div className="text-2xl font-black text-stone-900 dark:text-stone-50">2</div>
                <div className="mt-2 text-sm text-stone-600 dark:text-stone-300">Upload</div>
              </div>
              <div className="rounded-[24px] border border-stone-200 bg-white p-4 dark:border-stone-700 dark:bg-stone-900">
                <div className="text-2xl font-black text-stone-900 dark:text-stone-50">3</div>
                <div className="mt-2 text-sm text-stone-600 dark:text-stone-300">Track</div>
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-8 lg:p-10">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-500 dark:text-stone-400">Create account</p>
                <h2 className="mt-2 text-3xl font-black tracking-[-0.06em] text-stone-900 dark:text-stone-50">Sign up</h2>
              </div>
              <Link href="/login" className="text-sm font-semibold text-stone-700 transition hover:text-stone-900 dark:text-stone-200 dark:hover:text-white">
                Log in
              </Link>
            </div>

            <OAuthButtons
              onError={(oauthMessage) => {
                setStatus("error");
                setMessage(oauthMessage);
              }}
            />

            <form className="mt-5 space-y-5" onSubmit={handleSubmit}>
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-stone-700 dark:text-stone-200">Full name</span>
                <input
                  required
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  className="w-full rounded-2xl border border-stone-300 bg-white px-4 py-3 text-sm text-stone-900 outline-none transition focus:border-stone-500 focus:ring-2 focus:ring-stone-200 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-50"
                  placeholder="Alex Morgan"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-stone-700 dark:text-stone-200">Email</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="w-full rounded-2xl border border-stone-300 bg-white px-4 py-3 text-sm text-stone-900 outline-none transition focus:border-stone-500 focus:ring-2 focus:ring-stone-200 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-50"
                  placeholder="alex@example.com"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-stone-700 dark:text-stone-200">Password</span>
                <PasswordInput
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={password}
                  onChange={setPassword}
                  className="w-full rounded-2xl border border-stone-300 bg-white px-4 py-3 text-sm text-stone-900 outline-none transition focus:border-stone-500 focus:ring-2 focus:ring-stone-200 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-50"
                  placeholder="Create a password"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-stone-700 dark:text-stone-200">About you</span>
                <textarea
                  value={bio}
                  onChange={(event) => setBio(event.target.value)}
                  rows={4}
                  className="w-full rounded-2xl border border-stone-300 bg-white px-4 py-3 text-sm text-stone-900 outline-none transition focus:border-stone-500 focus:ring-2 focus:ring-stone-200 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-50"
                  placeholder="Tell people a little about your data journey."
                />
              </label>

              <div className="rounded-[24px] border border-dashed border-stone-300 bg-stone-50 p-4 dark:border-stone-700 dark:bg-stone-950/50">
                <label className="flex cursor-pointer items-center justify-between gap-4 text-sm font-medium text-stone-700 dark:text-stone-200">
                  <span>Profile picture</span>
                  <span className="rounded-full bg-stone-900 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-stone-50 dark:bg-stone-100 dark:text-stone-900">
                    Upload
                  </span>
                </label>
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleAvatarChange} className="mt-3 hidden" id="avatar-upload" />
                <label htmlFor="avatar-upload" className="mt-4 flex cursor-pointer items-center justify-center rounded-2xl border border-stone-300 bg-white px-4 py-3 text-sm text-stone-600 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-300">
                  Choose an image
                </label>
                {avatarPreview ? (
                  <img src={avatarPreview} alt="Profile preview" className="mt-4 h-24 w-24 rounded-full object-cover ring-2 ring-stone-200 dark:ring-stone-700" />
                ) : null}
              </div>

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

              {pendingEmail ? (
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => void handleResendConfirmation()}
                    disabled={resending}
                    className="w-full rounded-full border border-stone-300 px-5 py-3 text-sm font-semibold text-stone-700 transition hover:border-stone-500 disabled:opacity-50 dark:border-stone-700 dark:text-stone-200"
                  >
                    {resending ? "Sending confirmation..." : "Resend confirmation email"}
                  </button>
                  <Link href="/settings" className="block text-center text-sm font-semibold text-emerald-800 underline underline-offset-2 dark:text-emerald-300">
                    View pending confirmations
                  </Link>
                </div>
              ) : null}

              {!isSupabaseConfigured() ? (
                <p className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                  Account creation isn’t set up yet. You can still explore the site as a guest.
                </p>
              ) : null}

              <button
                type="submit"
                disabled={!isSupabaseConfigured()}
                className="w-full rounded-full bg-stone-900 px-5 py-3 text-sm font-semibold text-stone-50 transition hover:bg-stone-700"
              >
                Create account
              </button>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}
