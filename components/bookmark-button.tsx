"use client";

import { useState } from "react";
import { useSavedItems } from "@/components/saved-items-provider";
import type { SavedItemType } from "@/lib/saved-items";

type BookmarkButtonProps = {
  itemType: SavedItemType;
  itemId: string;
  title: string;
};

export function BookmarkButton({ itemType, itemId, title }: BookmarkButtonProps) {
  const { isSaved, ready, toggleSaved } = useSavedItems();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const saved = isSaved(itemType, itemId);

  const handleClick = async () => {
    setSaving(true);
    setError("");
    try {
      await toggleSaved(itemType, itemId);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "This item couldn’t be saved. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="shrink-0">
      <button
        type="button"
        aria-pressed={saved}
        aria-label={`${saved ? "Remove saved" : "Save"} ${title}`}
        disabled={!ready || saving}
        onClick={() => void handleClick()}
        className="inline-flex min-h-10 items-center gap-2 rounded-full border border-stone-300 px-3 py-2 text-sm font-semibold text-stone-700 transition hover:border-amber-500 hover:text-amber-800 disabled:cursor-wait disabled:opacity-50 dark:border-stone-700 dark:text-stone-200 dark:hover:text-amber-300"
      >
        <span aria-hidden="true">{saved ? "★" : "☆"}</span>
        {saving ? "Saving..." : saved ? "Saved" : "Save"}
      </button>
      {error ? <p className="mt-1 max-w-48 text-xs text-rose-700 dark:text-rose-300" role="alert">{error}</p> : null}
    </div>
  );
}
