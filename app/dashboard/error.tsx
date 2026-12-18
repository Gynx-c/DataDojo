"use client";

import { RouteErrorState } from "@/components/route-error-state";

export default function DashboardError({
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
      heading="Your dashboard couldn’t load."
      description="Your progress is safe. Try loading the dashboard again."
    />
  );
}
