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
      title: "First Steps",
      description: "Complete your first quiz.",
      progress: results.length,
      target: 1,
    },
    {
      id: "perfect-run",
      title: "Perfect Run",
      description: "Earn a perfect score on a quiz.",
      progress: perfectRuns,
      target: 1,
    },
    {
      id: "curious-mind",
      title: "Curious Mind",
      description: "Practice across three different tracks.",
      progress: distinctTracks,
      target: 3,
    },
    {
      id: "all-rounder",
      title: "All-Rounder",
      description: "Practice every learning track.",
      progress: distinctTracks,
      target: TRACK_COUNT,
    },
    {
      id: "steady-practice",
      title: "Steady Practice",
      description: "Complete ten quiz sessions.",
      progress: results.length,
      target: 10,
    },
    {
      id: "workflow-builder",
      title: "Workflow Builder",
      description: "Complete a hands-on skill challenge.",
      progress: completedChallenges,
      target: 1,
    },
    {
      id: "versatile-practitioner",
      title: "Versatile Practitioner",
      description: "Complete all three skill challenges.",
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