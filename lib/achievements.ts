import type { QuizResult } from "@/lib/supabase";

export type Achievement = {
  id: string;
  title: string;
  description: string;
  progress: number;
  target: number;
  unlocked: boolean;
};

const TRACK_COUNT = 6;

export function getAchievements(results: readonly QuizResult[], completedChallenges = 0, preservedBadgeIds: readonly string[] = []): Achievement[] {
  const distinctTracks = new Set(results.map((result) => result.track)).size;
  const perfectRuns = results.filter(
    (result) => result.total_questions > 0 && result.score === result.total_questions,
  ).length;

  const achievements = [
    {
      id: "first-quiz",
      title: "First Quiz",
      description: "Finish your first quiz.",
      progress: results.length,
      target: 1,
    },
    {
      id: "perfect-run",
      title: "Perfect Score",
      description: "Get every question right in a quiz.",
      progress: perfectRuns,
      target: 1,
    },
    {
      id: "curious-mind",
      title: "Curious Learner",
      description: "Try quizzes in three different skill areas.",
      progress: distinctTracks,
      target: 3,
    },
    {
      id: "all-rounder",
      title: "Explore Every Topic",
      description: "Try a quiz in every skill area.",
      progress: distinctTracks,
      target: TRACK_COUNT,
    },
    {
      id: "steady-practice",
      title: "Keep Practicing",
      description: "Finish ten quizzes.",
      progress: results.length,
      target: 10,
    },
    {
      id: "workflow-builder",
      title: "Challenge Starter",
      description: "Finish a hands-on challenge.",
      progress: completedChallenges,
      target: 1,
    },
    {
      id: "versatile-practitioner",
      title: "Challenge Finisher",
      description: "Finish all three challenges.",
      progress: completedChallenges,
      target: 3,
    },
  ];

  const preserved = new Set(preservedBadgeIds);
  return achievements.map((achievement) => ({
    ...achievement,
    unlocked: achievement.progress >= achievement.target || preserved.has(achievement.id),
  }));
}