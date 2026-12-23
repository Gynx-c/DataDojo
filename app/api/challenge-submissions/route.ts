import {
  challengeSubmissionRequestSchema,
  resolveChallengeSubmission,
} from "@/lib/challenge-submissions";
import {
  enforceIpWriteLimit,
  IpRateLimitError,
} from "@/lib/server/progress-rate-limit";
import { authenticateProgressRequest } from "@/lib/server/progress-supabase";
import { readLimitedBody } from "@/lib/server/read-limited-body";

export const runtime = "nodejs";

// Code answers can be up to 20,000 characters; allow room for JSON framing.
const MAX_BODY_BYTES = 32_768;

function isMissingSubmissionStore(error: unknown): boolean {
  const message =
    typeof error === "object" && error !== null && "message" in error
      ? String((error as { message: unknown }).message).toLowerCase()
      : "";
  return (
    message.includes("challenge_submissions") ||
    message.includes("submit_challenge_attempt") ||
    message.includes("schema cache")
  );
}

export async function POST(request: Request) {
  try {
    await enforceIpWriteLimit(request);
  } catch (error) {
    if (error instanceof IpRateLimitError && error.retryAfterSeconds !== null) {
      return Response.json(
        { error: "Too many submissions. Please try again later." },
        {
          status: 429,
          headers: { "Retry-After": String(error.retryAfterSeconds) },
        },
      );
    }
    console.error("Challenge submission IP rate limiting is unavailable.", error);
    return Response.json(
      { error: "Challenge submissions are temporarily unavailable." },
      { status: 503 },
    );
  }

  const contentLength = request.headers.get("content-length");
  if (contentLength && Number(contentLength) > MAX_BODY_BYTES) {
    return Response.json(
      { error: "Your submission is too large." },
      { status: 413 },
    );
  }

  let body: Awaited<ReturnType<typeof readLimitedBody>>;
  try {
    body = await readLimitedBody(request, MAX_BODY_BYTES);
  } catch {
    return Response.json(
      { error: "We couldn’t read your submission. Please try again." },
      { status: 400 },
    );
  }
  if ("tooLarge" in body) {
    return Response.json(
      { error: "Your submission is too large." },
      { status: 413 },
    );
  }

  let parsedBody: unknown;
  try {
    parsedBody = JSON.parse(body.body);
  } catch {
    return Response.json(
      { error: "Request body must be valid JSON." },
      { status: 400 },
    );
  }

  const payload = challengeSubmissionRequestSchema.safeParse(parsedBody);
  if (!payload.success) {
    return Response.json(
      { error: "Write your answer before submitting, and keep it under 20,000 characters." },
      { status: 400 },
    );
  }

  const challenge = resolveChallengeSubmission(
    payload.data.challengeId,
    payload.data.submissionKind,
  );
  if (!challenge) {
    return Response.json(
      { error: "That challenge submission isn’t recognised." },
      { status: 400 },
    );
  }

  let account: Awaited<ReturnType<typeof authenticateProgressRequest>>;
  try {
    account = await authenticateProgressRequest(request);
  } catch (error) {
    console.error("Could not authenticate challenge submission.", error);
    return Response.json(
      { error: "Challenge submissions are temporarily unavailable." },
      { status: 503 },
    );
  }
  if (!account) {
    return Response.json(
      { error: "Sign in to save your challenge submission." },
      { status: 401 },
    );
  }

  try {
    const { data, error } = await account.client.rpc(
      "submit_challenge_attempt",
      {
        p_user_id: account.userId,
        p_challenge_id: challenge.id,
        p_challenge_version: challenge.version,
        p_submission_kind: challenge.submissionKind,
        p_submitted_answer: payload.data.submittedAnswer,
        p_submission_payload: payload.data.submissionPayload,
        // Stage 2 captures the attempt; automated checking lands in
        // Stage 3, so every captured attempt starts as pending.
        p_evaluation_mode: "automated",
        p_idempotency_key: payload.data.idempotencyKey,
      },
    );
    if (error) throw error;

    const submission =
      typeof data === "object" && data !== null && !Array.isArray(data)
        ? (data as Record<string, unknown>)
        : null;
    if (!submission) {
      throw new Error("Submission store returned no attempt.");
    }
    const alreadyExisted = submission.already_existed === true;
    const record = { ...submission };
    delete record.already_existed;
    return Response.json(
      { ok: true, submission: record, alreadyExisted },
      { status: alreadyExisted ? 200 : 201 },
    );
  } catch (error) {
    if (isMissingSubmissionStore(error)) {
      console.error(
        "Challenge submissions table/RPC is missing; run supabase/challenge_submissions.sql.",
        error,
      );
      return Response.json(
        {
          error:
            "Challenge submissions aren’t set up yet. Your checklist progress still works.",
        },
        { status: 503 },
      );
    }
    const message =
      typeof error === "object" && error !== null && "message" in error
        ? String((error as { message: unknown }).message)
        : "";
    if (message.toLowerCase().includes("rate limit")) {
      return Response.json(
        { error: "The account write limit has been reached. Please try again later." },
        { status: 429 },
      );
    }
    console.error("Could not save challenge submission.", error);
    return Response.json(
      { error: "We couldn’t save your submission. Please try again." },
      { status: 500 },
    );
  }
}
