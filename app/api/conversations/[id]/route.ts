import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import {
  assertSameOrigin,
  requireActiveSession,
} from "../../../../lib/auth/session.ts";
import { loadOwnedConversationThread } from "../../../../lib/conversations/history.ts";
import { getDb } from "../../../../lib/db/index.ts";
import { conversations } from "../../../../lib/db/schema.ts";
import {
  checkRateLimit,
  rateLimitErrorResponse,
} from "../../../../lib/ratelimit/limiter.ts";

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

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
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

  const { id } = await context.params;
  const body = (await request.json()) as { title?: string };
  const title = typeof body.title === "string" ? body.title.trim() : "";

  if (!title || title.length > 100) {
    return NextResponse.json(
      {
        ok: false,
        code: "INPUT_001",
        message: "Title must be between 1 and 100 characters.",
      },
      { status: 422 }
    );
  }

  const db = getDb();
  const [updated] = await db
    .update(conversations)
    .set({ title, updatedAt: new Date() })
    .where(
      and(
        eq(conversations.id, id),
        eq(conversations.ownerId, session.user.id)
      )
    )
    .returning();

  if (!updated) {
    return NextResponse.json(
      { ok: false, code: "MEDIA_003", message: "This item is unavailable." },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true, title: updated.title });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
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

  const { id } = await context.params;
  const db = getDb();
  const [deleted] = await db
    .delete(conversations)
    .where(
      and(
        eq(conversations.id, id),
        eq(conversations.ownerId, session.user.id)
      )
    )
    .returning({ id: conversations.id });

  if (!deleted) {
    return NextResponse.json(
      { ok: false, code: "MEDIA_003", message: "This item is unavailable." },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true });
}
