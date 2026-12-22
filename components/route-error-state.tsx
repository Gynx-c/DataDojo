"use client";

import { useEffect } from "react";

type RouteErrorStateProps = {
  error: Error & { digest?: string };
  retry: () => void;
  heading: string;
  description: string;
};

export function RouteErrorState({ error, retry, heading, description }: RouteErrorStateProps) {
  useEffect(() => {
    console.error("A route failed to render.", error);
  }, [error]);

  return (
    <main className="mx-auto max-w-3xl px-4 py-16 text-stone-900 dark:text-stone-50">
      <section role="alert" className="rounded-2xl border border-rose-200 bg-white p-6 dark:border-rose-900 dark:bg-stone-900">
        <h1 className="text-2xl font-bold">{heading}</h1>
        <p className="mt-2 text-sm leading-6 text-stone-600 dark:text-stone-300">{description}</p>
        <button
          type="button"
          onClick={retry}
          className="mt-5 rounded-lg bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white dark:bg-stone-100 dark:text-stone-900"
        >
          Try again
        </button>
      </section>
    </main>
  );
}
