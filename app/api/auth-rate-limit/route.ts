import { z } from "zod";
import { enforceIpAuthLimit, IpRateLimitError } from "@/lib/server/progress-rate-limit";

export const runtime = "nodejs";

const authActionSchema = z.object({
  action: z.enum(["login", "signup", "password-reset"]),
}).strict();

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
      void reader.cancel().catch((error) => {
        console.error("Could not cancel oversized auth request body.", error);
      });
      return { tooLarge: true as const };
    }
    body += decoder.decode(value, { stream: true });
  }
}

export async function POST(request: Request) {
  const contentLength = request.headers.get("content-length");
  if (contentLength && Number(contentLength) > 1024) {
    return Response.json({ error: "Auth request body is too large." }, { status: 413 });
  }

  let body: Awaited<ReturnType<typeof readLimitedBody>>;
  try {
    body = await readLimitedBody(request, 1024);
  } catch {
    return Response.json({ error: "Invalid auth request." }, { status: 400 });
  }
  if ("tooLarge" in body) {
    return Response.json({ error: "Auth request body is too large." }, { status: 413 });
  }

  let parsedBody: unknown;
  try {
    parsedBody = JSON.parse(body.body);
  } catch {
    return Response.json({ error: "Invalid auth request." }, { status: 400 });
  }

  const payload = authActionSchema.safeParse(parsedBody);
  if (!payload.success) {
    return Response.json({ error: "Invalid auth request." }, { status: 400 });
  }

  try {
    await enforceIpAuthLimit(request);
    return Response.json({ ok: true });
  } catch (error) {
    if (error instanceof IpRateLimitError && error.retryAfterSeconds !== null) {
      return Response.json(
        { error: "Too many attempts. Please try again later." },
        { status: 429, headers: { "Retry-After": String(error.retryAfterSeconds) } },
      );
    }
    console.error("Auth IP rate limiting is unavailable.", error);
    return Response.json({ error: "The auth service is temporarily unavailable." }, { status: 503 });
  }
}
