"use client";

import Link from "next/link";
import { ChangeEvent, FormEvent, useState } from "react";
import { setGuestMode } from "@/lib/guest";
import { createAccount, getAuthCallbackUrl, isSupabaseConfigured, resendSignupConfirmation } from "@/lib/supabase";

export default function SignUpPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [bio, setBio] = useState("");
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [pendingEmail, setPendingEmail] = useState("");
  const [resending, setResending] = useState(false);

  const handleAvatarChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      setAvatarPreview(null);
      return;
    }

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
        avatar_url: avatarPreview ?? "",
        emailRedirectTo: getAuthCallbackUrl(),
      });

      setStatus("success");
      setPendingEmail(result.needsEmailConfirmation ? email : "");
      setMessage(
        result.needsEmailConfirmation
          ? `Account created for ${email}. Supabase says confirmation is required. Check your inbox and spam folder; you can resend the email below.`
          : "Account created successfully. You can now sign in.",
      );
      setPassword("");
      if (!result.needsEmailConfirmation) {
        setFullName("");
        setEmail("");
        setBio("");
        setAvatarPreview(null);
      }
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Something went wrong while creating your account.");
    }
  };

  const handleResendConfirmation = async () => {
    if (!pendingEmail) return;

    setResending(true);
    try {
      await resendSignupConfirmation(pendingEmail);
      setStatus("success");
      setMessage(`A new confirmation email was requested for ${pendingEmail}. Check inbox, spam, and any mail filtering/quarantine folders.`);
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Could not resend the confirmation email.");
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
                Build your analyst profile and start practicing.
              </h1>
              <p className="mt-4 max-w-md text-base leading-7 text-stone-600 dark:text-stone-300">
                Track your progress, upload a photo, and keep your learning identity connected to your own dashboard.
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

            <form className="space-y-5" onSubmit={handleSubmit}>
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
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="w-full rounded-2xl border border-stone-300 bg-white px-4 py-3 text-sm text-stone-900 outline-none transition focus:border-stone-500 focus:ring-2 focus:ring-stone-200 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-50"
                  placeholder="Create a password"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-stone-700 dark:text-stone-200">Bio</span>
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
                <input type="file" accept="image/*" onChange={handleAvatarChange} className="mt-3 hidden" id="avatar-upload" />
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
                <button
                  type="button"
                  onClick={() => void handleResendConfirmation()}
                  disabled={resending}
                  className="w-full rounded-full border border-stone-300 px-5 py-3 text-sm font-semibold text-stone-700 transition hover:border-stone-500 disabled:opacity-50 dark:border-stone-700 dark:text-stone-200"
                >
                  {resending ? "Sending confirmation..." : "Resend confirmation email"}
                </button>
              ) : null}

              {!isSupabaseConfigured() ? (
                <p className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                  Account creation is not connected yet, so this form has not created an account. Add your Supabase URL and anon key to .env.local, then restart the app.
                </p>
              ) : null}

              <button
                type="submit"
                disabled={!isSupabaseConfigured()}
                className="w-full rounded-full bg-stone-900 px-5 py-3 text-sm font-semibold text-stone-50 transition hover:bg-stone-700"
              >
                Create profile
              </button>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}
