import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { requireActiveSession } from "../../../../../lib/auth/session.ts";
import { getDb } from "../../../../../lib/db/index.ts";
import { assets } from "../../../../../lib/db/schema.ts";
import { getSignedDownloadUrl } from "../../../../../lib/storage/blob.ts";

const MAX_CAMPAIGN_ASSET_BYTES = 20 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireActiveSession();
  if (!session.ok) {
    return NextResponse.json(
      { error: "UNAUTHORIZED", message: "Authentication required." },
      { status: 401 }
    );
  }

  const { id } = await context.params;
  if (!id || id.length > 64) {
    return NextResponse.json(
      { error: "INVALID_ASSET_ID", message: "Invalid asset ID." },
      { status: 400 }
    );
  }

  const db = getDb();
  const [ownedAsset] = await db
    .select({
      id: assets.id,
      storageKey: assets.storageKey,
      mimeType: assets.mimeType,
      mediaType: assets.mediaType,
    })
    .from(assets)
    .where(and(eq(assets.id, id), eq(assets.ownerId, session.user.id)))
    .limit(1);

  if (!ownedAsset) {
    return NextResponse.json(
      { error: "NOT_FOUND", message: "Asset not found." },
      { status: 404 }
    );
  }

  if (
    ownedAsset.mediaType === "video" ||
    !ALLOWED_MIME_TYPES.has(ownedAsset.mimeType)
  ) {
    return NextResponse.json(
      {
        error: "UNSUPPORTED_MEDIA",
        message: "Only PNG, JPEG, and WebP images are supported.",
      },
      { status: 415 }
    );
  }

  try {
    const signedUrl = await getSignedDownloadUrl({
      key: ownedAsset.storageKey,
    });
    const upstream = await fetch(signedUrl, { cache: "no-store" });
    if (!upstream.ok) {
      return NextResponse.json(
        { error: "STORAGE_UNAVAILABLE", message: "Could not load asset." },
        { status: 502 }
      );
    }

    const buffer = await upstream.arrayBuffer();
    if (buffer.byteLength > MAX_CAMPAIGN_ASSET_BYTES) {
      return NextResponse.json(
        { error: "ASSET_TOO_LARGE", message: "Asset exceeds size limit." },
        { status: 413 }
      );
    }

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": ownedAsset.mimeType,
        "Content-Length": String(buffer.byteLength),
        "Cache-Control": "private, max-age=300",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "ASSET_LOAD_FAILED", message: "Failed to load asset bytes." },
      { status: 500 }
    );
  }
}
