import type { Track } from "@/lib/content";

export const LEARNING_PATH_PROGRESS_KEY = "datadojo-learning-path-progress";

export type LearningPathProgressEntry = {
  track: Track;
  milestone_id: string;
};

export function getLocalLearningPathProgress(): LearningPathProgressEntry[] {
  try {
    const stored = window.localStorage.getItem(LEARNING_PATH_PROGRESS_KEY);
    if (!stored) return [];
    const parsed: unknown = JSON.parse(stored);
    if (!Array.isArray(parsed)) throw new Error("Saved learning-path progress is not a list.");
    return parsed.filter((entry): entry is LearningPathProgressEntry =>
      typeof entry === "object"
      && entry !== null
      && "track" in entry
      && "milestone_id" in entry
      && typeof entry.track === "string"
      && typeof entry.milestone_id === "string",
    );
  } catch (error) {
    if (error instanceof Error && error.message === "Saved learning-path progress is not a list.") throw error;
    throw new Error("Could not read learning-path progress from this browser.");
  }
}

export function setLocalLearningPathMilestone(entry: LearningPathProgressEntry, completed: boolean) {
  let progress: LearningPathProgressEntry[];
  try {
    progress = getLocalLearningPathProgress();
    const next = progress.filter((saved) =>
      saved.track !== entry.track || saved.milestone_id !== entry.milestone_id,
    );
    if (completed) next.push(entry);
    window.localStorage.setItem(LEARNING_PATH_PROGRESS_KEY, JSON.stringify(next));
  } catch {
    throw new Error("Could not save learning-path progress in this browser.");
  }
}
