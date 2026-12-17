import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { assertServerContext, requireEnv } from "../env.ts";

interface R2Config {
  accountId: string;
  bucketName: string;
  client: S3Client;
}

let r2ConfigInstance: R2Config | null = null;

function getR2Config(): R2Config {
  assertServerContext("Cloudflare R2 storage");

  if (!r2ConfigInstance) {
    const env = requireEnv([
      "R2_ACCOUNT_ID",
      "R2_BUCKET_NAME",
      "R2_ACCESS_KEY_ID",
      "R2_SECRET_ACCESS_KEY",
    ]);

    const client = new S3Client({
      region: "auto",
      endpoint: `https://${env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: env.R2_ACCESS_KEY_ID,
        secretAccessKey: env.R2_SECRET_ACCESS_KEY,
      },
    });

    r2ConfigInstance = {
      accountId: env.R2_ACCOUNT_ID,
      bucketName: env.R2_BUCKET_NAME,
      client,
    };
  }

  return r2ConfigInstance;
}

export function getR2EndpointObjectUrl(key: string): string {
  const { accountId, bucketName } = getR2Config();
  return `https://${accountId}.r2.cloudflarestorage.com/${bucketName}/${key}`;
}

export async function putPrivateObject(params: {
  key: string;
  body: Uint8Array | Buffer | string;
  contentType: string;
}): Promise<{ key: string }> {
  const { client, bucketName } = getR2Config();

  await client.send(
    new PutObjectCommand({
      Bucket: bucketName,
      Key: params.key,
      Body: params.body,
      ContentType: params.contentType,
    })
  );

  return { key: params.key };
}

export async function getSignedDownloadUrl(params: {
  key: string;
  expiresInSeconds?: number;
}): Promise<string> {
  const { client, bucketName } = getR2Config();
  const command = new GetObjectCommand({
    Bucket: bucketName,
    Key: params.key,
  });

  return getSignedUrl(client, command, {
    expiresIn: params.expiresInSeconds ?? 120,
  });
}

export async function deletePrivateObject(key: string): Promise<void> {
  const { client, bucketName } = getR2Config();

  await client.send(
    new DeleteObjectCommand({
      Bucket: bucketName,
      Key: key,
    })
  );
}
