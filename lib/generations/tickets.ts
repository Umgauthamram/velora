import { and, eq, inArray, sql } from "drizzle-orm";
import { getDb } from "../db/index.ts";
import { creditLedger, generations, users } from "../db/schema.ts";

export interface BudgetStatus {
  dailyBudgetUsd: number;
  hasApprovedBudget: boolean;
  videoEnabled: boolean;
  videoDisabledReason: string | null;
}

export function getBudgetStatus(): BudgetStatus {
  const raw = process.env.AI_DAILY_BUDGET_USD?.trim() ?? "0";
  const parsed = Number(raw);
  const dailyBudgetUsd = Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  const hasApprovedBudget = dailyBudgetUsd > 0;

  return {
    dailyBudgetUsd,
    hasApprovedBudget,
    videoEnabled: hasApprovedBudget,
    videoDisabledReason: hasApprovedBudget
      ? null
      : "Video generation is disabled until a video budget is approved.",
  };
}

export type ReserveTicketResult =
  | {
      ok: true;
      generation: typeof generations.$inferSelect;
      deduplicated: boolean;
    }
  | {
      ok: false;
      code:
        | "VIDEO_BUDGET_MISSING"
        | "ACTIVE_JOB_EXISTS"
        | "GLOBAL_CONCURRENCY_LIMIT"
        | "INSUFFICIENT_TICKETS"
        | "ACCOUNT_RESTRICTED";
      message: string;
    };

function getMaxConcurrentGenerations(): number {
  const parsed = Number(process.env.MAX_CONCURRENT_GENERATIONS?.trim() ?? "1");
  return Number.isFinite(parsed) && parsed >= 1 ? Math.floor(parsed) : 1;
}

