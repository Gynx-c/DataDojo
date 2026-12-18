// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { QuizQuestionDetail } from "@/components/quiz-question-detail";
import type { QuizQuestion } from "@/lib/content";

vi.mock("next/link", () => ({ default: "a" }));
vi.mock("@/components/back-button", () => ({ BackButton: () => null }));
vi.mock("@/components/bookmark-button", () => ({ BookmarkButton: () => null }));

afterEach(cleanup);

const commonProps = {
  track: "sql" as const,
  level: "beginner" as const,
  trackLabel: "SQL",
  levelLabel: "Beginner",
  questionId: "question-1",
};

describe("QuizQuestionDetail scoring", () => {
  it("accepts a trimmed, case-insensitive fill-in answer", () => {
    const question: QuizQuestion = {
      id: commonProps.questionId,
      prompt: "Enter the SQL keyword.",
      type: "fill-in-the-blank",
      answer: "JOIN",
      explanation: "JOIN combines related rows.",
    };

    render(<QuizQuestionDetail {...commonProps} question={question} />);
    fireEvent.change(screen.getByRole("textbox"), { target: { value: " join " } });
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));

    expect(screen.getByRole("heading", { name: "Correct" })).toBeTruthy();
  });

  it("requires every correct multi-select option and no incorrect options", () => {
    const question: QuizQuestion = {
      id: commonProps.questionId,
      prompt: "Select the join types.",
      type: "multi-select",
      options: ["INNER", "LEFT", "UPDATE"],
      answer: ["INNER", "LEFT"],
      explanation: "INNER and LEFT are join types.",
    };

    render(<QuizQuestionDetail {...commonProps} question={question} />);
    fireEvent.click(screen.getByLabelText("INNER"));
    fireEvent.click(screen.getByLabelText("UPDATE"));
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));

    expect(screen.getByRole("heading", { name: "Not quite" })).toBeTruthy();
  });
});
