import { fal } from "@fal-ai/client";
import { and, eq } from "drizzle-orm";
import crypto from "node:crypto";
import { deriveConversationTitle } from "../conversations/title.ts";
import { getDb } from "../db/index.ts";
import {
  getOwnedAsset,
  getOwnedConversation,
  getOwnedGeneration,
} from "../db/ownership.ts";
import { assets, conversations, generations, messages } from "../db/schema.ts";
import { DEFAULT_IMAGE_MODEL } from "../fal/client.ts";
import {
  finalizeGenerationTicket,
  getBudgetStatus,
  reserveGenerationTicket,
} from "./tickets.ts";

export interface GenerationSnapshot {
  id: string;
  conversationId: string;
  status:
    | "preparing"
    | "queued"
    | "generating"
    | "awaiting_input"
    | "completed"
    | "failed"
    | "cancelled";
  mediaType: "image" | "video";
  model: string;
  prompt: string;
  providerResponseId: string | null;
  isSimulated: boolean;
  errorCode: string | null;
  errorMessage: string | null;
  pendingQuestion: {
    prompt: string;
    choices?: string[];
  } | null;
  asset: {
    id: string;
    mimeType: string;
    previewUrl: string;
    sourceAssetId: string | null;
    sourcePreviewUrl: string | null;
  } | null;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
}

