export type SavedItemType = "quiz" | "challenge" | "dataset";

export type SavedItem = {
  item_type: SavedItemType;
  item_id: string;
  created_at: string;
};

export const SAVED_ITEMS_STORAGE_KEY = "datadojo-saved-items";

function isSavedItemType(value: unknown): value is SavedItemType {
  return value === "quiz" || value === "challenge" || value === "dataset";
}

export function getLocalSavedItems(): SavedItem[] {
  if (typeof window === "undefined") return [];

  let stored: string | null;
  try {
    stored = window.localStorage.getItem(SAVED_ITEMS_STORAGE_KEY);
  } catch {
    throw new Error("Saved items are unavailable because this browser blocked local storage.");
  }
  if (!stored) return [];

  let parsed: unknown;
  try {
    parsed = JSON.parse(stored);
  } catch {
    throw new Error("Saved items in this browser couldn’t be read. Clear the saved-items storage and try again.");
  }
  if (!Array.isArray(parsed)) {
    throw new Error("Saved items in this browser have an invalid format.");
  }

  return parsed.map((item): SavedItem => {
    if (
      typeof item !== "object"
      || item === null
      || !("item_type" in item)
      || !isSavedItemType(item.item_type)
      || !("item_id" in item)
      || typeof item.item_id !== "string"
      || !("created_at" in item)
      || typeof item.created_at !== "string"
    ) {
      throw new Error("Saved items in this browser have an invalid format.");
    }
    return {
      item_type: item.item_type,
      item_id: item.item_id,
      created_at: item.created_at,
    };
  });
}

export function toggleLocalSavedItem(item: SavedItem): SavedItem[] {
  const current = getLocalSavedItems();
  const exists = current.some((saved) => saved.item_type === item.item_type && saved.item_id === item.item_id);
  const next = exists
    ? current.filter((saved) => saved.item_type !== item.item_type || saved.item_id !== item.item_id)
    : [...current, { ...item, created_at: new Date().toISOString() }];

  try {
    window.localStorage.setItem(SAVED_ITEMS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    throw new Error("Your browser couldn’t save this item. Check your storage settings and try again.");
  }
  return next;
}
