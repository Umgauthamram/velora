import { Bucket } from "@upstash/blob";
import { assertServerContext, requireEnv } from "../env.ts";

let bucketInstance: Bucket | null = null;

function getBlobBucket(): Bucket {
  assertServerContext("Upstash Blob storage");

  if (!bucketInstance) {
    const { UPSTASH_BLOB_TOKEN } = requireEnv(["UPSTASH_BLOB_TOKEN"]);
    bucketInstance = new Bucket({ token: UPSTASH_BLOB_TOKEN });
  }

  return bucketInstance;
}

export async function putPrivateObject(params: {
  key: string;
  body: Uint8Array | Buffer | string | Blob;
  contentType?: string;
}): Promise<{ key: string }> {
  const bucket = getBlobBucket();
  await bucket.put(
    params.key,
    params.body as Parameters<Bucket["put"]>[1],
    params.contentType ? { contentType: params.contentType } : undefined
  );
  return { key: params.key };
}

export async function getSignedDownloadUrl(params: {
  key: string;
  expiresInSeconds?: number;
}): Promise<string> {
  const bucket = getBlobBucket();
  const { url } = await bucket.signedReadUrl(params.key, {
    expiresIn: params.expiresInSeconds ?? 120,
  });
  return url;
}

export async function getPrivateObject(key: string) {
  const bucket = getBlobBucket();
  return bucket.get(key);
}

export async function deletePrivateObject(key: string): Promise<void> {
  const bucket = getBlobBucket();
  await bucket.del(key);
}

export function isPrivateStorageKey(storageKey: string): boolean {
  return (
    Boolean(storageKey) &&
    !storageKey.startsWith("data:") &&
    !storageKey.startsWith("http://") &&
    !storageKey.startsWith("https://")
  );
}

export function toBrowserAssetUrl(assetId: string, storageKey: string): string {
  if (storageKey.startsWith("data:")) {
    return storageKey;
  }
  return `/api/assets/${assetId}`;
}
