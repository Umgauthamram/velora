import { NextResponse } from "next/server";
import { requireActiveSession } from "../../../../lib/auth/session.ts";
import { getOwnedAsset } from "../../../../lib/db/ownership.ts";
import { getSignedDownloadUrl } from "../../../../lib/storage/blob.ts";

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
  const asset = await getOwnedAsset(session.user.id, id);
  if (!asset) {
    return NextResponse.json(
      { ok: false, code: "MEDIA_003", message: "This item is unavailable." },
      { status: 404 }
    );
  }

  if (
    asset.storageKey.startsWith("data:") ||
    asset.storageKey.startsWith("https://")
  ) {
    return NextResponse.redirect(asset.storageKey);
  }

  const signedUrl = await getSignedDownloadUrl({
    key: asset.storageKey,
    expiresInSeconds: 120,
  });

  return NextResponse.redirect(signedUrl);
}
