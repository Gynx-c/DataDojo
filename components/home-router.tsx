"use client";

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { hasSignedInUser } from "@/lib/progressive-quiz-service";
import { isGuestMode, setGuestMode } from "@/lib/guest";
import { supabase } from "@/lib/supabase";
import { LandingPage } from "@/components/landing-page";
import { useRouter } from "next/navigation";

type HomeRouterProps = {
  guestHome: ReactNode;
};

type HomeView = "checking" | "public" | "guest" | "error";

export function HomeRouter({ guestHome }: HomeRouterProps) {
  const router = useRouter();
  const [view, setView] = useState<HomeView>("checking");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;
    const subscription = supabase?.auth.onAuthStateChange((event, session) => {
      if (!active || isGuestMode()) return;

      if (session?.user) {
        router.replace("/dashboard");
      } else if (event === "SIGNED_OUT") {
        setView("public");
      }
    }).data.subscription;

    if (isGuestMode()) {
      setView("guest");
    } else {
      void hasSignedInUser()
        .then((signedIn) => {
          if (!active) return;
          if (signedIn) {
            router.replace("/dashboard");
          } else {
            setView("public");
          }
        })
        .catch(() => {
          if (active) setView("error");
        });
    }

    return () => {
      active = false;
      subscription?.unsubscribe();
    };
  }, [retryCount, router]);

  if (view === "guest") return guestHome;

  if (view === "public") {
    return (
      <LandingPage
        onTryAsGuest={() => {
          setGuestMode(true);
          setView("guest");
        }}
      />
    );
  }

  if (view === "error") {
    return (
      <main className="flex min-h-screen items-center justify-center px-4 py-12">
        <section className="glass-card w-full max-w-md p-8 text-center">
          <h1 className="text-2xl font-bold text-stone-900 dark:text-stone-50">We couldn’t check your sign-in</h1>
          <p className="mt-3 text-sm leading-6 text-stone-600 dark:text-stone-300">
            Check your connection and try again. Your account status hasn’t changed.
          </p>
          <button
            type="button"
            onClick={() => {
              setView("checking");
              setRetryCount((count) => count + 1);
            }}
            className="mt-6 rounded-full bg-stone-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-stone-700 dark:bg-stone-100 dark:text-stone-900"
          >
            Try again
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12 text-sm text-stone-600 dark:text-stone-300" role="status">
      Checking your sign-in…
    </main>
  );
}
