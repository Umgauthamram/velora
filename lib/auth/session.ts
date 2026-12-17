import { eq } from "drizzle-orm";
import { auth } from "../../auth.ts";
import { getDb } from "../db/index.ts";
import { users } from "../db/schema.ts";
import { assertServerContext } from "../env.ts";
import { getRedis, redisKey } from "../redis/client.ts";
import {
  assertSameOrigin,
  createRedisSession,
  revokeAllUserSessions,
  revokeRedisSession,
  SESSION_TTL_SECONDS,
  type StoredSession,
} from "./session-store.ts";

export {
  assertSameOrigin,
  createRedisSession,
  revokeAllUserSessions,
  revokeRedisSession,
  SESSION_TTL_SECONDS,
};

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
  let freshUser: typeof users.$inferSelect | undefined;

  const db = getDb();
  try {
    const redis = getRedis();
    const [redisResult, dbRows] = await Promise.all([
      redis.get<string | StoredSession>(
        redisKey("session", sessionUser.sessionId)
      ),
      db.select().from(users).where(eq(users.id, sessionUser.id)).limit(1),
    ]);
    storedRaw = redisResult;
    freshUser = dbRows[0];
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
