"use client";

import Link from "next/link";
import { type FormEvent, useEffect, useState } from "react";
import { SiteHeader } from "@/components/site-header";
<<<<<<< HEAD
import { isGuestMode, setGuestMode as saveGuestMode } from "@/lib/guest";
import { trackDetails, type Track } from "@/lib/content";
import {
  clearPendingSignupEmail,
  getPendingEmailChange,
  getPendingSignupEmail,
  savePendingEmailChange,
} from "@/lib/pending-signup-confirmation";
=======
import { isGuestMode } from "@/lib/guest";
>>>>>>> main
import {
  changeAccountPassword,
  getProfile,
  isSupabaseConfigured,
<<<<<<< HEAD
  type ProfileRecord,
  requestAccountEmailChange,
  resendSignupConfirmation,
  saveAccountName,
} from "@/lib/supabase";
import { resetLocalQuizProgress } from "@/lib/progressive-quizzes";
import { hasSignedInUser, resetQuizProgress } from "@/lib/progressive-quiz-service";
=======
  ProfileRecord,
  requestAccountEmailChange,
  saveAccountProfile,
} from "@/lib/supabase";
>>>>>>> main

const fieldClassName = "mt-2 w-full rounded-2xl border border-stone-300 bg-white px-4 py-3 text-sm text-stone-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-50 dark:focus:border-emerald-400 dark:focus:ring-emerald-950";
const buttonClassName = "rounded-full bg-stone-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-stone-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-white";

