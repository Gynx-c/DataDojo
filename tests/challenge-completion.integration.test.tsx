// @vitest-environment jsdom

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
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
  isSupabaseConfigured: vi.fn(() => false),
  saveChallengeResult: vi.fn(),
}));

const challenge = challenges.find(({ id }) => id === "sales-cleanup");

beforeEach(() => {
  window.localStorage.clear();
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
});
