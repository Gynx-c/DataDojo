// @vitest-environment jsdom

import { beforeEach, describe, expect, it } from "vitest";
import { challenges } from "@/lib/challenges";
import {
  getGuestChallengeSubmissions,
  parseGuestChallengeSubmissions,
  recordGuestChallengeSubmission,
  resolveChallengeSubmission,
} from "@/lib/challenge-submissions";

const sqlChallenge = challenges.find((item) => item.id === "sales-cleanup")!;

beforeEach(() => {
  window.localStorage.clear();
});

describe("challenge submission specs", () => {
  it("every challenge declares what kind of answer it captures", () => {
    for (const challenge of challenges) {
      expect(challenge.version).toBeGreaterThanOrEqual(1);
      expect(challenge.submissionKind).toBeTruthy();
      expect(challenge.submissionPrompt.length).toBeGreaterThan(20);
      expect(
        resolveChallengeSubmission(challenge.id, challenge.submissionKind),
      ).toBe(challenge);
    }
  });

  it("rejects unknown challenges and mismatched kinds", () => {
    expect(resolveChallengeSubmission("nope", "sql")).toBeNull();
    expect(resolveChallengeSubmission(sqlChallenge.id, "python")).toBeNull();
  });
});

describe("guest challenge submissions", () => {
  it("stores attempts locally with increasing attempt numbers", () => {
    const first = recordGuestChallengeSubmission(
      sqlChallenge,
      "SELECT region FROM sales;",
      [true, false, false, false],
    );
    const second = recordGuestChallengeSubmission(
      sqlChallenge,
      "SELECT region, SUM(amount) FROM sales GROUP BY region;",
      [true, true, true, true],
    );

    expect(first.attempt_number).toBe(1);
    expect(second.attempt_number).toBe(2);
    expect(second.evaluation_status).toBe("pending");

    const stored = getGuestChallengeSubmissions(sqlChallenge.id);
    expect(stored).toHaveLength(2);
    expect(stored[1].submitted_answer).toContain("SUM(amount)");
    // Guest attempts for one challenge never leak into another.
    expect(getGuestChallengeSubmissions("data-cleaning-triage")).toHaveLength(0);
  });

  it("drops malformed stored attempts instead of crashing", () => {
    expect(parseGuestChallengeSubmissions("not json", sqlChallenge.id)).toEqual([]);
    expect(
      parseGuestChallengeSubmissions(
        JSON.stringify([
          { challenge_id: "other", id: "x", attempt_number: 1, submitted_answer: "a", submitted_at: "t", evaluation_status: "pending" },
          { challenge_id: sqlChallenge.id, id: "y", attempt_number: "one" },
          null,
        ]),
        sqlChallenge.id,
      ),
    ).toEqual([]);
  });
});
