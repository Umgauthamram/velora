import { NextResponse } from "next/server";
import { auth, signOut } from "../../../../auth.ts";
import {
  assertSameOrigin,
  revokeRedisSession,
} from "../../../../lib/auth/session.ts";

export async function POST(request: Request) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json(
      { ok: false, message: "Invalid request origin." },
      { status: 403 }
    );
  }

  const session = await auth();
  const sessionId = (session?.user as { sessionId?: string } | undefined)
    ?.sessionId;

  if (sessionId) {
    try {
      await revokeRedisSession(sessionId);
    } catch {
      return NextResponse.json(
        {
          ok: false,
          code: "SERVICE_UNAVAILABLE",
          message: "Session service is temporarily unavailable. Please retry.",
        },
        { status: 503 }
      );
    }
  }

  await signOut({ redirect: false });
  return NextResponse.json({ ok: true });
}
