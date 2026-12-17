import { and, eq, ne, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { signOut } from "../../../auth.ts";
import {
  assertSameOrigin,
  requireActiveSession,
  revokeAllUserSessions,
  revokeRedisSession,
} from "../../../lib/auth/session.ts";
import { getDb } from "../../../lib/db/index.ts";
import { users } from "../../../lib/db/schema.ts";
import {
  checkRateLimit,
  rateLimitErrorResponse,
} from "../../../lib/ratelimit/limiter.ts";

export async function PATCH(request: Request) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json(
      { ok: false, code: "AUTH_003", message: "Invalid request origin." },
      { status: 403 }
    );
  }

  const session = await requireActiveSession();
  if (!session.ok) {
    return NextResponse.json(
      { ok: false, code: "AUTH_001", message: session.message },
      { status: session.reason === "SERVICE_UNAVAILABLE" ? 503 : 401 }
    );
  }

  const body = (await request.json()) as {
    displayName?: string;
    theme?: string;
  };

  const updates: {
    displayName?: string;
    theme?: "dark" | "light" | "system";
    updatedAt: Date;
  } = { updatedAt: new Date() };

  if (typeof body.displayName === "string") {
    const trimmed = body.displayName.trim();
    if (!trimmed || trimmed.length > 80) {
      return NextResponse.json(
        {
          ok: false,
          code: "INPUT_001",
          message: "Display name must be between 1 and 80 characters.",
        },
        { status: 422 }
      );
    }
    updates.displayName = trimmed;
  }

  if (
    body.theme === "dark" ||
    body.theme === "light" ||
    body.theme === "system"
  ) {
    updates.theme = body.theme;
  }

  const db = getDb();
  const [updated] = await db
    .update(users)
    .set(updates)
    .where(eq(users.id, session.user.id))
    .returning();

  return NextResponse.json({
    ok: true,
    user: {
      displayName: updated.displayName,
      theme: updated.theme,
    },
  });
}

export async function DELETE(request: Request) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json(
      { ok: false, code: "AUTH_003", message: "Invalid request origin." },
      { status: 403 }
    );
  }

  const session = await requireActiveSession();
  if (!session.ok) {
    return NextResponse.json(
      { ok: false, code: "AUTH_001", message: session.message },
      { status: session.reason === "SERVICE_UNAVAILABLE" ? 503 : 401 }
    );
  }

  const rl = await checkRateLimit("write", session.user.id);
  if (!rl.ok) {
    return rateLimitErrorResponse(rl);
  }

  let body: { confirmation?: string };
  try {
    body = (await request.json()) as { confirmation?: string };
  } catch {
    body = {};
  }

  if (body.confirmation !== "DELETE") {
    return NextResponse.json(
      {
        ok: false,
        code: "INPUT_001",
        message: 'Type "DELETE" to confirm permanent account deletion.',
      },
      { status: 422 }
    );
  }

  const db = getDb();

  if (session.user.role === "super_admin") {
    const [otherSuperAdmin] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(users)
      .where(
        and(eq(users.role, "super_admin"), ne(users.id, session.user.id))
      );

    if ((otherSuperAdmin?.count ?? 0) === 0) {
      return NextResponse.json(
        {
          ok: false,
          code: "AUTH_003",
          message: "The last super administrator account cannot be deleted.",
        },
        { status: 409 }
      );
    }
  }

  await revokeAllUserSessions(session.user.id);
  try {
    await revokeRedisSession(session.sessionId);
  } catch {
    // Non-fatal if session key already expired
  }

  await db.delete(users).where(eq(users.id, session.user.id));
  await signOut({ redirect: false });

  return NextResponse.json({ ok: true });
}
