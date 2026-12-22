import { describe, expect, it } from "vitest";
import { getAchievements } from "@/lib/achievements";
import type { QuizResult } from "@/lib/supabase";

function makeResult(overrides: Partial<QuizResult> = {}): QuizResult {
  return {
    id: "result-1",
    track: "sql",
    level: "beginner",
    score: 2,
    total_questions: 2,
    completed_at: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
}

describe("getAchievements", () => {
  it("unlocks quiz and challenge achievements at their thresholds", () => {
    const results = [
      makeResult(),
      makeResult({ id: "result-2", track: "excel", score: 1 }),
      makeResult({ id: "result-3", track: "python", score: 0 }),
    ];

    const achievements = getAchievements(results, 3);

    expect(achievements.find(({ id }) => id === "first-quiz")?.unlocked).toBe(true);
    expect(achievements.find(({ id }) => id === "perfect-run")?.progress).toBe(1);
    expect(achievements.find(({ id }) => id === "curious-mind")?.unlocked).toBe(true);
    expect(achievements.find(({ id }) => id === "workflow-builder")?.unlocked).toBe(true);
    expect(achievements.find(({ id }) => id === "versatile-practitioner")?.unlocked).toBe(true);
  });

  it("does not count an empty quiz as a perfect run and honors preserved badges", () => {
    const achievements = getAchievements(
      [makeResult({ total_questions: 0, score: 0 })],
      0,
      ["perfect-run"],
    );

    expect(achievements.find(({ id }) => id === "perfect-run")).toMatchObject({
      progress: 0,
      unlocked: true,
    });
  });
});
