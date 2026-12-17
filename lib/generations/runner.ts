import type { AgentRequest, AgentResponseView } from "@fal-ai/client";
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
import {
  answerAgentInput,
  buildAgentAnswerFromUserResponse,
  buildAgentRequestPayload,
  cancelAgentResponse,
  createAgentConversation,
  mapAgentResponseToPlainSnapshot,
  retrieveAgentResponse,
  submitExactAgentRequest,
  type PendingQuestionPayload,
} from "../fal/agent.ts";
import { DEFAULT_IMAGE_MODEL } from "../fal/client.ts";
import { isUserAuthorizedForPaidGeneration } from "../fal/provider.ts";
import { getRedis, redisKey } from "../redis/client.ts";
import { applySkillGuidance } from "../skills/presets.ts";
import {
  getSignedDownloadUrl,
  isPrivateStorageKey,
  toBrowserAssetUrl,
} from "../storage/blob.ts";
import {
  getDailySpendSnapshot,
  isDemoSimulationAllowed,
  isGlobalGenerationPaused,
  reserveDailySpend,
  settleDailySpend,
} from "./budget.ts";
import {
  finalizeGenerationTicket,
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
  outputText?: string | null;
  pendingQuestion: PendingQuestionPayload | null;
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
  gen: typeof generations.$inferSelect,
  outputText?: string | null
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
    sourcePreviewUrl = src
      ? toBrowserAssetUrl(assetRow.sourceAssetId, src.storageKey)
      : null;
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
    outputText: outputText ?? null,
    pendingQuestion:
      gen.status === "awaiting_input" && sourceMsg?.pendingQuestion
        ? (sourceMsg.pendingQuestion as PendingQuestionPayload)
        : null,
    asset: assetRow
      ? {
          id: assetRow.id,
          mimeType: assetRow.mimeType,
          previewUrl: toBrowserAssetUrl(assetRow.id, assetRow.storageKey),
          sourceAssetId: assetRow.sourceAssetId,
          sourcePreviewUrl,
        }
      : null,
    createdAt: gen.createdAt.toISOString(),
    updatedAt: gen.updatedAt.toISOString(),
    completedAt: gen.completedAt ? gen.completedAt.toISOString() : null,
  };
}

export function isConfirmedProviderRejection(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const status =
    (err as { status?: number; statusCode?: number }).status ??
    (err as { statusCode?: number }).statusCode;
  return (
    status === 400 ||
    status === 401 ||
    status === 403 ||
    status === 404 ||
    status === 422
  );
}

export function extractCostClassification(agentResponse: AgentResponseView): {
  settledUsd: number | null;
  isEstimateOnly: boolean;
} {
  const cost = agentResponse.usage?.cost;
  if (typeof cost?.settled === "number" && Number.isFinite(cost.settled)) {
    return { settledUsd: cost.settled, isEstimateOnly: false };
  }
  if (typeof cost?.estimated === "number" && Number.isFinite(cost.estimated)) {
    return { settledUsd: cost.estimated, isEstimateOnly: true };
  }
  return { settledUsd: null, isEstimateOnly: false };
}