export default function AccountSettingsPage() {
  const [profile, setProfile] = useState<ProfileRecord | null>(null);
<<<<<<< HEAD
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [guestMode, setGuestMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [pendingSignupEmail, setPendingSignupEmail] = useState<string | null>(null);
  const [pendingEmailChange, setPendingEmailChange] = useState<string | null>(null);
  const [confirmationError, setConfirmationError] = useState("");
  const [confirmationNotice, setConfirmationNotice] = useState("");
  const [resendingConfirmation, setResendingConfirmation] = useState(false);
  const [accountError, setAccountError] = useState("");
  const [accountNotice, setAccountNotice] = useState("");
  const [savingAccount, setSavingAccount] = useState(false);
=======
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [accountError, setAccountError] = useState("");
  const [accountNotice, setAccountNotice] = useState("");
  const [savingAccount, setSavingAccount] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
>>>>>>> main
  const [emailError, setEmailError] = useState("");
  const [emailNotice, setEmailNotice] = useState("");
  const [savingEmail, setSavingEmail] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordNotice, setPasswordNotice] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
<<<<<<< HEAD
  const [resetScope, setResetScope] = useState<"all" | Track>("all");
  const [resetConfirmation, setResetConfirmation] = useState("");
  const [resetPromptOpen, setResetPromptOpen] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [resetMessage, setResetMessage] = useState("");

  useEffect(() => {
    let active = true;
    const guestMode = isGuestMode();
    setGuestMode(guestMode);
    try {
      setPendingSignupEmail(getPendingSignupEmail());
      setPendingEmailChange(getPendingEmailChange());
    } catch {
      setConfirmationError("We couldn’t read this browser’s saved confirmation status.");
    }

    if (!isSupabaseConfigured()) {
      if (!guestMode) setLoadError("Account sign-in isn’t configured for this site yet.");
=======
  const [guestMode, setGuestMode] = useState(false);

  useEffect(() => {
    let active = true;
    if (isGuestMode()) {
      setGuestMode(true);
>>>>>>> main
      setLoading(false);
      return () => { active = false; };
    }

<<<<<<< HEAD
    void (async () => {
      const signedIn = await hasSignedInUser();
      if (!active) return;
      if (!signedIn) {
        if (!guestMode) setLoadError("Sign in to manage your account settings.");
        return;
      }

      setGuestMode(false);
      saveGuestMode(false);
      const loadedProfile = await getProfile();
      if (!active) return;
      if (!loadedProfile) {
        setLoadError("Sign in to manage your account settings.");
        return;
      }
      setProfile(loadedProfile);
      setFullName(loadedProfile.full_name);
      setEmail(loadedProfile.email);
    })()
=======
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
>>>>>>> main
      .catch((error: unknown) => {
        if (active) setLoadError(error instanceof Error ? error.message : "We couldn’t load your account settings.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, []);

<<<<<<< HEAD
  const handleResendSignupConfirmation = async () => {
    if (!pendingSignupEmail) return;
    setResendingConfirmation(true);
    setConfirmationError("");
    setConfirmationNotice("");
    try {
      await resendSignupConfirmation(pendingSignupEmail);
      setConfirmationNotice(`A new verification email was requested for ${pendingSignupEmail}. Check your inbox and spam folder.`);
    } catch (error) {
      setConfirmationError(error instanceof Error ? error.message : "We couldn’t resend the verification email.");
    } finally {
      setResendingConfirmation(false);
    }
  };

=======
>>>>>>> main
  const handleAccountSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!profile) return;
    setSavingAccount(true);
    setAccountError("");
    setAccountNotice("");
    try {
<<<<<<< HEAD
      const result = await saveAccountName(fullName);
      setProfile(result.profile);
      setFullName(result.profile.full_name);
      setAccountNotice(result.warning || "Your account name has been saved.");
    } catch (error) {
      setAccountError(error instanceof Error ? error.message : "We couldn’t save your account information.");
=======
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
>>>>>>> main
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
<<<<<<< HEAD
      const requestedEmail = email.trim();
      setPendingEmailChange(requestedEmail);
      try {
        savePendingEmailChange(requestedEmail);
        setEmailNotice(`A confirmation request was sent to ${requestedEmail}. Your current address remains active until you confirm the change.`);
      } catch {
        setEmailNotice(`A confirmation request was sent to ${requestedEmail}, but this browser couldn’t save its pending status. Your current address remains active until you confirm the change.`);
      }
    } catch (error) {
      setEmailError(error instanceof Error ? error.message : "We couldn’t request the email change.");
=======
      setEmailNotice("Email change requested. Follow the confirmation instructions sent by Supabase; your current email stays active until the change is confirmed.");
    } catch (error) {
      setEmailError(error instanceof Error ? error.message : "We couldn’t update your email. Please try again.");
>>>>>>> main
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
<<<<<<< HEAD
      setPasswordError(error instanceof Error ? error.message : "We couldn’t update your password.");
=======
      setPasswordError(error instanceof Error ? error.message : "We couldn’t update your password. Please try again.");
>>>>>>> main
    } finally {
      setSavingPassword(false);
    }
  };

<<<<<<< HEAD
  const handleResetProgress = async () => {
    if (resetConfirmation !== "RESET") return;
    setResetting(true);
    setResetMessage("");
    try {
      const signedIn = await hasSignedInUser();
      if (signedIn) {
        await resetQuizProgress(resetScope === "all" ? undefined : resetScope);
      } else {
        resetLocalQuizProgress(resetScope === "all" ? undefined : resetScope);
      }
      window.location.reload();
    } catch (error) {
      setResetMessage(error instanceof Error ? error.message : "We couldn’t reset your quiz progress. Please try again.");
      setResetting(false);
    }
  };

  const handleClearSignupStatus = () => {
    try {
      clearPendingSignupEmail();
      setPendingSignupEmail(null);
      setConfirmationNotice("The saved verification reminder was dismissed. This doesn’t cancel or verify the account.");
      setConfirmationError("");
    } catch {
      setConfirmationError("We couldn’t clear the saved verification reminder.");
    }
  };

=======
>>>>>>> main
  return (
    <div className="min-h-screen text-[color:var(--foreground)]">
      <SiteHeader />
      <main className="container-shell py-10 sm:py-14">
<<<<<<< HEAD
        <div className="mx-auto max-w-3xl">
=======
        <div className="mx-auto max-w-5xl">
>>>>>>> main
          <div className="mb-8">
            <Link href="/dashboard" className="text-sm font-semibold text-stone-600 transition hover:text-stone-900 dark:text-stone-300 dark:hover:text-white">
              ← Back to profile
            </Link>
            <p className="mt-6 text-xs font-semibold uppercase tracking-[0.24em] text-emerald-800 dark:text-emerald-300">Account</p>
            <h1 className="mt-2 text-4xl font-black tracking-[-0.06em] text-stone-900 dark:text-stone-50">Account settings</h1>
<<<<<<< HEAD
            <p className="mt-3 text-sm leading-6 text-stone-600 dark:text-stone-300">
              Manage your account information and view pending email confirmations.
            </p>
          </div>

          <section className="surface-panel mb-6 rounded-[28px] p-6 sm:p-8" aria-labelledby="confirmations-heading">
            <h2 id="confirmations-heading" className="text-xl font-bold text-stone-900 dark:text-stone-50">Pending confirmations</h2>
            <p className="mt-1 text-sm leading-6 text-stone-500 dark:text-stone-400">These requests are remembered in this browser and clear after you follow a confirmation link.</p>

            <div className="mt-5 space-y-3">
              {pendingSignupEmail ? (
                <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-4 dark:border-amber-900 dark:bg-amber-950/40">
                  <p className="text-sm font-semibold text-amber-900 dark:text-amber-100">Signup email verification</p>
                  <p className="mt-1 break-all text-sm text-amber-900/80 dark:text-amber-100/80">Waiting for confirmation: {pendingSignupEmail}</p>
                  <div className="mt-3 flex flex-wrap gap-3">
                    <button type="button" onClick={() => void handleResendSignupConfirmation()} disabled={resendingConfirmation || !isSupabaseConfigured()} className="text-sm font-semibold text-amber-950 underline underline-offset-2 disabled:opacity-50 dark:text-amber-100">
                      {resendingConfirmation ? "Sending…" : "Resend verification email"}
                    </button>
                    <button type="button" onClick={handleClearSignupStatus} className="text-sm font-semibold text-amber-950 underline underline-offset-2 dark:text-amber-100">
                      Dismiss reminder
                    </button>
                  </div>
                </div>
              ) : null}
              {pendingEmailChange ? (
                <div className="rounded-2xl border border-blue-200 bg-blue-50/80 p-4 dark:border-blue-900 dark:bg-blue-950/40">
                  <p className="text-sm font-semibold text-blue-900 dark:text-blue-100">Email address change</p>
                  <p className="mt-1 break-all text-sm text-blue-900/80 dark:text-blue-100/80">Confirmation pending for: {pendingEmailChange}</p>
                </div>
              ) : null}
              {!pendingSignupEmail && !pendingEmailChange ? (
                <p className="rounded-2xl bg-stone-50 p-4 text-sm text-stone-600 dark:bg-stone-950/50 dark:text-stone-300">No pending email confirmations are recorded in this browser.</p>
              ) : null}
            </div>
            {confirmationError ? <p className="mt-4 text-sm text-rose-700 dark:text-rose-300" role="alert">{confirmationError}</p> : null}
            {confirmationNotice ? <p className="mt-4 text-sm text-emerald-800 dark:text-emerald-300" role="status">{confirmationNotice}</p> : null}
          </section>

=======
            <p className="mt-3 max-w-2xl text-sm leading-6 text-stone-600 dark:text-stone-300">
              Update your account name, sign-in email, and password. Profile details are managed from your profile page.
            </p>
          </div>

>>>>>>> main
          {loading ? (
            <div className="surface-panel rounded-[28px] p-8 text-sm text-stone-600 dark:text-stone-300" role="status">Loading your account settings…</div>
          ) : guestMode ? (
            <section className="surface-panel rounded-[28px] p-8">
<<<<<<< HEAD
              <h2 className="text-2xl font-bold text-stone-900 dark:text-stone-50">Sign in to manage account information</h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-stone-600 dark:text-stone-300">
                Account name, email address, and password changes are available after you create an account or sign in.
=======
              <h2 className="text-2xl font-bold text-stone-900 dark:text-stone-50">Create an account to manage your settings</h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-stone-600 dark:text-stone-300">
                Guest progress is stored only in this browser. Sign up or log in to manage your account information.
>>>>>>> main
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/signup" className={buttonClassName}>Create account</Link>
                <Link href="/login" className="rounded-full border border-stone-300 px-5 py-3 text-sm font-semibold text-stone-700 transition hover:border-stone-500 dark:border-stone-700 dark:text-stone-200">Log in</Link>
              </div>
            </section>
          ) : loadError || !profile ? (
            <section className="surface-panel rounded-[28px] p-8">
              <p className="text-sm leading-6 text-stone-700 dark:text-stone-200" role="alert">{loadError || "Sign in to manage your account settings."}</p>
<<<<<<< HEAD
              {isSupabaseConfigured() ? <Link href="/login" className={`${buttonClassName} mt-5 inline-flex`}>Log in</Link> : null}
            </section>
          ) : (
            <div className="space-y-6">
              <form onSubmit={handleAccountSave} className="surface-panel rounded-[28px] p-6 sm:p-8">
                <h2 className="text-xl font-bold text-stone-900 dark:text-stone-50">Account information</h2>
                <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">Update the name associated with your account.</p>
                <label className="mt-5 block text-sm font-semibold text-stone-700 dark:text-stone-200" htmlFor="account-name">
                  Full name
                  <input id="account-name" required maxLength={100} value={fullName} onChange={(event) => setFullName(event.target.value)} className={fieldClassName} autoComplete="name" />
                </label>
                {accountError ? <p className="mt-4 text-sm text-rose-700 dark:text-rose-300" role="alert">{accountError}</p> : null}
                {accountNotice ? <p className="mt-4 text-sm text-emerald-800 dark:text-emerald-300" role="status">{accountNotice}</p> : null}
                <div className="mt-5 flex justify-end">
                  <button type="submit" disabled={savingAccount || fullName.trim() === profile.full_name} className={buttonClassName}>{savingAccount ? "Saving…" : "Save account information"}</button>
                </div>
              </form>

              <form onSubmit={handleEmailSave} className="surface-panel rounded-[28px] p-6 sm:p-8">
                <h2 className="text-xl font-bold text-stone-900 dark:text-stone-50">Sign-in email</h2>
                <p className="mt-1 text-sm leading-6 text-stone-500 dark:text-stone-400">You may need to confirm the new address before it takes effect.</p>
                <label className="mt-5 block text-sm font-semibold text-stone-700 dark:text-stone-200" htmlFor="account-email">
                  Email address
                  <input id="account-email" type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className={fieldClassName} />
                </label>
                {emailError ? <p className="mt-4 text-sm text-rose-700 dark:text-rose-300" role="alert">{emailError}</p> : null}
                {emailNotice ? <p className="mt-4 text-sm leading-6 text-emerald-800 dark:text-emerald-300" role="status">{emailNotice}</p> : null}
                <div className="mt-5 flex justify-end">
                  <button type="submit" disabled={savingEmail || email.trim().toLowerCase() === profile.email.toLowerCase()} className={buttonClassName}>{savingEmail ? "Requesting…" : "Update email"}</button>
                </div>
              </form>

              <form onSubmit={handlePasswordSave} className="surface-panel rounded-[28px] p-6 sm:p-8">
                <h2 className="text-xl font-bold text-stone-900 dark:text-stone-50">Change password</h2>
                <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">Verify your current password before choosing a new one.</p>
                <div className="mt-5 grid gap-5 sm:grid-cols-2">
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
                  <button type="submit" disabled={savingPassword} className={buttonClassName}>{savingPassword ? "Updating…" : "Update password"}</button>
                </div>
              </form>
            </div>
          )}

          <section className="mt-6 rounded-[28px] border border-rose-200 bg-white/75 p-6 shadow-[0_20px_60px_rgba(17,17,17,0.04)] dark:border-rose-900/60 dark:bg-stone-900/65" aria-labelledby="reset-progress-heading">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-rose-700 dark:text-rose-300">Progress management</p>
                <h2 id="reset-progress-heading" className="mt-2 text-xl font-bold">Reset quiz progress</h2>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-stone-600 dark:text-stone-300">This permanently deletes the selected quiz answers, saved sessions, and level unlocks. Your achievements and challenge records will stay.</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <select aria-label="Choose progress to reset" value={resetScope} onChange={(event) => setResetScope(event.target.value as "all" | Track)} className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm dark:border-stone-700 dark:bg-stone-950">
                  <option value="all">Everything</option>
                  {Object.entries(trackDetails).map(([track, details]) => <option key={track} value={track}>{details.label}</option>)}
                </select>
                <button type="button" onClick={() => { setResetPromptOpen(true); setResetConfirmation(""); setResetMessage(""); }} className="rounded-md border border-rose-300 px-4 py-2 text-sm font-semibold text-rose-800 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-200 dark:hover:bg-rose-950/40">Reset progress</button>
              </div>
            </div>
            {resetPromptOpen ? (
              <div className="mt-5 border-t border-rose-200 pt-5 dark:border-rose-900/60">
                <p className="text-sm font-semibold">Type RESET to confirm you want to delete {resetScope === "all" ? "all quiz progress" : `${trackDetails[resetScope].label} progress`}.</p>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <input value={resetConfirmation} onChange={(event) => setResetConfirmation(event.target.value)} aria-label="Type RESET to confirm" className="rounded-md border border-stone-300 px-3 py-2 text-sm uppercase dark:border-stone-700 dark:bg-stone-950" autoComplete="off" />
                  <button type="button" onClick={() => void handleResetProgress()} disabled={resetConfirmation !== "RESET" || resetting} className="rounded-md bg-rose-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-40">{resetting ? "Resetting..." : "Confirm reset"}</button>
                  <button type="button" onClick={() => { setResetPromptOpen(false); setResetConfirmation(""); }} className="rounded-md border border-stone-300 px-4 py-2 text-sm font-semibold dark:border-stone-700">Cancel</button>
                </div>
                {resetMessage ? <p className="mt-3 text-sm text-rose-700 dark:text-rose-300" role="alert">{resetMessage}</p> : null}
              </div>
            ) : null}
          </section>
=======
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
>>>>>>> main
        </div>
      </main>
    </div>
  );
}
