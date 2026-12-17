import { sql } from "drizzle-orm";
import crypto from "node:crypto";
import { getDb, getDirectSql } from "../lib/db/index.ts";
import { MissingEnvError } from "../lib/env.ts";
import { getRedis, redisKey } from "../lib/redis/client.ts";
import {
  deletePrivateObject,
  getR2EndpointObjectUrl,
  getSignedDownloadUrl,
  putPrivateObject,
} from "../lib/storage/r2.ts";

async function verifyNeon() {
  const db = getDb();
  const pooled = await db.execute(sql`SELECT 1 AS ok`);
  const directSql = getDirectSql();
  const direct = await directSql`SELECT 1 AS ok`;
  console.log("Neon pooled & direct:", {
    pooledRows: pooled.rows.length,
    directRows: direct.length,
  });
}

async function verifyUpstash() {
  const redis = getRedis();
  const key = redisKey("phase05", "health", crypto.randomUUID().slice(0, 8));
  await redis.set(key, "ok", { ex: 10 });
  const value = await redis.get<string>(key);
  const ttl = await redis.ttl(key);
  await redis.del(key);
  if (value !== "ok" || ttl <= 0) {
    throw new Error(`Unexpected Redis check result: value=${value}, ttl=${ttl}`);
  }
  console.log("Upstash Redis:", { key, value, ttl });
}

async function verifyR2() {
  const objectKey = `phase05-health/${crypto.randomUUID().slice(0, 8)}.txt`;
  const payload = `velora-phase05-${Date.now()}`;

  await putPrivateObject({
    key: objectKey,
    body: payload,
    contentType: "text/plain",
  });

  try {
    const anonymousUrl = getR2EndpointObjectUrl(objectKey);
    const anonResponse = await fetch(anonymousUrl);
    if (anonResponse.ok) {
      throw new Error(
        `Anonymous R2 fetch unexpectedly succeeded with status ${anonResponse.status}`
      );
    }

    const signedUrl = await getSignedDownloadUrl({
      key: objectKey,
      expiresInSeconds: 60,
    });
    const signedResponse = await fetch(signedUrl);
    if (!signedResponse.ok) {
      throw new Error(
        `Signed R2 fetch failed with status ${signedResponse.status}`
      );
    }
    const text = await signedResponse.text();
    if (text !== payload) {
      throw new Error("Signed R2 payload mismatch.");
    }

    console.log("Cloudflare R2:", {
      objectKey,
      anonymousStatus: anonResponse.status,
      signedStatus: signedResponse.status,
    });
  } finally {
    await deletePrivateObject(objectKey);
  }
}

async function runCheck(name: string, fn: () => Promise<void>) {
  try {
    await fn();
    return { name, status: "passed" as const };
  } catch (err: unknown) {
    if (err instanceof MissingEnvError) {
      console.warn(`${name}: skipped (${err.message})`);
      return { name, status: "missing_env" as const, missing: err.missingKeys };
    }
    const message = err instanceof Error ? err.message : String(err);
    console.error(`${name}: failed (${message})`);
    return { name, status: "failed" as const, message };
  }
}

async function main() {
  const results = [
    await runCheck("Neon", verifyNeon),
    await runCheck("Upstash", verifyUpstash),
    await runCheck("R2", verifyR2),
  ];

  console.log("Storage verification summary:", results);
  if (results.some((r) => r.status === "failed")) {
    process.exit(1);
  }
}

main();
