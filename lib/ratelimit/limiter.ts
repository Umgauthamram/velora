import { Ratelimit } from "@upstash/ratelimit";
import { getRedis, redisKey } from "../redis/client.ts";

let readLimiter: Ratelimit | null = null;
let writeLimiter: Ratelimit | null = null;
let genLimiter: Ratelimit | null = null;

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

  return { readLimiter, writeLimiter, genLimiter };
}

export type RateLimitOutcome =
  | { ok: true }
  | { ok: false; status: number; code: string; message: string; retryAfterSeconds?: number };

export async function checkRateLimit(
  kind: "read" | "write" | "generation",
  identifier: string
): Promise<RateLimitOutcome> {
  try {
    const limiters = getLimiters();
    const limiter =
      kind === "read"
        ? limiters.readLimiter
        : kind === "write"
          ? limiters.writeLimiter
          : limiters.genLimiter;

    const result = await limiter.limit(identifier);

    // Check timeout/reason explicitly: block generation if rate check timed out.
    if (result.reason === "timeout") {
      if (kind === "generation") {
        return {
          ok: false,
          status: 503,
          code: "GEN_002",
          message: "Generation rate check timed out. Please try again.",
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
    // Fail closed on paid/generation traffic when Redis/rate-limit is uncertain.
    if (kind === "generation") {
      return {
        ok: false,
        status: 503,
        code: "GEN_002",
        message: "Generation is temporarily unavailable.",
      };
    }
    return { ok: true };
  }
}
