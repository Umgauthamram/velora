import { and, eq, inArray, sql } from "drizzle-orm";
import { getTransactionalDb } from "../db/index.ts";
import { creditLedger, generations, users } from "../db/schema.ts";

const GLOBAL_ADMISSION_LOCK_SQL = sql.raw("SELECT pg_advisory_xact_lock(74839201)");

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

  const maxConcurrent = getMaxConcurrentGenerations();
  const txDb = getTransactionalDb();

  return txDb.transaction(async (tx) => {
    // Serialize global admission across all users so MAX_CONCURRENT_GENERATIONS is race-free
    await tx.execute(GLOBAL_ADMISSION_LOCK_SQL);

    // 1. Idempotency check on clientSubmissionId for this owner
    const [existingBySubmission] = await tx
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
      return {
        ok: true as const,
        generation: existingBySubmission,
        deduplicated: true,
      };
    }

    // 2. Check user status & per-user active job
    const [currentUser] = await tx
      .select({
        id: users.id,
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
        ok: false as const,
        code: "ACCOUNT_RESTRICTED" as const,
        message: "This account cannot start a generation.",
      };
    }

    const [activeUserJob] = await tx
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

    if (activeUserJob) {
      return {
        ok: false as const,
        code: "ACTIVE_JOB_EXISTS" as const,
        message: "This request is already running.",
      };
    }

    // 3. Check global concurrency across all users (for live paid work)
    if (!params.isDemo) {
      const [globalCount] = await tx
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
          ok: false as const,
          code: "GLOBAL_CONCURRENCY_LIMIT" as const,
          message:
            "The studio is currently at capacity. Please try again in a moment.",
        };
      }

      // 4. Reserve ticket atomically within the same transaction
      if (params.mediaType === "image") {
        if (currentUser.imageTickets - currentUser.reservedImageTickets < 1) {
          return {
            ok: false as const,
            code: "INSUFFICIENT_TICKETS" as const,
            message: "Your image allowance is used up.",
          };
        }

        await tx
          .update(users)
          .set({
            reservedImageTickets: sql`${users.reservedImageTickets} + 1`,
            updatedAt: new Date(),
          })
          .where(eq(users.id, params.ownerId));
      } else {
        if (currentUser.videoTickets - currentUser.reservedVideoTickets < 1) {
          return {
            ok: false as const,
            code: "INSUFFICIENT_TICKETS" as const,
            message: "Your video allowance is used up.",
          };
        }

        await tx
          .update(users)
          .set({
            reservedVideoTickets: sql`${users.reservedVideoTickets} + 1`,
            updatedAt: new Date(),
          })
          .where(eq(users.id, params.ownerId));
      }
    }

    // 5. Insert generation job inside the same transaction
    const [created] = await tx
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

    return { ok: true as const, generation: created, deduplicated: false };
  });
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
  const txDb = getTransactionalDb();

  return txDb.transaction(async (tx) => {
    const [gen] = await tx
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

    const [updatedGen] = await tx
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

    if (params.isSimulated) {
      return updatedGen;
    }

    const shouldConsume =
      params.outcome === "completed" && params.consumeTicket !== false;

    if (shouldConsume) {
      if (gen.mediaType === "image") {
        const [u] = await tx
          .update(users)
          .set({
            imageTickets: sql`GREATEST(0, ${users.imageTickets} - 1)`,
            reservedImageTickets: sql`GREATEST(0, ${users.reservedImageTickets} - 1)`,
            updatedAt: new Date(),
          })
          .where(eq(users.id, params.ownerId))
          .returning({ imageTickets: users.imageTickets });

        if (u) {
          await tx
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
        const [u] = await tx
          .update(users)
          .set({
            videoTickets: sql`GREATEST(0, ${users.videoTickets} - 1)`,
            reservedVideoTickets: sql`GREATEST(0, ${users.reservedVideoTickets} - 1)`,
            updatedAt: new Date(),
          })
          .where(eq(users.id, params.ownerId))
          .returning({ videoTickets: users.videoTickets });

        if (u) {
          await tx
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
      // Failed, cancelled, or text-only: release reservation without consuming ticket.
      if (gen.mediaType === "image") {
        await tx
          .update(users)
          .set({
            reservedImageTickets: sql`GREATEST(0, ${users.reservedImageTickets} - 1)`,
            updatedAt: new Date(),
          })
          .where(eq(users.id, params.ownerId));
      } else {
        await tx
          .update(users)
          .set({
            reservedVideoTickets: sql`GREATEST(0, ${users.reservedVideoTickets} - 1)`,
            updatedAt: new Date(),
          })
          .where(eq(users.id, params.ownerId));
      }
    }

    return updatedGen;
  });
}
