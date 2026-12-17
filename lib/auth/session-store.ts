import { eq, sql } from "drizzle-orm";
import crypto from "node:crypto";
import { getDb } from "../db/index.ts";
import { users } from "../db/schema.ts";
import { assertServerContext } from "../env.ts";
import { getRedis, redisKey } from "../redis/client.ts";

export const SESSION_TTL_SECONDS = 24 * 60 * 60; // 24 hours

export interface StoredSession {
  userId: string;
  sessionVersion: number;
}

export async function createRedisSession(params: {
  userId: string;
  sessionVersion: number;
}): Promise<string> {
  assertServerContext("Session creation");
  const sessionId = crypto.randomUUID();
  const redis = getRedis();

  await redis.set(
    redisKey("session", sessionId),
    JSON.stringify({
      userId: params.userId,
      sessionVersion: params.sessionVersion,
    } satisfies StoredSession),
    { ex: SESSION_TTL_SECONDS }
  );

  return sessionId;
}

export async function revokeRedisSession(sessionId: string): Promise<void> {
  assertServerContext("Session revocation");
  if (!sessionId) return;
  const redis = getRedis();
  await redis.del(redisKey("session", sessionId));
}

export async function revokeAllUserSessions(userId: string): Promise<number> {
  assertServerContext("Global session revocation");
  const db = getDb();
  const [updated] = await db
    .update(users)
    .set({
      sessionVersion: sql`${users.sessionVersion} + 1`,
      updatedAt: new Date(),
    })
    .where(eq(users.id, userId))
    .returning({ sessionVersion: users.sessionVersion });

  return updated?.sessionVersion ?? 1;
}

export function assertSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) {
    return true;
  }

  const host = request.headers.get("host");
  const appUrl = process.env.APP_URL?.trim();

  try {
    const originHost = new URL(origin).host;
    if (host && originHost === host) {
      return true;
    }
    if (appUrl && new URL(appUrl).host === originHost) {
      return true;
    }
  } catch {
    return false;
  }

  return false;
}