export async function reserveGenerationTicket(params: {
  ownerId: string;
  conversationId: string;
  sourceMessageId: string;
  clientSubmissionId: string;
  mediaType: "image" | "video";
  model: string;
  prompt: string;
  isDemo?: boolean;
}): Promise<ReserveTicketResult> {
  const db = getDb();

  // 1. Idempotency check on clientSubmissionId for this owner
  const [existingBySubmission] = await db
    .select()
    .from(generations)
    .where(
      and(
        eq(generations.ownerId, params.ownerId),
        eq(generations.clientSubmissionId, params.clientSubmissionId)
      )
    )
    .limit(1);

  if (existingBySubmission) {
    return { ok: true, generation: existingBySubmission, deduplicated: true };
  }

  // 2. Budget check for live video
  if (params.mediaType === "video" && !params.isDemo) {
    const budget = getBudgetStatus();
    if (!budget.videoEnabled) {
      return {
        ok: false,
        code: "VIDEO_BUDGET_MISSING",
        message:
          budget.videoDisabledReason ??
          "Video generation is disabled until a video budget is approved.",
      };
    }
  }

  // 3. Atomic ticket reservation in users table (checks no active user job + global concurrency)
  const maxConcurrent = getMaxConcurrentGenerations();
  const reservedUser = params.isDemo
    ? await db
        .update(users)
        .set({ updatedAt: new Date() })
        .where(
          and(
            eq(users.id, params.ownerId),
            eq(users.status, "active"),
            sql`NOT EXISTS (
              SELECT 1 FROM generations g
              WHERE g.owner_id = ${params.ownerId}
                AND g.status IN ('preparing', 'queued', 'generating', 'awaiting_input')
            )`
          )
        )
        .returning({ id: users.id })
    : params.mediaType === "image"
      ? await db
          .update(users)
          .set({
            reservedImageTickets: sql`${users.reservedImageTickets} + 1`,
            updatedAt: new Date(),
          })
          .where(
            and(
              eq(users.id, params.ownerId),
              eq(users.status, "active"),
              sql`(${users.imageTickets} - ${users.reservedImageTickets}) >= 1`,
              sql`NOT EXISTS (
                SELECT 1 FROM generations g
                WHERE g.owner_id = ${params.ownerId}
                  AND g.status IN ('preparing', 'queued', 'generating', 'awaiting_input')
              )`,
              sql`(
                SELECT count(*)::int FROM generations g2
                WHERE g2.status IN ('preparing', 'queued', 'generating', 'awaiting_input')
              ) < ${maxConcurrent}`
            )
          )
          .returning({ id: users.id })
      : await db
          .update(users)
          .set({
            reservedVideoTickets: sql`${users.reservedVideoTickets} + 1`,
            updatedAt: new Date(),
          })
          .where(
            and(
              eq(users.id, params.ownerId),
              eq(users.status, "active"),
              sql`(${users.videoTickets} - ${users.reservedVideoTickets}) >= 1`,
              sql`NOT EXISTS (
                SELECT 1 FROM generations g
                WHERE g.owner_id = ${params.ownerId}
                  AND g.status IN ('preparing', 'queued', 'generating', 'awaiting_input')
              )`,
              sql`(
                SELECT count(*)::int FROM generations g2
                WHERE g2.status IN ('preparing', 'queued', 'generating', 'awaiting_input')
              ) < ${maxConcurrent}`
            )
          )
          .returning({ id: users.id });

  if (reservedUser.length === 0) {
    const [currentUser] = await db
      .select({
        status: users.status,
        imageTickets: users.imageTickets,
        reservedImageTickets: users.reservedImageTickets,
        videoTickets: users.videoTickets,
        reservedVideoTickets: users.reservedVideoTickets,
      })
      .from(users)
      .where(eq(users.id, params.ownerId))
      .limit(1);

    if (!currentUser || currentUser.status !== "active") {
      return {
        ok: false,
        code: "ACCOUNT_RESTRICTED",
        message: "This account cannot start a generation.",
      };
    }

    const [activeJob] = await db
      .select({ id: generations.id })
      .from(generations)
      .where(
        and(
          eq(generations.ownerId, params.ownerId),
          inArray(generations.status, [
            "preparing",
            "queued",
            "generating",
            "awaiting_input",
          ])
        )
      )
      .limit(1);

    if (activeJob) {
      return {
        ok: false,
        code: "ACTIVE_JOB_EXISTS",
        message: "This request is already running.",
      };
    }

    const [globalCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(generations)
      .where(
        inArray(generations.status, [
          "preparing",
          "queued",
          "generating",
          "awaiting_input",
        ])
      );

    if ((globalCount?.count ?? 0) >= maxConcurrent) {
      return {
        ok: false,
        code: "GLOBAL_CONCURRENCY_LIMIT",
        message: "The studio is currently at capacity. Please try again in a moment.",
      };
    }

    return {
      ok: false,
      code: "INSUFFICIENT_TICKETS",
      message:
        params.mediaType === "image"
          ? "Your image allowance is used up."
          : "Your video allowance is used up.",
    };
  }

  // 4. Insert generation job (protected by generations_one_active_per_user_uidx)
  try {
    const [created] = await db
      .insert(generations)
      .values({
        ownerId: params.ownerId,
        conversationId: params.conversationId,
        sourceMessageId: params.sourceMessageId,
        clientSubmissionId: params.clientSubmissionId,
        mediaType: params.mediaType,
        model: params.model,
        prompt: params.prompt,
        status: "preparing",
      })
      .returning();

    return { ok: true, generation: created, deduplicated: false };
  } catch (err) {
    // Release the reserved ticket if insert hit a race/constraint
    if (params.mediaType === "image") {
      await db
        .update(users)
        .set({
          reservedImageTickets: sql`GREATEST(0, ${users.reservedImageTickets} - 1)`,
          updatedAt: new Date(),
        })
        .where(eq(users.id, params.ownerId));
    } else {
      await db
        .update(users)
        .set({
          reservedVideoTickets: sql`GREATEST(0, ${users.reservedVideoTickets} - 1)`,
          updatedAt: new Date(),
        })
        .where(eq(users.id, params.ownerId));
    }

    const [activeJob] = await db
      .select({ id: generations.id })
      .from(generations)
      .where(
        and(
          eq(generations.ownerId, params.ownerId),
          inArray(generations.status, [
            "preparing",
            "queued",
            "generating",
            "awaiting_input",
          ])
        )
      )
      .limit(1);

    if (activeJob) {
      return {
        ok: false,
        code: "ACTIVE_JOB_EXISTS",
        message: "This request is already running.",
      };
    }

    const [globalCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(generations)
      .where(
        inArray(generations.status, [
          "preparing",
          "queued",
          "generating",
          "awaiting_input",
        ])
      );

    if ((globalCount?.count ?? 0) >= maxConcurrent) {
      return {
        ok: false,
        code: "GLOBAL_CONCURRENCY_LIMIT",
        message: "The studio is currently at capacity. Please try again in a moment.",
      };
    }

    throw err;
  }
}

export async function finalizeGenerationTicket(params: {
  generationId: string;
  ownerId: string;
  outcome: "completed" | "failed" | "cancelled";
  isSimulated?: boolean;
  consumeTicket?: boolean;
  errorCode?: string;
  errorMessage?: string;
}) {
  const db = getDb();

  const [gen] = await db
    .select()
    .from(generations)
    .where(
      and(
        eq(generations.id, params.generationId),
        eq(generations.ownerId, params.ownerId)
      )
    )
    .limit(1);

  if (!gen) return null;

  if (
    gen.status === "completed" ||
    gen.status === "failed" ||
    gen.status === "cancelled"
  ) {
    return gen;
  }

  const [updatedGen] = await db
    .update(generations)
    .set({
      status: params.outcome,
      errorCode: params.errorCode ?? null,
      errorMessage: params.errorMessage ?? null,
      completedAt: params.outcome === "completed" ? new Date() : null,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(generations.id, params.generationId),
        inArray(generations.status, [
          "preparing",
          "queued",
          "generating",
          "awaiting_input",
        ])
      )
    )
    .returning();

  if (!updatedGen) return gen;

  const shouldConsume =
    params.outcome === "completed" &&
    !params.isSimulated &&
    params.consumeTicket !== false;

  if (shouldConsume) {
    if (gen.mediaType === "image") {
      const [u] = await db
        .update(users)
        .set({
          imageTickets: sql`GREATEST(0, ${users.imageTickets} - 1)`,
          reservedImageTickets: sql`GREATEST(0, ${users.reservedImageTickets} - 1)`,
          updatedAt: new Date(),
        })
        .where(eq(users.id, params.ownerId))
        .returning({ imageTickets: users.imageTickets });

      if (u) {
        await db
          .insert(creditLedger)
          .values({
            userId: params.ownerId,
            actorId: params.ownerId,
            eventId: `consume:${gen.id}`,
            ticketType: "image",
            delta: -1,
            balanceBefore: u.imageTickets + 1,
            balanceAfter: u.imageTickets,
            reason: `Completed image generation ${gen.id}`,
          })
          .onConflictDoNothing();
      }
    } else {
      const [u] = await db
        .update(users)
        .set({
          videoTickets: sql`GREATEST(0, ${users.videoTickets} - 1)`,
          reservedVideoTickets: sql`GREATEST(0, ${users.reservedVideoTickets} - 1)`,
          updatedAt: new Date(),
        })
        .where(eq(users.id, params.ownerId))
        .returning({ videoTickets: users.videoTickets });

      if (u) {
        await db
          .insert(creditLedger)
          .values({
            userId: params.ownerId,
            actorId: params.ownerId,
            eventId: `consume:${gen.id}`,
            ticketType: "video",
            delta: -1,
            balanceBefore: u.videoTickets + 1,
            balanceAfter: u.videoTickets,
            reason: `Completed video generation ${gen.id}`,
          })
          .onConflictDoNothing();
      }
    }
  } else {
    if (params.isSimulated) {
      return updatedGen;
    }

    // Failed, cancelled, or text-only: release reservation without consuming ticket.
    if (gen.mediaType === "image") {
      await db
        .update(users)
        .set({
          reservedImageTickets: sql`GREATEST(0, ${users.reservedImageTickets} - 1)`,
          updatedAt: new Date(),
        })
        .where(eq(users.id, params.ownerId));
    } else {
      await db
        .update(users)
        .set({
          reservedVideoTickets: sql`GREATEST(0, ${users.reservedVideoTickets} - 1)`,
          updatedAt: new Date(),
        })
        .where(eq(users.id, params.ownerId));
    }
  }

  return updatedGen;
}
