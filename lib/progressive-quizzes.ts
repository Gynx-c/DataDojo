import { getTrackLevelQuestions, type Level, type QuizQuestion, type Track } from "@/lib/content";

export const QUIZ_HISTORY_STORAGE_KEY = "datadojo-quiz-history";
export const QUIZ_ATTEMPT_STORAGE_PREFIX = "datadojo-quiz-attempt";
export const COMPLETED_CHALLENGES_STORAGE_KEY = "datadojo-completed-challenges";
export const PRESERVED_BADGES_STORAGE_KEY = "datadojo-preserved-badges";

export type LocalQuizHistoryEntry = {
  quiz_id: string;
  track: Track;
  level: Level;
  score: number;
  chosen_answer?: string | string[];
  completed_at: string;
};

export type UserProgress = {
  track: Track;
  current_tier: Level;
  quizzes_completed: number;
  average_score: number;
};

export function formatChosenQuizAnswer(entry: LocalQuizHistoryEntry) {
  if (entry.chosen_answer === undefined) return "Not recorded for this answer";
  if (Array.isArray(entry.chosen_answer)) {
    return entry.chosen_answer.length ? entry.chosen_answer.join(", ") : "No answer selected";
  }
  return entry.chosen_answer || "No answer selected";
}

const levels: Level[] = ["beginner", "intermediate", "pro"];

export function getLocalQuizHistory(): LocalQuizHistoryEntry[] {
  try {
    const value = window.localStorage.getItem(QUIZ_HISTORY_STORAGE_KEY);
    if (!value) return [];
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) ? parsed as LocalQuizHistoryEntry[] : [];
  } catch {
    return [];
  }
}

export function getLocalProgress(track: Track): UserProgress {
  const history = getLocalQuizHistory().filter((entry) => entry.track === track);
  let tierIndex = Math.max(0, ...history.map((entry) => levels.indexOf(entry.level)));
  for (const [index, level] of levels.entries()) {
    const tierCount = getTrackLevelQuestions(track, level).length;
    const completed = history.filter((entry) => entry.level === level).length;
    if (completed >= Math.ceil(tierCount * 0.8)) tierIndex = Math.max(tierIndex, Math.min(index + 1, levels.length - 1));
  }
  const currentTier = levels[tierIndex] ?? "beginner";
  const averageScore = history.length
    ? Math.round(history.reduce((total, entry) => total + entry.score, 0) / history.length * 100)
    : 0;

  return {
    track,
    current_tier: currentTier,
    quizzes_completed: history.length,
    average_score: averageScore,
  };
}

export function getLocalUnseenQuestionIds(track: Track, level: Level, candidates: QuizQuestion[]) {
  const seen = new Set(
    getLocalQuizHistory()
      .filter((entry) => entry.track === track && entry.level === level)
      .map((entry) => entry.quiz_id),
  );
  return candidates.filter((question) => !seen.has(question.id)).map((question) => question.id);
}

export function getLocalMissedQuestionIds(track: Track, level: Level) {
  return getLocalQuizHistory()
    .filter((entry) => entry.track === track && entry.level === level && entry.score === 0)
    .map((entry) => entry.quiz_id);
}

export function recordLocalQuizAnswer(entry: LocalQuizHistoryEntry) {
  const history = getLocalQuizHistory();
  if (history.some((saved) => saved.quiz_id === entry.quiz_id)) return;

  try {
    window.localStorage.setItem(QUIZ_HISTORY_STORAGE_KEY, JSON.stringify([...history, entry]));
  } catch {
    // The active quiz remains usable if browser storage is unavailable.
  }
}

export function resetLocalQuizProgress(track?: Track) {
  const history = getLocalQuizHistory();
  const badgeGroups = new Map<string, LocalQuizHistoryEntry[]>();
  history.forEach((entry) => {
    const key = `${entry.track}:${entry.level}`;
    badgeGroups.set(key, [...(badgeGroups.get(key) ?? []), entry]);
  });
  const completeGroups = [...badgeGroups.entries()]
    .map(([key, group]) => ({ key, group }))
    .filter(({ key, group }) => {
      const [track, level] = key.split(":") as [Track, Level];
      const questionCount = getTrackLevelQuestions(track, level).length;
      return group.length >= Math.ceil(questionCount * 0.8);
    });
  const distinctTracks = new Set(history.map((entry) => entry.track)).size;
  const earnedBadges = [
    ...(completeGroups.length ? ["first-quiz"] : []),
    ...(completeGroups.some(({ key, group }) => {
      const [track, level] = key.split(":") as [Track, Level];
      return group.length === getTrackLevelQuestions(track, level).length && group.every((entry) => entry.score === 1);
    }) ? ["perfect-run"] : []),
    ...(distinctTracks >= 3 ? ["curious-mind"] : []),
    ...(distinctTracks >= 6 ? ["all-rounder"] : []),
    ...(completeGroups.length >= 10 ? ["steady-practice"] : []),
  ];
  const preserved = new Set([...getLocalPreservedBadgeIds(), ...earnedBadges]);
  const remaining = track ? history.filter((entry) => entry.track !== track) : [];
  try {
    window.localStorage.setItem(PRESERVED_BADGES_STORAGE_KEY, JSON.stringify([...preserved]));
    window.localStorage.setItem(QUIZ_HISTORY_STORAGE_KEY, JSON.stringify(remaining));
    const attemptKeys: string[] = [];
    for (let index = 0; index < window.localStorage.length; index += 1) {
      const key = window.localStorage.key(index);
      if (key?.startsWith(`${QUIZ_ATTEMPT_STORAGE_PREFIX}:`) && (!track || key.includes(`:${track}:`))) attemptKeys.push(key);
    }
    attemptKeys.forEach((key) => window.localStorage.removeItem(key));
  } catch {
    // Continue with the UI reset when browser storage is unavailable.
  }
}

export function getLocalPreservedBadgeIds() {
  try {
    const stored = window.localStorage.getItem(PRESERVED_BADGES_STORAGE_KEY);
    const parsed: unknown = stored ? JSON.parse(stored) : [];
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export function getLocalCompletedChallengeIds() {
  try {
    const stored = window.localStorage.getItem(COMPLETED_CHALLENGES_STORAGE_KEY);
    const parsed: unknown = stored ? JSON.parse(stored) : [];
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export function recordLocalChallengeCompletion(challengeId: string) {
  const completed = getLocalCompletedChallengeIds();
  if (completed.includes(challengeId)) return;
  try {
    window.localStorage.setItem(COMPLETED_CHALLENGES_STORAGE_KEY, JSON.stringify([...completed, challengeId]));
  } catch {
    // The challenge can still be completed for this visit if storage is unavailable.
  }
}

export function getNextLevel(level: Level): Level | null {
  return levels[levels.indexOf(level) + 1] ?? null;
}

export function getLevelIndex(level: Level) {
  return levels.indexOf(level);
}

export function downloadQuizHistoryCsv(history: LocalQuizHistoryEntry[]) {
  const rows = [
    ["quiz_id", "track", "level", "score", "completed_at"],
    ...history.map((entry) => [entry.quiz_id, entry.track, entry.level, entry.score, entry.completed_at]),
  ];
  const csv = rows.map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "datadojo-quiz-progress.csv";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
