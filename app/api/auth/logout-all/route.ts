import { NextResponse } from "next/server";
import { signOut } from "../../../../auth.ts";
import {
  assertSameOrigin,
  requireActiveSession,
  revokeAllUserSessions,
  revokeRedisSession,
} from "../../../../lib/auth/session.ts";

export async function POST(request: Request) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json(
      { ok: false, message: "Invalid request origin." },
      { status: 403 }
    );
  }

  const active = await requireActiveSession();
  if (!active.ok) {
    const status = active.reason === "SERVICE_UNAVAILABLE" ? 503 : 401;
    return NextResponse.json(
      { ok: false, code: active.reason, message: active.message },
      { status }
    );
  }

  await revokeAllUserSessions(active.user.id);
  try {
    await revokeRedisSession(active.sessionId);
  } catch {
    // sessionVersion increment already invalidated all sessions.
  }

  await signOut({ redirect: false });
  return NextResponse.json({ ok: true });
}
