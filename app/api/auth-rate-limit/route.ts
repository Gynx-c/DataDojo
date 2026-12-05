import { z } from "zod";
import { enforceIpAuthLimit, IpRateLimitError } from "@/lib/server/progress-rate-limit";

export const runtime = "nodejs";

const authActionSchema = z.object({
  action: z.enum(["login", "signup", "password-reset"]),
}).strict();

export async function POST(request: Request) {
  const contentLength = request.headers.get("content-length");
  if (contentLength && Number(contentLength) > 1024) {
    return Response.json({ error: "Invalid auth request." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid auth request." }, { status: 400 });
  }

  const payload = authActionSchema.safeParse(body);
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
