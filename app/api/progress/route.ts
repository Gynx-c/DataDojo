import { z } from "zod";
import { challenges } from "@/lib/challenges";
import { getTrackLevelQuestions, levelSchema, trackSchema, type QuizQuestion } from "@/lib/content";
import { isLearningPathMilestone } from "@/lib/learning-path-milestones";
import { enforceIpWriteLimit, IpRateLimitError } from "@/lib/server/progress-rate-limit";
import { authenticateProgressRequest } from "@/lib/server/progress-supabase";
import { learningTopics } from "@/lib/topic-content";

const challengeIds = new Set(challenges.map((challenge) => challenge.id));

function getPublishedQuestionSet(track: string, tier: string, questionId: string) {
  const standardQuestions = getTrackLevelQuestions(track, tier);
  if (standardQuestions.some((question) => question.id === questionId)) return standardQuestions;
  return learningTopics.find((item) =>
    item.track === track &&
    item.level === tier &&
    item.questions.some((question) => question.id === questionId),
  )?.questions;
}

function isCorrectAnswer(question: QuizQuestion, chosenAnswer: string | string[]) {
  const expected = Array.isArray(question.answer) ? question.answer : [question.answer];
  const provided = Array.isArray(chosenAnswer) ? chosenAnswer : [chosenAnswer];
  return expected.length === provided.length &&
    expected.every((value) => provided.some((entry) => entry.trim().toLowerCase() === value.trim().toLowerCase()));
}

const writeSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("record-question-answer"),
    track: trackSchema,
    tier: levelSchema,
    questionId: z.string().min(1).max(100),
    chosenAnswer: z.union([
      z.string().max(2000),
      z.array(z.string().max(500)).max(20),
    ]),
  }).strict(),
  z.object({
    action: z.literal("save-quiz-result"),
    track: trackSchema,
    level: levelSchema,
    questionIds: z.array(z.string().min(1).max(100)).min(1).max(12)
      .refine((ids) => new Set(ids).size === ids.length),
  }).strict(),
  z.object({
    action: z.literal("save-challenge-result"),
    challengeId: z.string().refine((id) => challengeIds.has(id)),
  }).strict(),
  z.object({
    action: z.literal("reset-quiz-progress"),
    track: trackSchema.nullable(),
  }).strict(),
  z.object({
    action: z.literal("set-learning-path-progress"),
    track: trackSchema,
    milestoneId: z.string().min(1).max(100),
    completed: z.boolean(),
  }).refine((value) => isLearningPathMilestone(value.track, value.milestoneId)).strict(),
]).superRefine((payload, context) => {
  if (payload.action === "record-question-answer") {
    if (!getPublishedQuestionSet(payload.track, payload.tier, payload.questionId)) {
      context.addIssue({
        code: "custom",
        path: ["questionId"],
        message: "Question ID must match a published quiz.",
      });
    }
    return;
  }
  if (payload.action !== "save-quiz-result") return;
  const questionSets = [
    getTrackLevelQuestions(payload.track, payload.level),
    ...learningTopics
      .filter((item) => item.track === payload.track && item.level === payload.level)
      .map((item) => item.questions),
  ];
  const isPublishedSet = questionSets.some((questions) =>
    payload.questionIds.length === questions.length &&
    payload.questionIds.every((id) => questions.some((question) => question.id === id)),
  );
  if (!isPublishedSet) {
    context.addIssue({
      code: "custom",
      path: ["questionIds"],
      message: "Question IDs must belong to one published quiz.",
    });
  }
});

