"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { getLocalSavedItems, toggleLocalSavedItem, type SavedItem, type SavedItemType } from "@/lib/saved-items";
import { isGuestMode } from "@/lib/guest";
import { getSavedItems, isSupabaseConfigured, removeSavedItem, saveSavedItem, supabase } from "@/lib/supabase";
import { hasSignedInUser } from "@/lib/progressive-quiz-service";

type SavedItemsContextValue = {
  items: SavedItem[];
  ready: boolean;
  error: string;
  isSaved: (itemType: SavedItemType, itemId: string) => boolean;
  toggleSaved: (itemType: SavedItemType, itemId: string) => Promise<void>;
};

const SavedItemsContext = createContext<SavedItemsContextValue | null>(null);

export function SavedItemsProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<SavedItem[]>([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const itemsRef = useRef(items);
  const sourceRef = useRef<"local" | "account" | null>(null);
  const loadVersion = useRef(0);

  const updateItems = (next: SavedItem[]) => {
    itemsRef.current = next;
    setItems(next);
  };

  useEffect(() => {
    let active = true;

    const loadItems = async (accountSession?: boolean) => {
      const version = ++loadVersion.current;
      setReady(false);
      setError("");
      try {
        const signedIn = !isGuestMode() && isSupabaseConfigured()
          && (accountSession ?? await hasSignedInUser());
        const nextItems = signedIn ? await getSavedItems() : getLocalSavedItems();
        if (!active || version !== loadVersion.current) return;
        sourceRef.current = signedIn ? "account" : "local";
        itemsRef.current = nextItems;
        setItems(nextItems);
      } catch (loadError) {
        if (!active || version !== loadVersion.current) return;
        sourceRef.current = null;
        setError(loadError instanceof Error ? loadError.message : "Saved items couldn’t be loaded. Refresh the page to try again.");
      } finally {
        if (active && version === loadVersion.current) setReady(true);
      }
    };

    void loadItems();
    const subscription = supabase?.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT") {
        void loadItems(Boolean(session) && !isGuestMode());
      }
    }).data.subscription;
    const reloadGuestItems = (event: StorageEvent) => {
      if (event.key === "datadojo-saved-items" && sourceRef.current === "local") void loadItems(false);
    };
    window.addEventListener("storage", reloadGuestItems);

    return () => {
      active = false;
      loadVersion.current += 1;
      subscription?.unsubscribe();
      window.removeEventListener("storage", reloadGuestItems);
    };
  }, []);

  const isSaved = (itemType: SavedItemType, itemId: string) =>
    items.some((item) => item.item_type === itemType && item.item_id === itemId);

  const toggleSaved = async (itemType: SavedItemType, itemId: string) => {
    if (!ready) throw new Error("Saved items are still loading. Please try again.");
    if (error) throw new Error(error);

    const exists = itemsRef.current.some((item) => item.item_type === itemType && item.item_id === itemId);
    if (sourceRef.current === "account") {
      if (exists) await removeSavedItem(itemType, itemId);
      else await saveSavedItem(itemType, itemId);
      const next = exists
        ? itemsRef.current.filter((item) => item.item_type !== itemType || item.item_id !== itemId)
        : [...itemsRef.current, { item_type: itemType, item_id: itemId, created_at: new Date().toISOString() }];
      updateItems(next);
      return;
    }

    if (sourceRef.current !== "local") throw new Error("Saved items aren’t available right now. Refresh the page to try again.");
    const next = toggleLocalSavedItem({ item_type: itemType, item_id: itemId, created_at: "" });
    updateItems(next);
  };

  return (
    <SavedItemsContext.Provider value={{ items, ready, error, isSaved, toggleSaved }}>
      {children}
    </SavedItemsContext.Provider>
  );
}

export function useSavedItems() {
  const context = useContext(SavedItemsContext);
  if (!context) throw new Error("Saved items must be used within SavedItemsProvider.");
  return context;
}
