"use client";

import Link from "next/link";
import { type FormEvent, useEffect, useState } from "react";
import { SiteHeader } from "@/components/site-header";
import { isGuestMode } from "@/lib/guest";
import {
  changeAccountPassword,
  getProfile,
  isSupabaseConfigured,
  ProfileRecord,
  requestAccountEmailChange,
  saveAccountProfile,
} from "@/lib/supabase";

const fieldClassName = "mt-2 w-full rounded-2xl border border-stone-300 bg-white px-4 py-3 text-sm text-stone-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-50 dark:focus:border-emerald-400 dark:focus:ring-emerald-950";
const buttonClassName = "rounded-full bg-stone-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-stone-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-white";

export default function AccountSettingsPage() {
  const [profile, setProfile] = useState<ProfileRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [accountError, setAccountError] = useState("");
  const [accountNotice, setAccountNotice] = useState("");
  const [savingAccount, setSavingAccount] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [emailNotice, setEmailNotice] = useState("");
  const [savingEmail, setSavingEmail] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordNotice, setPasswordNotice] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [guestMode, setGuestMode] = useState(false);

  useEffect(() => {
    let active = true;
    if (isGuestMode()) {
      setGuestMode(true);
      setLoading(false);
      return () => { active = false; };
    }

    if (!isSupabaseConfigured()) {
      setLoadError("Account sign-in isn’t configured for this site yet.");
      setLoading(false);
      return () => { active = false; };
    }

    void getProfile()
      .then((loadedProfile) => {
        if (!active) return;
        if (!loadedProfile) {
          setLoadError("Sign in to manage your account settings.");
          return;
        }
        setProfile(loadedProfile);
        setFullName(loadedProfile.full_name);
        setEmail(loadedProfile.email);
      })
      .catch((error: unknown) => {
        if (active) setLoadError(error instanceof Error ? error.message : "We couldn’t load your account settings.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, []);

  const handleAccountSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!profile) return;
    setSavingAccount(true);
    setAccountError("");
    setAccountNotice("");
    try {
      const result = await saveAccountProfile({
        full_name: fullName,
        bio: profile.bio,
        avatar_url: profile.avatar_url,
      });
      setProfile(result.profile);
      setFullName(result.profile.full_name);
      setAccountNotice(result.warning || "Your account information has been saved.");
    } catch (error) {
      setAccountError(error instanceof Error ? error.message : "We couldn’t save your account information. Please try again.");
    } finally {
      setSavingAccount(false);
    }
  };

  const handleEmailSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!profile) return;
    setSavingEmail(true);
    setEmailError("");
    setEmailNotice("");
    try {
      await requestAccountEmailChange(email);
      setEmailNotice("Email change requested. Follow the confirmation instructions sent by Supabase; your current email stays active until the change is confirmed.");
    } catch (error) {
      setEmailError(error instanceof Error ? error.message : "We couldn’t update your email. Please try again.");
    } finally {
      setSavingEmail(false);
    }
  };

  const handlePasswordSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPasswordError("");
    setPasswordNotice("");
    if (newPassword.length < 8) {
      setPasswordError("Choose a password with at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("The new passwords don’t match.");
      return;
    }

    setSavingPassword(true);
    try {
      await changeAccountPassword(currentPassword, newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordNotice("Your password has been updated.");
    } catch (error) {
      setPasswordError(error instanceof Error ? error.message : "We couldn’t update your password. Please try again.");
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="min-h-screen text-[color:var(--foreground)]">
      <SiteHeader />
      <main className="container-shell py-10 sm:py-14">
        <div className="mx-auto max-w-5xl">
          <div className="mb-8">
            <Link href="/dashboard" className="text-sm font-semibold text-stone-600 transition hover:text-stone-900 dark:text-stone-300 dark:hover:text-white">
              ← Back to profile
            </Link>
            <p className="mt-6 text-xs font-semibold uppercase tracking-[0.24em] text-emerald-800 dark:text-emerald-300">Account</p>
            <h1 className="mt-2 text-4xl font-black tracking-[-0.06em] text-stone-900 dark:text-stone-50">Account settings</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-stone-600 dark:text-stone-300">
              Update your account name, sign-in email, and password. Profile details are managed from your profile page.
            </p>
          </div>

          {loading ? (
            <div className="surface-panel rounded-[28px] p-8 text-sm text-stone-600 dark:text-stone-300" role="status">Loading your account settings…</div>
          ) : guestMode ? (
            <section className="surface-panel rounded-[28px] p-8">
              <h2 className="text-2xl font-bold text-stone-900 dark:text-stone-50">Create an account to manage your settings</h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-stone-600 dark:text-stone-300">
                Guest progress is stored only in this browser. Sign up or log in to manage your account information.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/signup" className={buttonClassName}>Create account</Link>
                <Link href="/login" className="rounded-full border border-stone-300 px-5 py-3 text-sm font-semibold text-stone-700 transition hover:border-stone-500 dark:border-stone-700 dark:text-stone-200">Log in</Link>
              </div>
            </section>
          ) : loadError || !profile ? (
            <section className="surface-panel rounded-[28px] p-8">
              <p className="text-sm leading-6 text-stone-700 dark:text-stone-200" role="alert">{loadError || "Sign in to manage your account settings."}</p>
              {isSupabaseConfigured() ? (
                <Link href="/login" className={`${buttonClassName} mt-5 inline-flex`}>Log in</Link>
              ) : null}
            </section>
          ) : (
            <div className="mx-auto max-w-3xl space-y-6">
                <form onSubmit={handleAccountSave} className="surface-panel rounded-[28px] p-6 sm:p-8">
                  <div className="mb-6">
                    <h2 className="text-xl font-bold text-stone-900 dark:text-stone-50">Account information</h2>
                    <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">Update the name associated with your account.</p>
                  </div>

                  <label className="block text-sm font-semibold text-stone-700 dark:text-stone-200" htmlFor="full-name">
                    Full name
                    <input id="full-name" required maxLength={100} value={fullName} onChange={(event) => setFullName(event.target.value)} className={fieldClassName} autoComplete="name" />
                  </label>

                  {accountError ? <p className="mt-5 text-sm text-rose-700 dark:text-rose-300" role="alert">{accountError}</p> : null}
                  {accountNotice ? <p className="mt-5 text-sm text-emerald-800 dark:text-emerald-300" role="status">{accountNotice}</p> : null}
                  <div className="mt-6 flex justify-end">
                    <button type="submit" disabled={savingAccount} className={buttonClassName}>{savingAccount ? "Saving…" : "Save account information"}</button>
                  </div>
                </form>

                <form onSubmit={handleEmailSave} className="surface-panel rounded-[28px] p-6 sm:p-8">
                  <div className="mb-5">
                    <h2 className="text-xl font-bold text-stone-900 dark:text-stone-50">Sign-in email</h2>
                    <p className="mt-1 text-sm leading-6 text-stone-500 dark:text-stone-400">Changing your email may require confirmation before it takes effect.</p>
                  </div>
                  <label className="block text-sm font-semibold text-stone-700 dark:text-stone-200" htmlFor="account-email">
                    Email address
                    <input id="account-email" type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className={fieldClassName} />
                  </label>
                  {emailError ? <p className="mt-4 text-sm text-rose-700 dark:text-rose-300" role="alert">{emailError}</p> : null}
                  {emailNotice ? <p className="mt-4 text-sm leading-6 text-emerald-800 dark:text-emerald-300" role="status">{emailNotice}</p> : null}
                  <div className="mt-5 flex justify-end">
                    <button type="submit" disabled={savingEmail || email.trim().toLowerCase() === profile.email.toLowerCase()} className={buttonClassName}>{savingEmail ? "Requesting change…" : "Update email"}</button>
                  </div>
                </form>

                <form onSubmit={handlePasswordSave} className="surface-panel rounded-[28px] p-6 sm:p-8">
                  <div className="mb-5">
                    <h2 className="text-xl font-bold text-stone-900 dark:text-stone-50">Change password</h2>
                    <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">Verify your current password before choosing a new one.</p>
                  </div>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <label className="block text-sm font-semibold text-stone-700 dark:text-stone-200 sm:col-span-2" htmlFor="current-password">
                      Current password
                      <input id="current-password" type="password" required autoComplete="current-password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} className={fieldClassName} />
                    </label>
                    <label className="block text-sm font-semibold text-stone-700 dark:text-stone-200" htmlFor="new-password">
                      New password
                      <input id="new-password" type="password" required minLength={8} autoComplete="new-password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} className={fieldClassName} />
                    </label>
                    <label className="block text-sm font-semibold text-stone-700 dark:text-stone-200" htmlFor="confirm-password">
                      Confirm new password
                      <input id="confirm-password" type="password" required minLength={8} autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} className={fieldClassName} />
                    </label>
                  </div>
                  {passwordError ? <p className="mt-4 text-sm text-rose-700 dark:text-rose-300" role="alert">{passwordError}</p> : null}
                  {passwordNotice ? <p className="mt-4 text-sm text-emerald-800 dark:text-emerald-300" role="status">{passwordNotice}</p> : null}
                  <div className="mt-5 flex justify-end">
                    <button type="submit" disabled={savingPassword} className={buttonClassName}>{savingPassword ? "Updating password…" : "Update password"}</button>
                  </div>
                </form>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