async function readLimitedBody(request: Request, maxBytes: number) {
  const reader = request.body?.getReader();
  if (!reader) return { body: "" };

  const decoder = new TextDecoder();
  let body = "";
  let byteLength = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) return { body: body + decoder.decode() };
    byteLength += value.byteLength;
    if (byteLength > maxBytes) {
      await reader.cancel();
      return { tooLarge: true as const };
    }
    body += decoder.decode(value, { stream: true });
  }
}

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    await enforceIpWriteLimit(request);
  } catch (error) {
    if (error instanceof IpRateLimitError) {
      if (error.retryAfterSeconds !== null) {
        return Response.json(
          { error: "Too many progress requests. Please try again later." },
          { status: 429, headers: { "Retry-After": String(error.retryAfterSeconds) } },
        );
      }
      console.error("Progress IP rate limiting is unavailable.", error);
      return Response.json({ error: "Progress saving is temporarily unavailable." }, { status: 503 });
    }
    console.error("Progress IP rate limiting failed.", error);
    return Response.json({ error: "Progress saving is temporarily unavailable." }, { status: 503 });
  }

  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader && Number(contentLengthHeader) > 4096) {
    return Response.json({ error: "Request body is too large." }, { status: 413 });
  }

  let body: Awaited<ReturnType<typeof readLimitedBody>>;
  try {
    body = await readLimitedBody(request, 4096);
  } catch {
    return Response.json({ error: "We couldn’t read your request. Please try again." }, { status: 400 });
  }
  if ("tooLarge" in body) {
    return Response.json({ error: "Request body is too large." }, { status: 413 });
  }

  let parsedBody: unknown;
  try {
    parsedBody = JSON.parse(body.body);
  } catch {
    return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const payload = writeSchema.safeParse(parsedBody);
  if (!payload.success) {
    return Response.json({ error: "Invalid progress request." }, { status: 400 });
  }

  let account: Awaited<ReturnType<typeof authenticateProgressRequest>>;
  try {
    account = await authenticateProgressRequest(request);
  } catch (error) {
    console.error("Could not authenticate progress request.", error);
    return Response.json({ error: "Account progress is temporarily unavailable." }, { status: 503 });
  }
  if (!account) {
    return Response.json({ error: "Sign in to save your progress." }, { status: 401 });
  }

  try {
    const { client, userId } = account;
    let result: unknown = null;
    switch (payload.data.action) {
      case "record-question-answer": {
        const { track, tier, questionId, chosenAnswer } = payload.data;
        const questionSet = getPublishedQuestionSet(track, tier, questionId);
        const question = questionSet?.find((item) => item.id === questionId);
        if (!questionSet || !question) {
          return Response.json({ error: "Invalid progress request." }, { status: 400 });
        }
        const { data, error } = await client.rpc("record_quiz_answer", {
          p_user_id: userId,
          p_track: track,
          p_tier: tier,
          p_quiz_id: questionId,
          p_score: isCorrectAnswer(question, chosenAnswer) ? 1 : 0,
          p_tier_question_count: questionSet.length,
          p_chosen_answer: chosenAnswer,
        });
        if (error) throw error;
        result = Array.isArray(data) ? data[0] : data;
        break;
      }
      case "save-quiz-result": {
        const { data, error } = await client.rpc("record_quiz_result", {
          p_user_id: userId,
          p_track: payload.data.track,
          p_tier: payload.data.level,
          p_question_ids: payload.data.questionIds,
        });
        if (error) throw error;
        result = Array.isArray(data) ? data[0] : data;
        break;
      }
      case "save-challenge-result": {
        const { error } = await client.from("challenge_results").upsert({
          user_id: userId,
          challenge_id: payload.data.challengeId,
        }, { onConflict: "user_id,challenge_id", ignoreDuplicates: true });
        if (error) throw error;
        break;
      }
      case "reset-quiz-progress": {
        const { error } = await client.rpc("reset_quiz_progress", { p_user_id: userId, p_track: payload.data.track });
        if (error) throw error;
        break;
      }
      case "set-learning-path-progress": {
        const { error } = await client.from("learning_path_progress").upsert({
          user_id: userId,
          track: payload.data.track,
          milestone_id: payload.data.milestoneId,
          completed: payload.data.completed,
          updated_at: new Date().toISOString(),
        }, { onConflict: "user_id,track,milestone_id" });
        if (error) throw error;
        break;
      }
    }

    return Response.json({ ok: true, result });
  } catch (error) {
    console.error("Could not save account progress.", error);
    const errorMessage = error instanceof Error
      ? error.message
      : typeof error === "object" && error !== null && "message" in error && typeof error.message === "string"
        ? error.message
        : "";
    if (errorMessage.toLowerCase().includes("rate limit")) {
      return Response.json({ error: "The account write limit has been reached. Please try again later." }, { status: 429 });
    }
    return Response.json({ error: "We couldn’t save your progress. Please try again." }, { status: 500 });
  }
}
