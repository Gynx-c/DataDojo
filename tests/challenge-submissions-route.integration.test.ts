import { beforeEach, describe, expect, it, vi } from "vitest";
import { challenges } from "@/lib/challenges";

const mocks = vi.hoisted(() => {
  const rpc = vi.fn();
  const updateEq = vi.fn(() => ({ eq: vi.fn(async () => ({ error: null })) }));
  const from = vi.fn(() => ({
    update: vi.fn(() => ({ eq: updateEq })),
    upsert: vi.fn(async () => ({ error: null })),
  }));
  const client = { rpc, from };
  const account = { client, userId: "authenticated-user" };
  return {
    rpc,
    account,
    enforceIpWriteLimit: vi.fn(async () => undefined),
    authenticateProgressRequest: vi.fn(
      async () => account as typeof account | null,
    ),
  };
});

vi.mock("server-only", () => ({}));
vi.mock("@/lib/server/progress-rate-limit", () => ({
  enforceIpWriteLimit: mocks.enforceIpWriteLimit,
  IpRateLimitError: class extends Error {
    retryAfterSeconds: number | null = null;
  },
}));
vi.mock("@/lib/server/progress-supabase", () => ({
  authenticateProgressRequest: mocks.authenticateProgressRequest,
}));

import { POST } from "@/app/api/challenge-submissions/route";

const sqlChallenge = challenges.find((item) => item.id === "sales-cleanup")!;
const idempotencyKey = "123e4567-e89b-42d3-a456-426614174000";

function requestWithBody(body: unknown) {
  return new Request("https://datadojo-test.invalid/api/challenge-submissions", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: "Bearer test-token",
    },
    body: JSON.stringify(body),
  });
}

function validBody(overrides: Record<string, unknown> = {}) {
  return {
    challengeId: sqlChallenge.id,
    submissionKind: sqlChallenge.submissionKind,
    submittedAnswer: "SELECT region, SUM(amount) AS total_sales FROM sales GROUP BY region;",
    submissionPayload: { checkedSteps: [true, true, false, false] },
    idempotencyKey,
    ...overrides,
  };
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.authenticateProgressRequest.mockResolvedValue(mocks.account);
  mocks.enforceIpWriteLimit.mockResolvedValue(undefined);
  mocks.rpc.mockResolvedValue({
    data: {
      id: "submission-1",
      challenge_id: sqlChallenge.id,
      challenge_version: 1,
      attempt_number: 1,
      submission_kind: "sql",
      submitted_answer: validBody().submittedAnswer,
      evaluation_mode: "automated",
      evaluation_status: "pending",
      submitted_at: "2026-12-23T00:00:00.000Z",
      evaluated_at: null,
      already_existed: false,
    },
    error: null,
  });
});

describe("challenge submissions API route", () => {
  it("stores the attempt and checks it automatically", async () => {
    const response = await POST(requestWithBody(validBody()));

    expect(response.status).toBe(201);
    expect(mocks.rpc).toHaveBeenCalledWith(
      "submit_challenge_attempt",
      expect.objectContaining({
        p_user_id: "authenticated-user",
        p_challenge_id: sqlChallenge.id,
        p_challenge_version: sqlChallenge.version,
        p_submission_kind: "sql",
        p_evaluation_mode: "automated",
        p_idempotency_key: idempotencyKey,
      }),
    );
    const body = await response.json();
    expect(["passed", "failed"]).toContain(body.submission.evaluation_status);
    expect(body.submission.evaluator).toBe("server_sql");
    expect(body.submission).not.toHaveProperty("already_existed");
    expect(body.submission).not.toHaveProperty("user_id");
  });

  it("returns 200 for an idempotent replay instead of a duplicate attempt", async () => {
    mocks.rpc.mockResolvedValue({
      data: { id: "submission-1", attempt_number: 1, already_existed: true },
      error: null,
    });

    const response = await POST(requestWithBody(validBody()));

    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.alreadyExisted).toBe(true);
  });

  it("rejects requests without an authenticated account", async () => {
    mocks.authenticateProgressRequest.mockResolvedValue(null);

    const response = await POST(requestWithBody(validBody()));

    expect(response.status).toBe(401);
    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  it("rejects a payload that tries to write for a different user", async () => {
    const response = await POST(
      requestWithBody(validBody({ user_id: "victim-user" })),
    );

    expect(response.status).toBe(400);
    expect(mocks.authenticateProgressRequest).not.toHaveBeenCalled();
    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  it("rejects a submission kind the challenge does not ask for", async () => {
    const response = await POST(
      requestWithBody(validBody({ submissionKind: "python" })),
    );

    expect(response.status).toBe(400);
    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  it("rejects an unknown challenge and an empty answer", async () => {
    expect(
      (await POST(requestWithBody(validBody({ challengeId: "nope" })))).status,
    ).toBe(400);
    expect(
      (await POST(requestWithBody(validBody({ submittedAnswer: "   " })))).status,
    ).toBe(400);
    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  it("explains when the submissions migration has not been applied yet", async () => {
    mocks.rpc.mockResolvedValue({
      data: null,
      error: {
        message:
          "Could not find the function public.submit_challenge_attempt in the schema cache",
      },
    });

    const response = await POST(requestWithBody(validBody()));

    expect(response.status).toBe(503);
    const body = await response.json();
    expect(body.error).toContain("aren’t set up yet");
  });
});
