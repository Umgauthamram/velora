import { Redis } from "@upstash/redis";
import { assertServerContext, requireEnv } from "../env.ts";

let redisInstance: Redis | null = null;

const REDIS_PREFIX =
  process.env.NODE_ENV === "production" ? "velora:prod" : "velora:dev";

export function redisKey(...parts: string[]): string {
  return [REDIS_PREFIX, ...parts].join(":");
}

export function getRedis(): Redis {
  assertServerContext("Redis client");

  if (!redisInstance) {
    const { UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN } = requireEnv([
      "UPSTASH_REDIS_REST_URL",
      "UPSTASH_REDIS_REST_TOKEN",
    ]);

    redisInstance = new Redis({
      url: UPSTASH_REDIS_REST_URL,
      token: UPSTASH_REDIS_REST_TOKEN,
    });
  }

  return redisInstance;
}
