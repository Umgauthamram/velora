import { asc, eq, inArray } from "drizzle-orm";
import { getDb } from "../db/index.ts";
import { getOwnedConversation } from "../db/ownership.ts";
import { assets, generations, messages } from "../db/schema.ts";
import type { PendingQuestionPayload } from "../fal/agent.ts";
import type { GenerationSnapshot } from "../generations/runner.ts";
import { toBrowserAssetUrl } from "../storage/blob.ts";

export interface LoadedThreadItem {
  id: string;
  role: "user" | "assistant";
  content: string;
  generation?: GenerationSnapshot;
}

export interface LoadedConversationThread {
  id: string;
  title: string;
  items: LoadedThreadItem[];
}

export async function loadOwnedConversationThread(
  ownerId: string,
  conversationId: string
): Promise<LoadedConversationThread | null> {
  const conv = await getOwnedConversation(ownerId, conversationId);
  if (!conv) return null;

  const db = getDb();
  const msgRows = await db
    .select()
    .from(messages)
    .where(eq(messages.conversationId, conv.id))
    .orderBy(asc(messages.createdAt));

  const genRows = await db
    .select()
    .from(generations)
    .where(eq(generations.conversationId, conv.id))
    .orderBy(asc(generations.createdAt));

  const genIds = genRows.map((g) => g.id);
  const assetRows =
    genIds.length > 0
      ? await db
          .select()
          .from(assets)
          .where(inArray(assets.generationId, genIds))
      : [];

  const assetByGenId = new Map(
    assetRows.map((a) => [a.generationId, a] as const)
  );
  const gensByMsgId = new Map<string, (typeof genRows)[number][]>();
  for (const g of genRows) {
    const list = gensByMsgId.get(g.sourceMessageId) ?? [];
    list.push(g);
    gensByMsgId.set(g.sourceMessageId, list);
  }

  const items: LoadedThreadItem[] = [];
  for (const m of msgRows) {
    items.push({
      id: m.id,
      role: m.role === "user" ? "user" : "assistant",
      content: m.content,
    });

    const linkedGens = gensByMsgId.get(m.id) ?? [];
    for (const g of linkedGens) {
      const assetRow = assetByGenId.get(g.id);
      const snapshot: GenerationSnapshot = {
        id: g.id,
        conversationId: g.conversationId,
        status: g.status,
        mediaType: g.mediaType,
        model: g.model,
        prompt: g.prompt,
        providerResponseId: g.providerResponseId,
        isSimulated: Boolean(g.providerResponseId?.startsWith("sim:")),
        errorCode: g.errorCode,
        errorMessage: g.errorMessage,
        pendingQuestion:
          g.status === "awaiting_input" && m.pendingQuestion
            ? (m.pendingQuestion as PendingQuestionPayload)
            : null,
        asset: assetRow
          ? {
              id: assetRow.id,
              mimeType: assetRow.mimeType,
              previewUrl: toBrowserAssetUrl(assetRow.id, assetRow.storageKey),
              sourceAssetId: assetRow.sourceAssetId,
              sourcePreviewUrl: (() => {
                if (!assetRow.sourceAssetId) return null;
                const src = assetRows.find(
                  (a) => a.id === assetRow.sourceAssetId
                );
                return src
                  ? toBrowserAssetUrl(src.id, src.storageKey)
                  : `/api/assets/${assetRow.sourceAssetId}`;
              })(),
            }
          : null,
        createdAt: g.createdAt.toISOString(),
        updatedAt: g.updatedAt.toISOString(),
        completedAt: g.completedAt ? g.completedAt.toISOString() : null,
      };

      items.push({
        id: `gen:${g.id}`,
        role: "assistant",
        content: "",
        generation: snapshot,
      });
    }
  }

  return {
    id: conv.id,
    title: conv.title,
    items,
  };
}
