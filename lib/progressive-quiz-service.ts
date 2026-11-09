import type { Level, QuizQuestion, Track } from "@/lib/content";
import type { LocalQuizHistoryEntry, UserProgress } from "@/lib/progressive-quizzes";
import { postAccountProgress, supabase } from "@/lib/supabase";

export type QuizHistoryRecord = LocalQuizHistoryEntry;

export async function hasSignedInUser() {
  if (!supabase) return false;
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  return Boolean(data.session?.user);
}

export async function getUnseenQuestionIds(track: Track, tier: Level, candidates: QuizQuestion[]) {
  if (!supabase) return [];
  const { data, error } = await supabase.rpc("get_unseen_quiz_ids", {
    p_track: track,
    p_tier: tier,
    p_candidate_ids: candidates.map((question) => question.id),
  });
  if (error) throw error;
  return ((data ?? []) as { quiz_id: string }[]).map((row) => row.quiz_id);
}

export async function getMissedQuestionIds(track: Track, tier: Level) {
  if (!supabase) return [];
  const { data, error } = await supabase.rpc("get_missed_quiz_ids", {
    p_track: track,
    p_tier: tier,
  });
  if (error) throw error;
  return ((data ?? []) as { quiz_id: string }[]).map((row) => row.quiz_id);
}

export async function getUserProgress(track?: Track) {
  if (!supabase) return [] as UserProgress[];
  let query = supabase.from("user_progress").select("track, current_tier, quizzes_completed, average_score");
  if (track) query = query.eq("track", track);
  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as UserProgress[];
}

export async function recordQuestionAnswer(
  track: Track,
  tier: Level,
  questionId: string,
  score: number,
  tierQuestionCount: number,
  chosenAnswer: string | string[],
) {
  if (!supabase) return null;
  const response = await postAccountProgress({
    action: "record-question-answer",
    track,
    tier,
    questionId,
    score,
    tierQuestionCount,
    chosenAnswer,
  });
  return response && "result" in response ? response.result : null;
}

export async function getQuizHistory(track?: Track) {
  if (!supabase) return [] as QuizHistoryRecord[];
  let query = supabase
    .from("user_quiz_history")
    .select("quiz_id, track, tier, score, chosen_answer, completed_at")
    .order("completed_at", { ascending: false });
  if (track) query = query.eq("track", track);
  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []).map((entry) => ({
    quiz_id: entry.quiz_id,
    track: entry.track as Track,
    level: entry.tier as Level,
    score: entry.score,
    chosen_answer: entry.chosen_answer as string | string[] | undefined,
    completed_at: entry.completed_at,
  }));
}

export async function resetQuizProgress(track?: Track) {
  if (!supabase) throw new Error("Account progress isn’t set up yet. Please try again later.");
  const response = await postAccountProgress({ action: "reset-quiz-progress", track: track ?? null });
  if (!response) throw new Error("Sign in to reset your account progress.");
}

export async function getPreservedBadgeIds() {
  if (!supabase) return [] as string[];
  const { data, error } = await supabase.from("user_earned_badges").select("badge_id");
  if (error) throw error;
  return (data ?? []).map((badge) => badge.badge_id);
}
