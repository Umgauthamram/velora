import { and, desc, eq } from "drizzle-orm";
import { getDb } from "./index.ts";
import {
  assets,
  conversations,
  generations,
  projects,
} from "./schema.ts";

export async function getOwnedConversation(
  ownerId: string,
  conversationId: string
) {
  const db = getDb();
  const [row] = await db
    .select()
    .from(conversations)
    .where(
      and(
        eq(conversations.id, conversationId),
        eq(conversations.ownerId, ownerId)
      )
    )
    .limit(1);
  return row ?? null;
}

export async function listOwnedConversations(ownerId: string, limit = 50) {
  const db = getDb();
  return db
    .select()
    .from(conversations)
    .where(eq(conversations.ownerId, ownerId))
    .orderBy(desc(conversations.updatedAt))
    .limit(limit);
}

export async function getOwnedProject(ownerId: string, projectId: string) {
  const db = getDb();
  const [row] = await db
    .select()
    .from(projects)
    .where(and(eq(projects.id, projectId), eq(projects.ownerId, ownerId)))
    .limit(1);
  return row ?? null;
}

export async function listOwnedProjects(ownerId: string, limit = 50) {
  const db = getDb();
  return db
    .select()
    .from(projects)
    .where(eq(projects.ownerId, ownerId))
    .orderBy(desc(projects.updatedAt))
    .limit(limit);
}

export async function getOwnedAsset(ownerId: string, assetId: string) {
  const db = getDb();
  const [row] = await db
    .select()
    .from(assets)
    .where(and(eq(assets.id, assetId), eq(assets.ownerId, ownerId)))
    .limit(1);
  return row ?? null;
}

export async function getOwnedGeneration(
  ownerId: string,
  generationId: string
) {
  const db = getDb();
  const [row] = await db
    .select()
    .from(generations)
    .where(
      and(eq(generations.id, generationId), eq(generations.ownerId, ownerId))
    )
    .limit(1);
  return row ?? null;
}
