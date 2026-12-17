import { NextResponse } from "next/server";
import {
  assertSameOrigin,
  requireActiveSession,
} from "../../../../../lib/auth/session.ts";
import { respondToGenerationQuestion } from "../../../../../lib/generations/runner.ts";
import {
  checkRateLimit,
  rateLimitErrorResponse,
} from "../../../../../lib/ratelimit/limiter.ts";

export async function POST(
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
      { status: 401 }
    );
  }

  const rl = await checkRateLimit("generation", session.user.id);
  if (!rl.ok) {
    return rateLimitErrorResponse(rl);
  }

  const { id } = await context.params;
  const body = (await request.json()) as {
    decision?: "approve" | "decline";
    answer?: string;
  };

  const decision = body.decision === "decline" ? "decline" : "approve";
  const snapshot = await respondToGenerationQuestion({
    generationId: id,
    ownerId: session.user.id,
    ownerEmail: session.user.email,
    decision,
    answer: typeof body.answer === "string" ? body.answer : undefined,
  });

  if (!snapshot) {
    return NextResponse.json(
      { ok: false, code: "MEDIA_003", message: "This item is unavailable." },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true, snapshot });
}
