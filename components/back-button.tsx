"use client";

import { useRouter } from "next/navigation";

export function BackButton({
  label = "Back",
  className = "",
  ariaLabel = "Go back to the previous page",
}: {
  label?: string;
  className?: string;
  ariaLabel?: string;
}) {
  const router = useRouter();

  const handleBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
      return;
    }

    router.push("/");
  };

  return (
    <button
      type="button"
      onClick={handleBack}
      className={className}
      aria-label={ariaLabel}
    >
      {label}
    </button>
  );
}
