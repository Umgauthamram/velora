import { eq, sql } from "drizzle-orm";
import crypto from "node:crypto";
import { auth } from "../../auth.ts";
import { getDb } from "../db/index.ts";
import { users } from "../db/schema.ts";
import { assertServerContext } from "../env.ts";
import { getRedis, redisKey } from "../redis/client.ts";

export const SESSION_TTL_SECONDS = 24 * 60 * 60; // 24 hours

interface StoredSession {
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

export type ActiveSessionResult =
  | {
      ok: true;
      sessionId: string;
      user: typeof users.$inferSelect;
    }
  | {
      ok: false;
      reason:
        | "UNAUTHENTICATED"
        | "REVOKED"
        | "SUSPENDED"
        | "SERVICE_UNAVAILABLE";
      message: string;
    };

export async function requireActiveSession(): Promise<ActiveSessionResult> {
  assertServerContext("Session verification");
  const session = await auth();
  const sessionUser = session?.user as
    | { id?: string; sessionId?: string; sessionVersion?: number }
    | undefined;

  if (!sessionUser?.id || !sessionUser?.sessionId) {
    return {
      ok: false,
      reason: "UNAUTHENTICATED",
      message: "Sign in again to continue.",
    };
  }

  let storedRaw: string | StoredSession | null = null;
  try {
    const redis = getRedis();
    storedRaw = await redis.get<string | StoredSession>(
      redisKey("session", sessionUser.sessionId)
    );
  } catch {
    return {
      ok: false,
      reason: "SERVICE_UNAVAILABLE",
      message: "Session service is temporarily unavailable. Please retry.",
    };
  }

  if (!storedRaw) {
    return {
      ok: false,
      reason: "REVOKED",
      message: "Sign in again to continue.",
    };
  }

  let stored: StoredSession;
  try {
    stored =
      typeof storedRaw === "string"
        ? (JSON.parse(storedRaw) as StoredSession)
        : storedRaw;
  } catch {
    return {
      ok: false,
      reason: "REVOKED",
      message: "Sign in again to continue.",
    };
  }

  if (stored.userId !== sessionUser.id) {
    return {
      ok: false,
      reason: "REVOKED",
      message: "Sign in again to continue.",
    };
  }

  const db = getDb();
  const [freshUser] = await db
    .select()
    .from(users)
    .where(eq(users.id, sessionUser.id))
    .limit(1);

  if (!freshUser || freshUser.status === "suspended") {
    return {
      ok: false,
      reason: "SUSPENDED",
      message: "This account cannot access the workspace.",
    };
  }

  if (freshUser.sessionVersion !== stored.sessionVersion) {
    try {
      await revokeRedisSession(sessionUser.sessionId);
    } catch {
      // Ignore cleanup failure; session is already rejected.
    }
    return {
      ok: false,
      reason: "REVOKED",
      message: "Your session has ended. Sign in again to continue.",
    };
  }

  return {
    ok: true,
    sessionId: sessionUser.sessionId,
    user: freshUser,
  };
}

export function assertSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) {
    return true; // Same-origin non-browser or server calls without Origin header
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