function buildSimulatedPreviewDataUrl(
  prompt: string,
  isEdit = false
): string {
  const safeText = prompt
    .slice(0, 72)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  const bg = isEdit ? "#1C2122" : "#0E1112";
  const accent = isEdit ? "#F59E0B" : "#00B0AB";
  const title = isEdit
    ? "Velora Demo Edit (Refined Variant)"
    : "Velora Demo Render (Unfunded fal Account)";

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
  <rect width="800" height="600" fill="${bg}"/>
  <rect x="24" y="24" width="752" height="552" rx="16" fill="#15191A" stroke="${accent}" stroke-opacity="0.45"/>
  <polygon points="364,175 392,175 404,230 392,250" fill="${accent}"/>
  <polygon points="436,175 408,175 392,250 408,250" fill="#115E6E"/>
  <text x="400" y="305" text-anchor="middle" fill="#F4F6F6" font-family="sans-serif" font-size="20" font-weight="500">${title}</text>
  <text x="400" y="340" text-anchor="middle" fill="#A3ADAE" font-family="sans-serif" font-size="14">${safeText}</text>
</svg>`;

  return `data:image/svg+xml;base64,${Buffer.from(svg, "utf8").toString("base64")}`;
}

async function buildSnapshot(
  gen: typeof generations.$inferSelect
): Promise<GenerationSnapshot> {
  const db = getDb();
  const [assetRow] = await db
    .select()
    .from(assets)
    .where(eq(assets.generationId, gen.id))
    .limit(1);

  let sourcePreviewUrl: string | null = null;
  if (assetRow?.sourceAssetId) {
    const [src] = await db
      .select({ storageKey: assets.storageKey })
      .from(assets)
      .where(eq(assets.id, assetRow.sourceAssetId))
      .limit(1);
    sourcePreviewUrl = src?.storageKey ?? null;
  }

  const [sourceMsg] = await db
    .select({ pendingQuestion: messages.pendingQuestion })
    .from(messages)
    .where(eq(messages.id, gen.sourceMessageId))
    .limit(1);

  const isSimulated = Boolean(gen.providerResponseId?.startsWith("sim:"));

  return {
    id: gen.id,
    conversationId: gen.conversationId,
    status: gen.status,
    mediaType: gen.mediaType,
    model: gen.model,
    prompt: gen.prompt,
    providerResponseId: gen.providerResponseId,
    isSimulated,
    errorCode: gen.errorCode,
    errorMessage: gen.errorMessage,
    pendingQuestion:
      gen.status === "awaiting_input" && sourceMsg?.pendingQuestion
        ? (sourceMsg.pendingQuestion as { prompt: string; choices?: string[] })
        : null,
    asset: assetRow
      ? {
          id: assetRow.id,
          mimeType: assetRow.mimeType,
          previewUrl: assetRow.storageKey,
          sourceAssetId: assetRow.sourceAssetId,
          sourcePreviewUrl,
        }
      : null,
    createdAt: gen.createdAt.toISOString(),
    updatedAt: gen.updatedAt.toISOString(),
    completedAt: gen.completedAt ? gen.completedAt.toISOString() : null,
  };
}

export async function startGenerationJob(params: {
  ownerId: string;
  conversationId?: string;
  prompt: string;
  skill?: string;
  clientSubmissionId: string;
  mediaType?: "image" | "video";
  sourceAssetId?: string;
}) {
  const db = getDb();
  const trimmedPrompt = params.prompt.trim();
  const mediaType = params.mediaType ?? "image";
  const model =
    mediaType === "video" ? "fal-ai/wan-i2v" : DEFAULT_IMAGE_MODEL;

  let verifiedSourceAssetId: string | null = null;
  if (params.sourceAssetId) {
    const ownedSource = await getOwnedAsset(
      params.ownerId,
      params.sourceAssetId
    );
    if (!ownedSource) {
      return {
        ok: false as const,
        status: 404,
        code: "MEDIA_003",
        message: "This item is unavailable.",
      };
    }
    verifiedSourceAssetId = ownedSource.id;
  }

  let conversationId = params.conversationId;
  if (conversationId) {
    const owned = await getOwnedConversation(params.ownerId, conversationId);
    if (!owned) {
      return {
        ok: false as const,
        status: 404,
        code: "MEDIA_003",
        message: "This conversation is unavailable.",
      };
    }
  } else {
    const [createdConv] = await db
      .insert(conversations)
      .values({
        ownerId: params.ownerId,
        title: deriveConversationTitle(trimmedPrompt),
      })
      .returning();
    conversationId = createdConv.id;
  }

  const [sourceMsg] = await db
    .insert(messages)
    .values({
      conversationId,
      ownerId: params.ownerId,
      role: "user",
      content: trimmedPrompt,
      pendingQuestion: verifiedSourceAssetId
        ? { sourceAssetId: verifiedSourceAssetId }
        : null,
    })
    .returning();

  const reservation = await reserveGenerationTicket({
    ownerId: params.ownerId,
    conversationId,
    sourceMessageId: sourceMsg.id,
    clientSubmissionId: params.clientSubmissionId,
    mediaType,
    model,
    prompt: trimmedPrompt,
  });

  if (!reservation.ok) {
    const status =
      reservation.code === "ACTIVE_JOB_EXISTS"
        ? 409
        : reservation.code === "INSUFFICIENT_TICKETS" ||
            reservation.code === "VIDEO_BUDGET_MISSING"
          ? 429
          : 403;
    const errorCode =
      reservation.code === "ACTIVE_JOB_EXISTS"
        ? "GEN_004"
        : reservation.code === "ACCOUNT_RESTRICTED"
          ? "AUTH_003"
          : "LIMIT_001";

    return {
      ok: false as const,
      status,
      code: errorCode,
      message: reservation.message,
    };
  }

  const gen = reservation.generation;
  if (!gen.providerResponseId) {
    const budget = getBudgetStatus();
    const falKey = process.env.FAL_KEY?.trim();

    if (budget.hasApprovedBudget && falKey) {
      try {
        fal.config({ credentials: falKey });
        const queued = await fal.queue.submit(model, {
          input: {
            prompt: trimmedPrompt,
            num_images: 1,
          },
        });
        await db
          .update(generations)
          .set({
            providerResponseId: queued.request_id,
            status: "queued",
            updatedAt: new Date(),
          })
          .where(eq(generations.id, gen.id));
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Provider submission failed.";
        await finalizeGenerationTicket({
          generationId: gen.id,
          ownerId: params.ownerId,
          outcome: "failed",
          errorCode: "GEN_002",
          errorMessage: message,
        });
        return {
          ok: false as const,
          status: 502,
          code: "GEN_002",
          message: "Generation is temporarily unavailable.",
        };
      }
    } else {
      await db
        .update(generations)
        .set({
          providerResponseId: `sim:${crypto.randomUUID().slice(0, 12)}`,
          status: "queued",
          updatedAt: new Date(),
        })
        .where(eq(generations.id, gen.id));
    }
  }

  const updated = await getOwnedGeneration(params.ownerId, gen.id);
  const snapshot = await buildSnapshot(updated ?? gen);

  return {
    ok: true as const,
    conversationId,
    messageId: sourceMsg.id,
    snapshot,
  };
}

export async function pollAndAdvanceGeneration(
  generationId: string,
  ownerId: string
): Promise<GenerationSnapshot | null> {
  const gen = await getOwnedGeneration(ownerId, generationId);
  if (!gen) return null;

  if (
    gen.status === "completed" ||
    gen.status === "failed" ||
    gen.status === "cancelled" ||
    gen.status === "awaiting_input"
  ) {
    return buildSnapshot(gen);
  }

  const db = getDb();
  const isSimulated = Boolean(gen.providerResponseId?.startsWith("sim:"));

  if (isSimulated) {
    if (gen.status === "preparing") {
      const [next] = await db
        .update(generations)
        .set({ status: "queued", updatedAt: new Date() })
        .where(eq(generations.id, gen.id))
        .returning();
      return buildSnapshot(next ?? gen);
    }

    if (gen.status === "queued") {
      const [next] = await db
        .update(generations)
        .set({ status: "generating", updatedAt: new Date() })
        .where(eq(generations.id, gen.id))
        .returning();
      return buildSnapshot(next ?? gen);
    }

    if (gen.status === "generating") {
      const [sourceMsg] = await db
        .select({ pendingQuestion: messages.pendingQuestion })
        .from(messages)
        .where(eq(messages.id, gen.sourceMessageId))
        .limit(1);
      const sourceAssetId =
        (sourceMsg?.pendingQuestion as { sourceAssetId?: string } | null)
          ?.sourceAssetId ?? null;

      const previewUrl = buildSimulatedPreviewDataUrl(
        gen.prompt,
        Boolean(sourceAssetId)
      );
      await db.insert(assets).values({
        ownerId,
        generationId: gen.id,
        sourceAssetId,
        mediaType: gen.mediaType,
        storageKey: previewUrl,
        mimeType: "image/svg+xml",
        width: 800,
        height: 600,
      });

      const completed = await finalizeGenerationTicket({
        generationId: gen.id,
        ownerId,
        outcome: "completed",
      });

      return buildSnapshot(completed ?? gen);
    }

    return buildSnapshot(gen);
  }

  // Live fal.queue polling when funded
  const falKey = process.env.FAL_KEY?.trim();
  if (!falKey || !gen.providerResponseId) {
    return buildSnapshot(gen);
  }

  fal.config({ credentials: falKey });
  const queueStatus = await fal.queue.status(gen.model, {
    requestId: gen.providerResponseId,
    logs: false,
  });

  if (queueStatus.status === "IN_QUEUE") {
    if (gen.status !== "queued") {
      const [next] = await db
        .update(generations)
        .set({ status: "queued", updatedAt: new Date() })
        .where(eq(generations.id, gen.id))
        .returning();
      return buildSnapshot(next ?? gen);
    }
    return buildSnapshot(gen);
  }

  if (queueStatus.status === "IN_PROGRESS") {
    if (gen.status !== "generating") {
      const [next] = await db
        .update(generations)
        .set({ status: "generating", updatedAt: new Date() })
        .where(eq(generations.id, gen.id))
        .returning();
      return buildSnapshot(next ?? gen);
    }
    return buildSnapshot(gen);
  }

  if (queueStatus.status === "COMPLETED") {
    const result = await fal.queue.result(gen.model, {
      requestId: gen.providerResponseId,
    });
    const data = result.data as {
      images?: Array<{
        url?: string;
        width?: number;
        height?: number;
        content_type?: string;
      }>;
    };
    const image = data?.images?.[0];
    if (!image?.url) {
      const failed = await finalizeGenerationTicket({
        generationId: gen.id,
        ownerId,
        outcome: "failed",
        errorCode: "GEN_002",
        errorMessage: "Provider completed without returning an image.",
      });
      return buildSnapshot(failed ?? gen);
    }

    await db.insert(assets).values({
      ownerId,
      generationId: gen.id,
      mediaType: gen.mediaType,
      storageKey: image.url,
      mimeType: image.content_type ?? "image/png",
      width: image.width ?? null,
      height: image.height ?? null,
    });

    const completed = await finalizeGenerationTicket({
      generationId: gen.id,
      ownerId,
      outcome: "completed",
    });

    return buildSnapshot(completed ?? gen);
  }

  return buildSnapshot(gen);
}

export async function respondToGenerationQuestion(params: {
  generationId: string;
  ownerId: string;
  decision: "approve" | "decline";
  answer?: string;
}) {
  const gen = await getOwnedGeneration(params.ownerId, params.generationId);
  if (!gen) return null;

  if (gen.status !== "awaiting_input") {
    return buildSnapshot(gen);
  }

  if (params.decision === "decline") {
    const cancelled = await finalizeGenerationTicket({
      generationId: gen.id,
      ownerId: params.ownerId,
      outcome: "cancelled",
      errorCode: "USER_DECLINED",
      errorMessage: "Action declined by user.",
    });
    return buildSnapshot(cancelled ?? gen);
  }

  const db = getDb();
  const [resumed] = await db
    .update(generations)
    .set({
      status: "generating",
      prompt: params.answer?.trim()
        ? `${gen.prompt}\nClarification: ${params.answer.trim()}`
        : gen.prompt,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(generations.id, gen.id),
        eq(generations.ownerId, params.ownerId)
      )
    )
    .returning();

  return buildSnapshot(resumed ?? gen);
}
