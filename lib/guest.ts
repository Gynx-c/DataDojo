import { getLocalQuizHistory } from "@/lib/progressive-quizzes";

export const GUEST_MODE_KEY = "datadojo-guest-mode";

export type GuestProfile = {
  id: string;
  email: string;
  full_name: string;
  bio: string;
  avatar_url: string;
  created_at: string;
};

export function isGuestMode() {
  if (typeof window === "undefined") return false;

  try {
    return window.localStorage.getItem(GUEST_MODE_KEY) === "true";
  } catch {
    return false;
  }
}

export function setGuestMode(enabled: boolean) {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(GUEST_MODE_KEY, String(enabled));
  } catch {
    // Ignore local storage failures and keep the app usable.
  }
}

export function getGuestProfile(): GuestProfile {
  return {
    id: "guest-user",
    email: "guest@datadojo.local",
    full_name: "Guest Analyst",
    bio: "Browsing DataDojo in guest mode to explore the website without creating an account.",
    avatar_url: "",
    created_at: new Date().toISOString(),
  };
}

export function getGuestQuizResults() {
  const groups = new Map<string, { track: string; level: string; score: number; total_questions: number; completed_at: string }>();
  for (const entry of getLocalQuizHistory()) {
    const key = `${entry.track}:${entry.level}`;
    const group = groups.get(key) ?? { track: entry.track, level: entry.level, score: 0, total_questions: 0, completed_at: entry.completed_at };
    group.score += entry.score;
    group.total_questions += 1;
    if (entry.completed_at > group.completed_at) group.completed_at = entry.completed_at;
    groups.set(key, group);
  }
  return [...groups.entries()].map(([key, result]) => ({ id: `guest-${key}`, ...result }));
}

export function getGuestChallengeResults() {
  return [
    {
      challenge_id: "sales-cleanup",
      completed_at: new Date().toISOString(),
    },
    {
      challenge_id: "spreadsheet-reconciliation",
      completed_at: new Date(Date.now() - 86400000).toISOString(),
    },
  ];
}