export async function startGenerationJob(params: {
  ownerId: string;
  ownerEmail?: string | null;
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
  let sourceImageUrl: string | null = null;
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
    if (isPrivateStorageKey(ownedSource.storageKey)) {
      try {
        sourceImageUrl = await getSignedDownloadUrl({
          key: ownedSource.storageKey,
          expiresInSeconds: 300,
        });
      } catch {
        return {
          ok: false as const,
          status: 422,
          code: "MEDIA_003",
          message:
            "The selected reference image is unavailable. Please re-upload or choose another image.",
        };
      }
    } else {
      sourceImageUrl = ownedSource.storageKey;
    }
  }

  let conversationId = params.conversationId;
  let remoteConversationId: string | null = null;
  const conversationTitle = deriveConversationTitle(trimmedPrompt);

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
    remoteConversationId = owned.remoteConversationId ?? null;
  } else {
    const [createdConv] = await db
      .insert(conversations)
      .values({
        ownerId: params.ownerId,
        title: conversationTitle,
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

  const isDemoMode =
    (!process.env.FAL_KEY?.trim() ||
      Number(process.env.AI_DAILY_BUDGET_USD?.trim() ?? "0") <= 0) &&
    isDemoSimulationAllowed();

  if (!isDemoMode && !isUserAuthorizedForPaidGeneration(params.ownerEmail)) {
    return {
      ok: false as const,
      status: 403,
      code: "GEN_002",
      message:
        "Live paid generation is paused for reviewer accounts while spending bounds are verified.",
    };
  }

  const reservation = await reserveGenerationTicket({
    ownerId: params.ownerId,
    conversationId,
    sourceMessageId: sourceMsg.id,
    clientSubmissionId: params.clientSubmissionId,
    mediaType,
    model,
    prompt: trimmedPrompt,
    isDemo: isDemoMode,
  });

  if (!reservation.ok) {
    const status =
      reservation.code === "ACTIVE_JOB_EXISTS"
        ? 409
        : reservation.code === "INSUFFICIENT_TICKETS" ||
            reservation.code === "VIDEO_BUDGET_MISSING" ||
            reservation.code === "GLOBAL_CONCURRENCY_LIMIT"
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
  let initialSnapshot: GenerationSnapshot | null = null;

  if (!gen.providerResponseId) {
    const spend = await reserveDailySpend({
      generationId: gen.id,
      mediaType,
    });

    if (!spend.ok) {
      await finalizeGenerationTicket({
        generationId: gen.id,
        ownerId: params.ownerId,
        outcome: "failed",
        errorCode: spend.code,
        errorMessage: spend.message,
      });
      return {
        ok: false as const,
        status: spend.status,
        code: spend.code,
        message: spend.message,
      };
    }

    if (spend.mode === "live") {
      if (
        verifiedSourceAssetId &&
        (!sourceImageUrl || !/^https?:\/\//i.test(sourceImageUrl))
      ) {
        await settleDailySpend({
          generationId: gen.id,
          unbilled: true,
          outcome: "failed",
        });
        await finalizeGenerationTicket({
          generationId: gen.id,
          ownerId: params.ownerId,
          outcome: "failed",
          errorCode: "MEDIA_003",
          errorMessage:
            "The selected reference image could not be resolved for live editing.",
        });
        return {
          ok: false as const,
          status: 422,
          code: "MEDIA_003",
          message:
            "The selected reference image could not be resolved. Please re-upload or select another image.",
        };
      }

      const guidedPrompt = applySkillGuidance(trimmedPrompt, params.skill);
      const idempotencyKey = `velora:${gen.id}`;
      const hasSignedReference = Boolean(sourceImageUrl);

      // 1. Resolve or create remote conversation FIRST so the saved retry record has the exact conversation ID
      try {
        if (!remoteConversationId) {
          const remoteConv = await createAgentConversation(conversationTitle);
          remoteConversationId = remoteConv.id;
          await db
            .update(conversations)
            .set({
              remoteConversationId,
              updatedAt: new Date(),
            })
            .where(eq(conversations.id, conversationId));
        }
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Could not initialize agent conversation.";
        await settleDailySpend({
          generationId: gen.id,
          unbilled: true,
          outcome: "failed",
        });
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

      // 2. Build the exact SDK request once with the resolved conversation ID
      const exactRequest = buildAgentRequestPayload({
        prompt: guidedPrompt,
        conversationId: remoteConversationId,
        sourceImageUrl,
      });

      // 3. Persist exact request + provider connection + idempotency key BEFORE calling agent.responses.create().
      //    If recovery state cannot be saved, stop before submitting paid work and clean up reservations.
      try {
        const redis = getRedis();
        await redis.set(
          redisKey("req", gen.id),
          JSON.stringify({
            request: exactRequest,
            providerConnectionId: gen.providerConnectionId ?? null,
            idempotencyKey,
            hasSignedReference,
          }),
          { ex: 60 * 60 * 24 }
        );
      } catch {
        await settleDailySpend({
          generationId: gen.id,
          unbilled: true,
          outcome: "failed",
        });
        await finalizeGenerationTicket({
          generationId: gen.id,
          ownerId: params.ownerId,
          outcome: "failed",
          errorCode: "GEN_002",
          errorMessage: "Could not persist recovery state before submission.",
        });
        return {
          ok: false as const,
          status: 503,
          code: "GEN_002",
          message: "Generation is temporarily unavailable.",
        };
      }

      // 4. Submit exact request with server-scoped idempotency key
      try {
        const agentRes = await submitExactAgentRequest(
          exactRequest,
          idempotencyKey
        );

        let linkedGen: typeof generations.$inferSelect | undefined;
        try {
          const [updatedRow] = await db
            .update(generations)
            .set({
              providerResponseId: agentRes.id,
              status: "queued",
              updatedAt: new Date(),
            })
            .where(eq(generations.id, gen.id))
            .returning();
          linkedGen = updatedRow;
        } catch {
          try {
            const redis = getRedis();
            await redis.set(redisKey("resp_fallback", gen.id), agentRes.id, {
              ex: 60 * 60 * 24,
            });
          } catch {
            // Best-effort fallback
          }
          return {
            ok: true as const,
            conversationId,
            messageId: sourceMsg.id,
            snapshot: await buildSnapshot(gen),
          };
        }

        initialSnapshot = await syncGenerationFromAgentResponse(
          linkedGen ?? gen,
          params.ownerId,
          agentRes
        );
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Provider submission failed.";

        if (isConfirmedProviderRejection(err)) {
          await settleDailySpend({
            generationId: gen.id,
            unbilled: true,
            outcome: "failed",
          });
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
            message: "Generation was rejected by the provider.",
          };
        }

        const snap = await buildSnapshot(gen);
        return {
          ok: true as const,
          conversationId,
          messageId: sourceMsg.id,
          snapshot: {
            ...snap,
            errorMessage:
              "Provider acknowledgement delayed. Checking your job status.",
          },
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
  const snapshot = initialSnapshot ?? (await buildSnapshot(updated ?? gen));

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
        isSimulated: true,
      });

      return buildSnapshot(completed ?? gen);
    }

    return buildSnapshot(gen);
  }

  // Live fal Agent SDK retrieval / recovery when funded
  const falKey = process.env.FAL_KEY?.trim();
  if (!falKey) {
    return buildSnapshot(gen);
  }

  let responseId = gen.providerResponseId;
  if (!responseId) {
    try {
      const redis = getRedis();
      const fallbackId = await redis.get<string>(
        redisKey("resp_fallback", gen.id)
      );
      if (fallbackId) {
        responseId = fallbackId;
        await db
          .update(generations)
          .set({ providerResponseId: fallbackId, updatedAt: new Date() })
          .where(eq(generations.id, gen.id));
      } else {
        const reqRaw = await redis.get<string>(redisKey("req", gen.id));
        if (reqRaw) {
          const saved = JSON.parse(reqRaw) as {
            request: AgentRequest;
            providerConnectionId: string | null;
            idempotencyKey: string;
            hasSignedReference: boolean;
          };
          if (saved.hasSignedReference) {
            await settleDailySpend({
              generationId: gen.id,
              settledUsd: null,
              outcome: "failed",
            });
            const failed = await finalizeGenerationTicket({
              generationId: gen.id,
              ownerId,
              outcome: "failed",
              errorCode: "MEDIA_003",
              errorMessage:
                "Reference upload URL may have expired during an interrupted submission. Please submit a new request.",
            });
            return buildSnapshot(failed ?? gen);
          }

          const replayed = await submitExactAgentRequest(
            saved.request,
            saved.idempotencyKey
          );
          responseId = replayed.id;
          await db
            .update(generations)
            .set({
              providerResponseId: replayed.id,
              status: "queued",
              updatedAt: new Date(),
            })
            .where(eq(generations.id, gen.id));
          return syncGenerationFromAgentResponse(gen, ownerId, replayed);
        }
      }
    } catch {
      return buildSnapshot(gen);
    }
  }

  if (!responseId) {
    return buildSnapshot(gen);
  }

  const agentResponse = await retrieveAgentResponse(responseId);
  return syncGenerationFromAgentResponse(gen, ownerId, agentResponse);
}

const STATUS_RANK: Record<GenerationSnapshot["status"], number> = {
  preparing: 0,
  queued: 1,
  generating: 2,
  awaiting_input: 3,
  completed: 4,
  failed: 4,
  cancelled: 4,
};

export async function syncGenerationFromAgentResponse(
  gen: typeof generations.$inferSelect,
  ownerId: string,
  agentResponse: AgentResponseView
): Promise<GenerationSnapshot> {
  // Terminal states stay terminal across late/duplicate snapshots
  if (
    gen.status === "completed" ||
    gen.status === "failed" ||
    gen.status === "cancelled"
  ) {
    return buildSnapshot(gen);
  }

  const db = getDb();
  const plain = mapAgentResponseToPlainSnapshot(agentResponse, gen.mediaType);

  if (plain.mappedStatus === "queued" || plain.mappedStatus === "generating") {
    if (STATUS_RANK[plain.mappedStatus] > STATUS_RANK[gen.status]) {
      const [next] = await db
        .update(generations)
        .set({ status: plain.mappedStatus, updatedAt: new Date() })
        .where(
          and(
            eq(generations.id, gen.id),
            eq(generations.status, gen.status)
          )
        )
        .returning();
      return buildSnapshot(next ?? gen, plain.outputText || null);
    }
    return buildSnapshot(gen, plain.outputText || null);
  }

  if (plain.mappedStatus === "awaiting_input") {
    const [sourceMsg] = await db
      .select({ pendingQuestion: messages.pendingQuestion })
      .from(messages)
      .where(eq(messages.id, gen.sourceMessageId))
      .limit(1);

    const existingPending =
      (sourceMsg?.pendingQuestion as PendingQuestionPayload | null) ?? null;

    const mergedPending: PendingQuestionPayload = {
      ...(plain.pendingQuestion ?? {
        prompt: "Clarification needed to continue.",
      }),
      ...(existingPending?.sourceAssetId
        ? { sourceAssetId: existingPending.sourceAssetId }
        : {}),
    };

    await db
      .update(messages)
      .set({ pendingQuestion: mergedPending })
      .where(eq(messages.id, gen.sourceMessageId));

    const [next] = await db
      .update(generations)
      .set({ status: "awaiting_input", updatedAt: new Date() })
      .where(eq(generations.id, gen.id))
      .returning();

    return buildSnapshot(next ?? gen, plain.outputText || null);
  }

  if (plain.mappedStatus === "completed") {
    const [existingAsset] = await db
      .select()
      .from(assets)
      .where(eq(assets.generationId, gen.id))
      .limit(1);

    const hasMismatchedMediaType =
      Boolean(plain.primaryFile?.url) &&
      plain.primaryFile!.mediaType !== gen.mediaType;

    const costInfo = extractCostClassification(agentResponse);

    if (hasMismatchedMediaType) {
      await settleDailySpend({
        generationId: gen.id,
        settledUsd: costInfo.settledUsd,
        isEstimateOnly: costInfo.isEstimateOnly,
        outcome: "failed",
      });
      const failed = await finalizeGenerationTicket({
        generationId: gen.id,
        ownerId,
        outcome: "failed",
        errorCode: "GEN_002",
        errorMessage: `Expected ${gen.mediaType} output but received ${plain.primaryFile!.mediaType}.`,
      });
      return buildSnapshot(failed ?? gen, plain.outputText || null);
    }

    if (!existingAsset && plain.primaryFile?.url) {
      const [sourceMsg] = await db
        .select({ pendingQuestion: messages.pendingQuestion })
        .from(messages)
        .where(eq(messages.id, gen.sourceMessageId))
        .limit(1);
      const sourceAssetId =
        (sourceMsg?.pendingQuestion as PendingQuestionPayload | null)
          ?.sourceAssetId ?? null;

      await db.insert(assets).values({
        ownerId,
        generationId: gen.id,
        sourceAssetId,
        mediaType: plain.primaryFile.mediaType,
        storageKey: plain.primaryFile.url,
        mimeType: plain.primaryFile.mimeType,
        width: plain.primaryFile.width,
        height: plain.primaryFile.height,
        durationMs: plain.primaryFile.durationMs,
      });
    }

    if (!existingAsset && !plain.primaryFile?.url && !plain.outputText) {
      await settleDailySpend({
        generationId: gen.id,
        settledUsd: costInfo.settledUsd,
        isEstimateOnly: costInfo.isEstimateOnly,
        outcome: "failed",
      });
      const failed = await finalizeGenerationTicket({
        generationId: gen.id,
        ownerId,
        outcome: "failed",
        errorCode: "GEN_002",
        errorMessage:
          "Agent completed without returning an artifact or text response.",
      });
      return buildSnapshot(failed ?? gen);
    }

    const isTextOnly = !existingAsset && !plain.primaryFile?.url && Boolean(plain.outputText);

    await settleDailySpend({
      generationId: gen.id,
      settledUsd: costInfo.settledUsd,
      isEstimateOnly: costInfo.isEstimateOnly,
      outcome: "completed",
    });

    const completed = await finalizeGenerationTicket({
      generationId: gen.id,
      ownerId,
      outcome: "completed",
      consumeTicket: !isTextOnly,
    });

    if (plain.outputText) {
      const [existingAssistant] = await db
        .select({ id: messages.id })
        .from(messages)
        .where(
          and(
            eq(messages.conversationId, gen.conversationId),
            eq(messages.role, "assistant"),
            eq(messages.content, plain.outputText)
          )
        )
        .limit(1);

      if (!existingAssistant) {
        await db.insert(messages).values({
          conversationId: gen.conversationId,
          ownerId,
          role: "assistant",
          content: plain.outputText,
        });
      }
    }

    return buildSnapshot(completed ?? gen, plain.outputText || null);
  }

  if (plain.mappedStatus === "cancelled") {
    await settleDailySpend({
      generationId: gen.id,
      settledUsd: plain.usage?.cost?.settled ?? null,
      outcome: "cancelled",
    });
    const cancelled = await finalizeGenerationTicket({
      generationId: gen.id,
      ownerId,
      outcome: "cancelled",
      errorCode: plain.errorCode ?? "CANCELLED",
      errorMessage: plain.errorMessage ?? "Generation was cancelled.",
    });
    return buildSnapshot(cancelled ?? gen, plain.outputText || null);
  }

  await settleDailySpend({
    generationId: gen.id,
    settledUsd: plain.usage?.cost?.settled ?? null,
    outcome: "failed",
  });

  const failed = await finalizeGenerationTicket({
    generationId: gen.id,
    ownerId,
    outcome: "failed",
    errorCode: plain.errorCode ?? "GEN_002",
    errorMessage:
      plain.errorMessage ?? "Generation could not be completed by agent.",
  });
  return buildSnapshot(failed ?? gen, plain.outputText || null);
}

export async function respondToGenerationQuestion(params: {
  generationId: string;
  ownerId: string;
  ownerEmail?: string | null;
  decision: "approve" | "decline";
  answer?: string;
}) {
  const gen = await getOwnedGeneration(params.ownerId, params.generationId);
  if (!gen) return null;

  if (gen.status !== "awaiting_input") {
    return buildSnapshot(gen);
  }

  const isSimulated = Boolean(gen.providerResponseId?.startsWith("sim:"));

  if (!isSimulated && gen.providerResponseId && process.env.FAL_KEY?.trim()) {
    if (params.decision === "approve") {
      if (
        (await isGlobalGenerationPaused()) ||
        !isUserAuthorizedForPaidGeneration(params.ownerEmail)
      ) {
        return buildSnapshot(gen);
      }
      const spendSnap = await getDailySpendSnapshot();
      if (spendSnap.remainingUsd <= 0) {
        return buildSnapshot(gen);
      }
    }

    const db = getDb();
    // Atomic claim: prevent repeated approval clicks from authorizing work twice
    const [claimed] = await db
      .update(generations)
      .set({ status: "generating", updatedAt: new Date() })
      .where(
        and(
          eq(generations.id, gen.id),
          eq(generations.ownerId, params.ownerId),
          eq(generations.status, "awaiting_input")
        )
      )
      .returning();

    if (!claimed) {
      const latest = await getOwnedGeneration(params.ownerId, gen.id);
      return buildSnapshot(latest ?? gen);
    }

    const [sourceMsg] = await db
      .select({ pendingQuestion: messages.pendingQuestion })
      .from(messages)
      .where(eq(messages.id, gen.sourceMessageId))
      .limit(1);

    const pending =
      (sourceMsg?.pendingQuestion as PendingQuestionPayload | null) ?? null;

    if (params.decision === "decline" && pending?.kind !== "approval") {
      try {
        const cancelledView = await cancelAgentResponse(gen.providerResponseId);
        return syncGenerationFromAgentResponse(
          claimed,
          params.ownerId,
          cancelledView
        );
      } catch {
        const cancelled = await finalizeGenerationTicket({
          generationId: gen.id,
          ownerId: params.ownerId,
          outcome: "cancelled",
          errorCode: "USER_DECLINED",
          errorMessage: "Action declined by user.",
        });
        return buildSnapshot(cancelled ?? claimed);
      }
    }

    if (pending?.inputRequestId) {
      const answer = buildAgentAnswerFromUserResponse({
        pendingQuestion: pending,
        decision: params.decision,
        answerText: params.answer,
      });

      const updatedView = await answerAgentInput({
        responseId: gen.providerResponseId,
        inputRequestId: pending.inputRequestId,
        answer,
      });

      return syncGenerationFromAgentResponse(
        claimed,
        params.ownerId,
        updatedView
      );
    }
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
