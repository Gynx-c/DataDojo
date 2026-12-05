import "server-only";

import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

export class IpRateLimitError extends Error {
  constructor(readonly retryAfterSeconds: number | null = null) {
    super("Progress IP rate limiting could not be completed.");
  }
}

type Limiters = {
  perMinute: Ratelimit;
  perHour: Ratelimit;
};

let limiters: Limiters | undefined;
let authLimiters: Limiters | undefined;

function getLimiters(): Limiters {
  if (limiters) return limiters;

  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw new IpRateLimitError();

  const redis = new Redis({ url, token });
  limiters = {
    perMinute: new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(120, "1 m"),
      analytics: false,
      prefix: "datadojo:progress:ip:minute",
    }),
    perHour: new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(600, "1 h"),
      analytics: false,
      prefix: "datadojo:progress:ip:hour",
    }),
  };
  return limiters;
}

function getAuthLimiters(): Limiters {
  if (authLimiters) return authLimiters;

  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw new IpRateLimitError();

  const redis = new Redis({ url, token });
  authLimiters = {
    perMinute: new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(10, "1 m"),
      analytics: false,
      prefix: "datadojo:auth:ip:minute",
    }),
    perHour: new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(30, "1 h"),
      analytics: false,
      prefix: "datadojo:auth:ip:hour",
    }),
  };
  return authLimiters;
}

function getClientIp(request: Request): string {
  let forwardedIp: string | null = null;
  if (process.env.NETLIFY) {
    forwardedIp = request.headers.get("x-nf-client-connection-ip");
  } else if (process.env.VERCEL) {
    forwardedIp = request.headers.get("x-vercel-forwarded-for") ?? request.headers.get("x-forwarded-for");
  } else if (process.env.NODE_ENV !== "production") {
    forwardedIp = request.headers.get("x-forwarded-for") ?? "127.0.0.1";
  }

  const ip = forwardedIp?.split(",")[0]?.trim();
  if (!ip || !isIP(ip)) throw new IpRateLimitError();
  return ip;
}

function hashIp(ip: string, secret: string): string {
  return createHmac("sha256", secret).update(ip).digest("hex");
}

export async function enforceIpWriteLimit(request: Request) {
  let configuredLimiters: Limiters;
  let ipKey: string;
  try {
    configuredLimiters = getLimiters();
    ipKey = hashIp(getClientIp(request), process.env.UPSTASH_REDIS_REST_TOKEN ?? "");
  } catch (error) {
    if (error instanceof IpRateLimitError) throw error;
    throw new IpRateLimitError();
  }

  for (const limiter of [configuredLimiters.perMinute, configuredLimiters.perHour]) {
    let result: Awaited<ReturnType<typeof limiter.limit>>;
    try {
      result = await limiter.limit(ipKey);
    } catch {
      throw new IpRateLimitError();
    }
    if (!result.success) {
      throw new IpRateLimitError(Math.max(1, Math.ceil((result.reset - Date.now()) / 1000)));
    }
  }

}

export async function enforceIpAuthLimit(request: Request) {
  let configuredLimiters: Limiters;
  let ipKey: string;
  try {
    configuredLimiters = getAuthLimiters();
    ipKey = hashIp(getClientIp(request), process.env.UPSTASH_REDIS_REST_TOKEN ?? "");
  } catch (error) {
    if (error instanceof IpRateLimitError) throw error;
    throw new IpRateLimitError();
  }

  for (const limiter of [configuredLimiters.perMinute, configuredLimiters.perHour]) {
    let result: Awaited<ReturnType<typeof limiter.limit>>;
    try {
      result = await limiter.limit(ipKey);
    } catch {
      throw new IpRateLimitError();
    }
    if (!result.success) {
      throw new IpRateLimitError(Math.max(1, Math.ceil((result.reset - Date.now()) / 1000)));
    }
  }
}
