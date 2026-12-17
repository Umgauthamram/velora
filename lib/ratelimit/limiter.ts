import { Ratelimit } from "@upstash/ratelimit";
import { NextResponse } from "next/server";
import { getRedis, redisKey } from "../redis/client.ts";

let readLimiter: Ratelimit | null = null;
let writeLimiter: Ratelimit | null = null;
let genLimiter: Ratelimit | null = null;
let authLimiter: Ratelimit | null = null;
let adminLimiter: Ratelimit | null = null;

function getLimiters() {
  const redis = getRedis();

  if (!readLimiter) {
    readLimiter = new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(120, "1 m"),
      prefix: redisKey("rl", "read"),
    });
  }

  if (!writeLimiter) {
    writeLimiter = new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(30, "1 m"),
      prefix: redisKey("rl", "write"),
    });
  }

  if (!genLimiter) {
    genLimiter = new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(10, "1 m"),
      prefix: redisKey("rl", "gen"),
    });
  }

  if (!authLimiter) {
    authLimiter = new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(10, "1 m"),
      prefix: redisKey("rl", "auth"),
    });
  }

  if (!adminLimiter) {
    adminLimiter = new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(30, "1 m"),
      prefix: redisKey("rl", "admin"),
    });
  }

  return { readLimiter, writeLimiter, genLimiter, authLimiter, adminLimiter };
}

export type RateLimitKind = "read" | "write" | "generation" | "auth" | "admin";

export type RateLimitOutcome =
  | { ok: true }
  | {
      ok: false;
      status: number;
      code: string;
      message: string;
      retryAfterSeconds?: number;
    };

export async function checkRateLimit(
  kind: RateLimitKind,
  identifier: string
): Promise<RateLimitOutcome> {
  const shouldFailClosed = kind === "generation" || kind === "auth";

  try {
    const limiters = getLimiters();
    const limiter =
      kind === "read"
        ? limiters.readLimiter
        : kind === "write"
          ? limiters.writeLimiter
          : kind === "auth"
            ? limiters.authLimiter
            : kind === "admin"
              ? limiters.adminLimiter
              : limiters.genLimiter;

    const result = await limiter.limit(identifier);

    // Check timeout/reason explicitly: block sensitive traffic if rate check timed out.
    if (result.reason === "timeout") {
      if (shouldFailClosed) {
        return {
          ok: false,
          status: 503,
          code: "GEN_002",
          message: "Rate check timed out. Please try again.",
          retryAfterSeconds: 5,
        };
      }
      return { ok: true };
    }

    if (!result.success) {
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((result.reset - Date.now()) / 1000)
      );
      return {
        ok: false,
        status: 429,
        code: "LIMIT_001",
        message: `Please wait ${retryAfterSeconds}s before trying again.`,
        retryAfterSeconds,
      };
    }

    return { ok: true };
  } catch {
    if (shouldFailClosed) {
      return {
        ok: false,
        status: 503,
        code: "GEN_002",
        message: "Service is temporarily unavailable.",
        retryAfterSeconds: 5,
      };
    }
    return { ok: true };
  }
}

export function rateLimitErrorResponse(
  rl: Exclude<RateLimitOutcome, { ok: true }>
) {
  return NextResponse.json(
    {
      ok: false,
      code: rl.code,
      message: rl.message,
      ...(rl.retryAfterSeconds
        ? { retryAfterSeconds: rl.retryAfterSeconds }
        : {}),
    },
    {
      status: rl.status,
      headers: rl.retryAfterSeconds
        ? { "Retry-After": String(rl.retryAfterSeconds) }
        : undefined,
    }
  );
}
