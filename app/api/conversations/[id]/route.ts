import { NextResponse } from "next/server";
import { requireActiveSession } from "../../../../lib/auth/session.ts";
import { loadOwnedConversationThread } from "../../../../lib/conversations/history.ts";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireActiveSession();
  if (!session.ok) {
    return NextResponse.json(
      { ok: false, code: "AUTH_001", message: session.message },
      { status: session.reason === "SERVICE_UNAVAILABLE" ? 503 : 401 }
    );
  }

  const { id } = await context.params;
  const thread = await loadOwnedConversationThread(session.user.id, id);
  if (!thread) {
    return NextResponse.json(
      { ok: false, code: "MEDIA_003", message: "This item is unavailable." },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true, thread });
}
