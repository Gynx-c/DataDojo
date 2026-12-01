"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ThemeToggle } from "@/components/theme-toggle";
import { getGuestProfile, isGuestMode, setGuestMode } from "@/lib/guest";
import { signOut, supabase } from "@/lib/supabase";

const navigation = [
  { href: "/", label: "Home" },
  { href: "/quizzes", label: "Quizzes" },
  { href: "/roadmaps", label: "My Progress" },
  { href: "/learning-roadmap", label: "Learning Roadmap" },
  { href: "/playground", label: "Playground" },
  { href: "/datasets", label: "Datasets" },
  { href: "/tools", label: "Tools" },
  { href: "/tasks", label: "Tasks" },
  { href: "/challenges", label: "Challenges" },
];

type SiteHeaderProps = {
  variant?: "app" | "public";
};

export function SiteHeader({ variant = "app" }: SiteHeaderProps) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    if (variant === "public") return;

    if (isGuestMode()) {
      setIsLoggedIn(true);
      return;
    }

    if (!supabase) {
      setIsLoggedIn(false);
      return;
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsLoggedIn(Boolean(session));
    });

    return () => subscription.unsubscribe();
  }, [variant]);

  const handleSignOut = async () => {
    setLoggingOut(true);
    setAuthError("");
    try {
      if (isGuestMode()) {
        setGuestMode(false);
        setMenuOpen(false);
        router.replace("/");
        return;
      }

      await signOut();
      setMenuOpen(false);
      router.replace("/");
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : "We couldn’t sign out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  };

  const menuNavigation = variant === "public"
    ? []
    : isLoggedIn
      ? [...navigation, { href: "/dashboard", label: "Profile" }, { href: "/settings", label: "Account settings" }]
      : navigation;

  return (
    <header className="sticky top-0 z-50 border-b border-white/60 bg-white/55 shadow-[0_8px_32px_rgba(27,66,62,0.08)] backdrop-blur-2xl dark:border-white/10 dark:bg-stone-950/45">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-stone-800 text-lg font-bold text-stone-50 shadow-sm">
            D
          </div>
          <div>
            <div className="text-lg font-black tracking-tight text-stone-900 dark:text-stone-50">
              DataDojo
            </div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-stone-500 dark:text-stone-400">
              Learn. Practice. Grow.
            </div>
          </div>
        </Link>

        {variant === "app" ? (
          <nav className="hidden items-center gap-6 md:flex">
            {menuNavigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-stone-600 transition hover:text-stone-900 dark:text-stone-300 dark:hover:text-white"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        ) : null}

        <div className="hidden items-center gap-3 md:flex">
          <ThemeToggle />
          {variant === "public" ? (
            <>
              <Link href="/login" className="text-sm font-semibold text-stone-700 transition hover:text-stone-900 dark:text-stone-200 dark:hover:text-white">
                Log in
              </Link>
              <Link
                href="/signup"
                className="rounded-full bg-stone-900 px-4 py-2 text-sm font-semibold text-stone-50 transition hover:bg-stone-700 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-white"
              >
                Sign up
              </Link>
            </>
          ) : null}
          {variant === "app" && isLoggedIn === false ? (
            <>
              <Link href="/login" className="text-sm font-semibold text-stone-700 transition hover:text-stone-900 dark:text-stone-200 dark:hover:text-white">
                Log in
              </Link>
              <Link
                href="/signup"
                className="rounded-full bg-stone-900 px-4 py-2 text-sm font-semibold text-stone-50 transition hover:bg-stone-700"
              >
                Create account
              </Link>
            </>
          ) : null}
          {variant === "app" && isLoggedIn ? (
            <button
              type="button"
              onClick={() => void handleSignOut()}
              disabled={loggingOut}
              className="rounded-full border border-stone-300 px-4 py-2 text-sm font-semibold text-stone-700 transition hover:border-stone-500 disabled:opacity-50 dark:border-stone-700 dark:text-stone-200"
            >
              {loggingOut ? "Signing out..." : "Sign out"}
            </button>
          ) : null}
        </div>

        <div className="flex items-center gap-3 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            aria-label="Toggle navigation menu"
            onClick={() => setMenuOpen((value) => !value)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-stone-300 text-lg text-stone-700 transition hover:border-stone-500 dark:border-stone-700 dark:text-stone-200"
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {menuOpen ? (
        <nav className="border-t border-stone-200 bg-[#f8f5f1] px-4 py-4 dark:border-stone-800 dark:bg-stone-950 md:hidden">
          <div className="flex flex-col gap-3">
            {menuNavigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-xl px-3 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-100 dark:text-stone-200 dark:hover:bg-stone-800"
              >
                {item.label}
              </Link>
            ))}
            {variant === "public" ? (
              <>
                <Link href="/login" onClick={() => setMenuOpen(false)} className="rounded-xl px-3 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-100 dark:text-stone-200 dark:hover:bg-stone-800">
                  Log in
                </Link>
                <Link href="/signup" onClick={() => setMenuOpen(false)} className="rounded-xl bg-stone-900 px-3 py-2 text-sm font-semibold text-stone-50 dark:bg-stone-100 dark:text-stone-900">
                  Sign up
                </Link>
              </>
            ) : null}
            {variant === "app" && isLoggedIn === false ? (
              <>
                <Link href="/login" onClick={() => setMenuOpen(false)} className="rounded-xl px-3 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-100 dark:text-stone-200 dark:hover:bg-stone-800">
                  Log in
                </Link>
                <Link href="/signup" onClick={() => setMenuOpen(false)} className="rounded-xl bg-stone-900 px-3 py-2 text-sm font-semibold text-stone-50">
                  Create account
                </Link>
              </>
            ) : null}
            {variant === "app" && isLoggedIn ? (
              <button
                type="button"
                onClick={() => void handleSignOut()}
                disabled={loggingOut}
                className="rounded-xl border border-stone-300 px-3 py-2 text-left text-sm font-semibold text-stone-700 transition hover:border-stone-500 disabled:opacity-50 dark:border-stone-700 dark:text-stone-200"
              >
                {loggingOut ? "Signing out..." : "Sign out"}
              </button>
            ) : null}
            {authError ? <p className="px-3 text-sm text-rose-700 dark:text-rose-300" role="alert">{authError}</p> : null}
          </div>
        </nav>
      ) : null}
    </header>
  );
}
