"use client";

import { RouteErrorState } from "@/components/route-error-state";

export default function ChallengesError({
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
      heading="Challenges couldn’t load."
      description="Try again to return to your hands-on practice."
    />
  );
}
