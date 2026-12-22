// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { getTrackLevelQuestions } from "@/lib/content";
import { getLocalUnseenQuestionIds, QUIZ_HISTORY_STORAGE_KEY } from "@/lib/progressive-quizzes";

afterEach(() => {
  window.localStorage.clear();
});

describe("getLocalUnseenQuestionIds", () => {
  it("excludes questions already answered for the same track and level", () => {
    const candidates = getTrackLevelQuestions("sql", "beginner").slice(0, 3);
    window.localStorage.setItem(
      QUIZ_HISTORY_STORAGE_KEY,
      JSON.stringify([
        {
          quiz_id: candidates[0].id,
          track: "sql",
          level: "beginner",
          score: 1,
          completed_at: "2026-01-01T00:00:00.000Z",
        },
        {
          quiz_id: candidates[1].id,
          track: "sql",
          level: "intermediate",
          score: 1,
          completed_at: "2026-01-01T00:00:00.000Z",
        },
      ]),
    );

    expect(getLocalUnseenQuestionIds("sql", "beginner", candidates)).toEqual([
      candidates[1].id,
      candidates[2].id,
    ]);
  });
});
