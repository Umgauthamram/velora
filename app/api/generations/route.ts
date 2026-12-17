import { NextResponse } from "next/server";
import {
  assertSameOrigin,
  requireActiveSession,
} from "../../../lib/auth/session.ts";
import { startGenerationJob } from "../../../lib/generations/runner.ts";
import { checkRateLimit } from "../../../lib/ratelimit/limiter.ts";

export async function POST(request: Request) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json(
      { ok: false, code: "AUTH_003", message: "Invalid request origin." },
      { status: 403 }
    );
  }

  const session = await requireActiveSession();
  if (!session.ok) {
    const status =
      session.reason === "SERVICE_UNAVAILABLE"
        ? 503
        : session.reason === "SUSPENDED"
          ? 403
          : 401;
    const code =
      session.reason === "SUSPENDED"
        ? "AUTH_003"
        : session.reason === "SERVICE_UNAVAILABLE"
          ? "SYSTEM_001"
          : "AUTH_001";
    return NextResponse.json(
      { ok: false, code, message: session.message },
      { status }
    );
  }

  const rl = await checkRateLimit("generation", session.user.id);
  if (!rl.ok) {
    return NextResponse.json(
      { ok: false, code: rl.code, message: rl.message },
      { status: rl.status }
    );
  }

  let body: {
    prompt?: string;
    skill?: string;
    conversationId?: string;
    clientSubmissionId?: string;
    mediaType?: "image" | "video";
    sourceAssetId?: string;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json(
      {
        ok: false,
        code: "INPUT_001",
        message: "Check your prompt or attachment.",
      },
      { status: 400 }
    );
  }

  const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
  if (!prompt || prompt.length > 2000) {
    return NextResponse.json(
      {
        ok: false,
        code: "INPUT_001",
        message: "Check your prompt or attachment.",
      },
      { status: 422 }
    );
  }

  const clientSubmissionId =
    typeof body.clientSubmissionId === "string" && body.clientSubmissionId.trim()
      ? body.clientSubmissionId.trim()
      : crypto.randomUUID();

  const started = await startGenerationJob({
    ownerId: session.user.id,
    ownerEmail: session.user.email,
    conversationId:
      typeof body.conversationId === "string" ? body.conversationId : undefined,
    prompt,
    skill: typeof body.skill === "string" ? body.skill : undefined,
    clientSubmissionId,
    mediaType: body.mediaType === "video" ? "video" : "image",
    sourceAssetId:
      typeof body.sourceAssetId === "string" ? body.sourceAssetId : undefined,
  });

  if (!started.ok) {
    return NextResponse.json(
      { ok: false, code: started.code, message: started.message },
      { status: started.status }
    );
  }

  return NextResponse.json({
    ok: true,
    conversationId: started.conversationId,
    messageId: started.messageId,
    snapshot: started.snapshot,
  });
}
