import { beforeEach, describe, expect, it, vi } from "vitest";
import { challenges } from "@/lib/challenges";
import { getTrackLevelQuestions } from "@/lib/content";

const mocks = vi.hoisted(() => {
  const rpc = vi.fn(async () => ({ data: null, error: null }));
  const upsert = vi.fn(async () => ({ error: null }));
  const from = vi.fn(() => ({ upsert }));
  const client = { rpc, from };
  const account = { client, userId: "authenticated-user" };
  return {
    rpc,
    upsert,
    from,
    enforceIpWriteLimit: vi.fn(async () => undefined),
    authenticateProgressRequest: vi.fn(async () => account as typeof account | null),
    account,
  };
});

vi.mock("server-only", () => ({}));
vi.mock("@/lib/server/progress-rate-limit", () => ({
  enforceIpWriteLimit: mocks.enforceIpWriteLimit,
  IpRateLimitError: class extends Error {},
}));
vi.mock("@/lib/server/progress-supabase", () => ({
  authenticateProgressRequest: mocks.authenticateProgressRequest,
}));

import { POST } from "@/app/api/progress/route";

function requestWithBody(body: unknown, authorization = "Bearer test-access-token") {
  return new Request("https://datadojo-test.invalid/api/progress", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      ...(authorization ? { authorization } : {}),
    },
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.authenticateProgressRequest.mockResolvedValue(mocks.account);
  mocks.enforceIpWriteLimit.mockResolvedValue(undefined);
  mocks.rpc.mockResolvedValue({ data: null, error: null });
  mocks.upsert.mockResolvedValue({ error: null });
});

describe("progress API route", () => {
  it("calculates quiz correctness on the server for the authenticated user", async () => {
    const question = getTrackLevelQuestions("sql", "beginner")[0];
    const response = await POST(requestWithBody({
      action: "record-question-answer",
      track: "sql",
      tier: "beginner",
      questionId: question.id,
      chosenAnswer: question.answer,
    }));

    expect(response.status).toBe(200);
    expect(mocks.rpc).toHaveBeenCalledWith("record_quiz_answer", expect.objectContaining({
      p_user_id: "authenticated-user",
      p_quiz_id: question.id,
      p_score: 1,
    }));
  });

  it("saves a challenge completion against the authenticated user", async () => {
    const challenge = challenges[0];
    const response = await POST(requestWithBody({
      action: "save-challenge-result",
      challengeId: challenge.id,
    }));

    expect(response.status).toBe(200);
    expect(mocks.upsert).toHaveBeenCalledWith({
      user_id: "authenticated-user",
      challenge_id: challenge.id,
    }, { onConflict: "user_id,challenge_id", ignoreDuplicates: true });
  });

  it("rejects requests without an authenticated account", async () => {
    mocks.authenticateProgressRequest.mockResolvedValue(null);
    const response = await POST(requestWithBody({
      action: "save-challenge-result",
      challengeId: challenges[0].id,
    }, ""));

    expect(response.status).toBe(401);
    expect(mocks.upsert).not.toHaveBeenCalled();
  });

  it("rejects a payload that tries to write for a different user", async () => {
    const response = await POST(requestWithBody({
      action: "save-challenge-result",
      challengeId: challenges[0].id,
      user_id: "victim-user",
    }));

    expect(response.status).toBe(400);
    expect(mocks.authenticateProgressRequest).not.toHaveBeenCalled();
    expect(mocks.upsert).not.toHaveBeenCalled();
  });
});
