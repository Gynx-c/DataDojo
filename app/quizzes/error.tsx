"use client";

import { RouteErrorState } from "@/components/route-error-state";

export default function QuizzesError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <RouteErrorState
      error={error}
      retry={retry}
      heading="Quizzes couldn’t load."
      description="Try again to continue your practice."
    />
  );
}
