import crypto from "node:crypto";
import { NextResponse } from "next/server";
import {
  assertSameOrigin,
  requireActiveSession,
} from "../../../lib/auth/session.ts";
import { getDb } from "../../../lib/db/index.ts";
import { assets } from "../../../lib/db/schema.ts";
import {
  checkRateLimit,
  rateLimitErrorResponse,
} from "../../../lib/ratelimit/limiter.ts";
import { putPrivateObject } from "../../../lib/storage/blob.ts";
import {
  detectImageMimeFromBytes,
  extractImageDimensions,
  getExtensionForMime,
  MAX_IMAGE_UPLOAD_BYTES,
} from "../../../lib/storage/upload-validation.ts";

export async function POST(request: Request) {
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

  let formData: FormData;
  try {
    formData = await request.formData();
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

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json(
      {
        ok: false,
        code: "MEDIA_001",
        message: "Choose a JPEG, PNG or WebP up to 4 MB.",
      },
      { status: 400 }
    );
  }

  if (file.size === 0 || file.size > MAX_IMAGE_UPLOAD_BYTES) {
    return NextResponse.json(
      {
        ok: false,
        code: "MEDIA_001",
        message: "Choose a JPEG, PNG or WebP up to 4 MB.",
      },
      { status: 413 }
    );
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const detectedMime = detectImageMimeFromBytes(bytes);
  if (!detectedMime) {
    return NextResponse.json(
      {
        ok: false,
        code: "MEDIA_001",
        message: "Choose a JPEG, PNG or WebP up to 4 MB.",
      },
      { status: 415 }
    );
  }

  const dimensions = extractImageDimensions(bytes, detectedMime);
  if (!dimensions) {
    return NextResponse.json(
      {
        ok: false,
        code: "MEDIA_001",
        message: "The selected image appears corrupted or unreadable.",
      },
      { status: 415 }
    );
  }

  const ext = getExtensionForMime(detectedMime);
  const storageKey = `uploads/${session.user.id}/${crypto.randomUUID()}.${ext}`;

  try {
    await putPrivateObject({
      key: storageKey,
      body: bytes,
      contentType: detectedMime,
    });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        code: "SYSTEM_001",
        message: "File storage is temporarily unavailable.",
      },
      { status: 503 }
    );
  }

  const db = getDb();
  const [created] = await db
    .insert(assets)
    .values({
      ownerId: session.user.id,
      mediaType: "image",
      storageKey,
      mimeType: detectedMime,
      width: dimensions.width,
      height: dimensions.height,
    })
    .returning();

  return NextResponse.json({
    ok: true,
    asset: {
      id: created.id,
      mimeType: created.mimeType,
      previewUrl: `/api/assets/${created.id}`,
    },
  });
}
