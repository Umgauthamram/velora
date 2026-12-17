import { createFalClient, fal, type FalClient } from "@fal-ai/client";
import crypto from "node:crypto";

export const DEFAULT_IMAGE_MODEL = "fal-ai/flux/dev";

export interface FalGeneratedImage {
  url: string;
  width?: number;
  height?: number;
  contentType?: string;
}

export interface FalGenerationProofResult {
  requestLabel: string;
  requestId: string;
  model: string;
  prompt: string;
  durationMs: number;
  statuses: string[];
  image: FalGeneratedImage;
}

function assertServerFalKey(): string {
  if (typeof window !== "undefined") {
    throw new Error("fal client must only be used on the server.");
  }

  const apiKey = process.env.FAL_KEY?.trim();
  if (!apiKey) {
    throw new Error(
      "Missing FAL_KEY environment variable. Add it to .env.local before running generation."
    );
  }

  return apiKey;
}

export function createServerFalClient(): FalClient {
  const apiKey = assertServerFalKey();
  return createFalClient({ credentials: apiKey });
}

export function createServerAgentClient(): FalClient["agent"] {
  return createServerFalClient().agent;
}

function getServerFalClient() {
  const apiKey = assertServerFalKey();
  fal.config({ credentials: apiKey });
  return fal;
}

export async function generateSingleImage(params: {
  prompt: string;
  model?: string;
  requestLabel?: string;
}): Promise<FalGenerationProofResult> {
  const client = getServerFalClient();
  const model = params.model ?? DEFAULT_IMAGE_MODEL;
  const requestLabel =
    params.requestLabel ?? `velora-${crypto.randomUUID().slice(0, 8)}`;
  const statuses: string[] = [];
  const startedAt = Date.now();

  const result = await client.subscribe(model, {
    input: {
      prompt: params.prompt,
      num_images: 1,
    },
    logs: false,
    onQueueUpdate(update) {
      if (update.status && statuses[statuses.length - 1] !== update.status) {
        statuses.push(update.status);
      }
    },
  });

  const data = result.data as {
    images?: Array<{
      url?: string;
      width?: number;
      height?: number;
      content_type?: string;
    }>;
  };

  const firstImage = data?.images?.[0];
  if (!firstImage?.url) {
    throw new Error(
      `fal response (${result.requestId}) did not return an image URL.`
    );
  }

  return {
    requestLabel,
    requestId: result.requestId,
    model,
    prompt: params.prompt,
    durationMs: Date.now() - startedAt,
    statuses,
    image: {
      url: firstImage.url,
      width: firstImage.width,
      height: firstImage.height,
      contentType: firstImage.content_type,
    },
  };
}
