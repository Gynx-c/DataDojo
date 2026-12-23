import { z } from "zod";
import { challenges, type Challenge, type ChallengeSubmissionKind } from "@/lib/challenges";

export const MAX_SUBMITTED_ANSWER_LENGTH = 20_000;
export const GUEST_CHALLENGE_SUBMISSIONS_STORAGE_PREFIX =
  "datadojo-challenge-submissions";
const MAX_GUEST_ATTEMPTS_PER_CHALLENGE = 50;

export type ChallengeEvaluationMode = "automated" | "self_assessed";
export type ChallengeEvaluationStatus = "pending" | "passed" | "failed";

export type ChallengeFeedbackDetail = {
  check_id: string;
  label: string;
  passed: boolean;
  message: string;
};

export type ChallengeSubmissionRecord = {
  id: string;
  challenge_id: string;
  challenge_version: number;
  attempt_number: number;
  submission_kind: ChallengeSubmissionKind;
  submitted_answer: string;
  submission_payload: { checkedSteps?: boolean[] };
  evaluation_mode: ChallengeEvaluationMode;
  evaluation_status: ChallengeEvaluationStatus;
  score: number | null;
  checks_passed: number | null;
  checks_total: number | null;
  feedback: string | null;
  feedback_details: ChallengeFeedbackDetail[];
  evaluator: string | null;
  evaluator_version: number | null;
  submitted_at: string;
  evaluated_at: string | null;
};

export const challengeSubmissionRequestSchema = z
  .object({
    challengeId: z.string().min(1).max(100),
    submissionKind: z.enum([
      "sql",
      "python",
      "dax",
      "formula",
      "free_text",
      "checklist",
    ]),
    submittedAnswer: z
      .string()
      .trim()
      .min(1)
      .max(MAX_SUBMITTED_ANSWER_LENGTH),
    submissionPayload: z
      .object({
        checkedSteps: z.array(z.boolean()).max(20).optional(),
      })
      .strict()
      .optional()
      .default({}),
    idempotencyKey: z.string().uuid(),
  })
  .strict();

export type ChallengeSubmissionRequest = z.infer<
  typeof challengeSubmissionRequestSchema
>;

/**
 * Resolve a submission request against the published challenge list.
 * Returns the challenge only when the ID exists and the submitted kind is
 * the kind that challenge asks for; anything else is rejected by the API.
 */
export function resolveChallengeSubmission(
  challengeId: string,
  submissionKind: ChallengeSubmissionKind,
): Challenge | null {
  const challenge = challenges.find((item) => item.id === challengeId);
  if (!challenge || challenge.submissionKind !== submissionKind) return null;
  return challenge;
}

function guestStorageKey(challengeId: string) {
  return `${GUEST_CHALLENGE_SUBMISSIONS_STORAGE_PREFIX}-${challengeId}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Parse guest attempts from storage, dropping anything malformed. */
export function parseGuestChallengeSubmissions(
  raw: string | null,
  challengeId: string,
): ChallengeSubmissionRecord[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is ChallengeSubmissionRecord => {
      if (!isRecord(item)) return false;
      return (
        item.challenge_id === challengeId &&
        typeof item.id === "string" &&
        typeof item.attempt_number === "number" &&
        typeof item.submitted_answer === "string" &&
        typeof item.submitted_at === "string" &&
        (item.evaluation_status === "pending" ||
          item.evaluation_status === "passed" ||
          item.evaluation_status === "failed")
      );
    });
  } catch {
    return [];
  }
}

export function getGuestChallengeSubmissions(
  challengeId: string,
): ChallengeSubmissionRecord[] {
  try {
    return parseGuestChallengeSubmissions(
      window.localStorage.getItem(guestStorageKey(challengeId)),
      challengeId,
    );
  } catch {
    return [];
  }
}

/**
 * Save a guest attempt in this browser only. Guest attempts are never
 * uploaded automatically; signing in is how attempts reach an account.
 */
export function recordGuestChallengeSubmission(
  challenge: Challenge,
  submittedAnswer: string,
  checkedSteps: boolean[],
): ChallengeSubmissionRecord {
  const existing = getGuestChallengeSubmissions(challenge.id);
  const attemptNumber =
    existing.reduce(
      (highest, item) => Math.max(highest, item.attempt_number),
      0,
    ) + 1;
  const record: ChallengeSubmissionRecord = {
    id:
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `guest-${Date.now()}-${attemptNumber}`,
    challenge_id: challenge.id,
    challenge_version: challenge.version,
    attempt_number: attemptNumber,
    submission_kind: challenge.submissionKind,
    submitted_answer: submittedAnswer.trim().slice(0, MAX_SUBMITTED_ANSWER_LENGTH),
    submission_payload: { checkedSteps },
    evaluation_mode: "automated",
    evaluation_status: "pending",
    score: null,
    checks_passed: null,
    checks_total: null,
    feedback: null,
    feedback_details: [],
    evaluator: null,
    evaluator_version: null,
    submitted_at: new Date().toISOString(),
    evaluated_at: null,
  };

  try {
    const next = [...existing, record].slice(
      -MAX_GUEST_ATTEMPTS_PER_CHALLENGE,
    );
    window.localStorage.setItem(
      guestStorageKey(challenge.id),
      JSON.stringify(next),
    );
  } catch {
    // The attempt still shows for this visit if storage is unavailable.
  }
  return record;
}
