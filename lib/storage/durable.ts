import { eq } from "drizzle-orm";
import { getDb } from "../db/index.ts";
import { assets } from "../db/schema.ts";
import {
  getSignedDownloadUrl,
  isPrivateStorageKey,
  putPrivateObject,
} from "./blob.ts";

const TRUSTED_PROVIDER_HOST_PATTERNS = [
  /^([a-z0-9-]+\.)*fal\.media$/i,
  /^([a-z0-9-]+\.)*fal\.ai$/i,
  /^storage\.googleapis\.com$/i,
];

const MAX_DURABLE_ASSET_BYTES = 50 * 1024 * 1024; // 50 MB max copy

export function isTrustedProviderMediaUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:") return false;
    return TRUSTED_PROVIDER_HOST_PATTERNS.some((re) =>
      re.test(parsed.hostname)
    );
  } catch {
    return false;
  }
}

function extensionFromMime(mimeType: string): string {
  const lower = mimeType.toLowerCase();
  if (lower.includes("jpeg") || lower.includes("jpg")) return "jpg";
  if (lower.includes("webp")) return "webp";
  if (lower.includes("mp4")) return "mp4";
  if (lower.includes("webm")) return "webm";
  if (lower.includes("svg")) return "svg";
  return "png";
}

export async function ensureDurableAssetStorage(
  asset: typeof assets.$inferSelect,
  ownerId: string
): Promise<typeof assets.$inferSelect> {
  // Already stored privately in Upstash Blob or inline demo SVG
  if (
    isPrivateStorageKey(asset.storageKey) ||
    asset.storageKey.startsWith("data:")
  ) {
    return asset;
  }

  if (!isTrustedProviderMediaUrl(asset.storageKey)) {
    throw new Error("Asset URL is not from a trusted media provider.");
  }

  const res = await fetch(asset.storageKey, {
    signal: AbortSignal.timeout(15000),
  });

  if (!res.ok) {
    throw new Error(
      `Failed to fetch provider media (${res.status} ${res.statusText}).`
    );
  }

  const responseMime =
    res.headers.get("content-type")?.split(";")[0]?.trim() || asset.mimeType;

  if (
    !responseMime.startsWith("image/") &&
    !responseMime.startsWith("video/")
  ) {
    throw new Error("Provider response did not return valid media content.");
  }

  const arrayBuffer = await res.arrayBuffer();
  if (
    arrayBuffer.byteLength === 0 ||
    arrayBuffer.byteLength > MAX_DURABLE_ASSET_BYTES
  ) {
    throw new Error("Provider media file size is outside allowed bounds.");
  }

  const bytes = new Uint8Array(arrayBuffer);
  const ext = extensionFromMime(responseMime);
  const privateKey = `projects/${ownerId}/${asset.id}.${ext}`;

  await putPrivateObject({
    key: privateKey,
    body: bytes,
    contentType: responseMime,
  });

  // Verify signed URL generation succeeds before updating DB
  await getSignedDownloadUrl({ key: privateKey, expiresInSeconds: 60 });

  const db = getDb();
  const [updated] = await db
    .update(assets)
    .set({
      storageKey: privateKey,
      mimeType: responseMime,
    })
    .where(eq(assets.id, asset.id))
    .returning();

  return updated ?? asset;
}
