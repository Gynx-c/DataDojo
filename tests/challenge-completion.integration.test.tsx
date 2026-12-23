// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import ChallengeDetailPage from "@/app/challenges/[id]/page";
import { challenges } from "@/lib/challenges";
import { COMPLETED_CHALLENGES_STORAGE_KEY } from "@/lib/progressive-quizzes";

vi.mock("next/link", () => ({ default: "a" }));
vi.mock("next/navigation", () => ({ useParams: () => ({ id: "sales-cleanup" }) }));
vi.mock("@/components/back-button", () => ({ BackButton: () => null }));
vi.mock("@/lib/progressive-quiz-service", () => ({
  hasSignedInUser: vi.fn(async () => false),
}));
vi.mock("@/lib/supabase", () => ({
  getChallengeResults: vi.fn(async () => []),
  getChallengeSubmissions: vi.fn(async () => []),
  isSupabaseConfigured: vi.fn(() => false),
  saveChallengeResult: vi.fn(),
  submitChallengeSubmission: vi.fn(),
}));

const challenge = challenges.find(({ id }) => id === "sales-cleanup");

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  cleanup();
});

describe("guest challenge completion", () => {
  it("saves completion locally after all steps are checked", async () => {
    if (!challenge) throw new Error("Expected the sales cleanup challenge to exist.");

    render(<ChallengeDetailPage />);
    expect(await screen.findByRole("heading", { name: challenge.title })).toBeTruthy();
    const finishButton = screen.getByRole("button", { name: "Finish challenge" });
    expect(finishButton.hasAttribute("disabled")).toBe(true);

    screen.getAllByRole("checkbox").forEach((checkbox) => fireEvent.click(checkbox));
    expect(finishButton.hasAttribute("disabled")).toBe(false);
    fireEvent.click(finishButton);

    await waitFor(() => {
      const completedIds = JSON.parse(
        window.localStorage.getItem(COMPLETED_CHALLENGES_STORAGE_KEY) ?? "[]",
      ) as string[];
      expect(completedIds).toContain(challenge.id);
    });
    expect(await screen.findByRole("heading", { name: "You’ve completed this challenge." })).toBeTruthy();
  });

  it("captures a guest submission locally and shows it in attempt history", async () => {
    if (!challenge) throw new Error("Expected the sales cleanup challenge to exist.");

    render(<ChallengeDetailPage />);
    expect(await screen.findByRole("heading", { name: challenge.title })).toBeTruthy();

    const answerBox = screen.getByLabelText(/Your SQL/i);
    fireEvent.change(answerBox, {
      target: {
        value: "SELECT region, SUM(amount) AS total_sales FROM sales WHERE amount >= 0 GROUP BY region ORDER BY total_sales DESC;",
      },
    });
    fireEvent.click(screen.getByRole("button", { name: "Submit attempt" }));

    expect(await screen.findByText(/Attempt 1 saved in this browser/i)).toBeTruthy();
    expect(screen.getByText("Attempt 1")).toBeTruthy();
    expect(screen.getByText("Pending check")).toBeTruthy();

    const stored = JSON.parse(
      window.localStorage.getItem(
        `datadojo-challenge-submissions-${challenge.id}`,
      ) ?? "[]",
    ) as Array<{ submitted_answer: string; evaluation_status: string }>;
    expect(stored).toHaveLength(1);
    expect(stored[0].submitted_answer).toContain("SUM(amount)");
    expect(stored[0].evaluation_status).toBe("pending");

    // The checklist completion path still works alongside submissions.
    screen.getAllByRole("checkbox").forEach((checkbox) => fireEvent.click(checkbox));
    fireEvent.click(screen.getByRole("button", { name: "Finish challenge" }));
    expect(await screen.findByRole("heading", { name: "You’ve completed this challenge." })).toBeTruthy();
    expect(screen.getByText("Attempt 1")).toBeTruthy();
  });
});
