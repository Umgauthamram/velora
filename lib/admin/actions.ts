import { and, count, desc, eq, ilike, inArray, or, sql } from "drizzle-orm";
import crypto from "node:crypto";
import { revokeAllUserSessions } from "../auth/session.ts";
import { getDb } from "../db/index.ts";
import { creditLedger, generations, users } from "../db/schema.ts";

export async function getAdminOverview() {
  const db = getDb();

  const [[userStats], [genStats], [activeStats], [failedStats]] =
    await Promise.all([
      db.select({ total: count() }).from(users),
      db.select({ total: count() }).from(generations),
      db
        .select({ total: count() })
        .from(generations)
        .where(
          inArray(generations.status, [
            "preparing",
            "queued",
            "generating",
            "awaiting_input",
          ])
        ),
      db
        .select({ total: count() })
        .from(generations)
        .where(eq(generations.status, "failed")),
    ]);

  // Sanitized request metadata only — never return private prompts or media URLs.
  const recentRequests = await db
    .select({
      id: generations.id,
      ownerEmail: users.email,
      mediaType: generations.mediaType,
      model: generations.model,
      status: generations.status,
      errorCode: generations.errorCode,
      createdAt: generations.createdAt,
      completedAt: generations.completedAt,
    })
    .from(generations)
    .innerJoin(users, eq(generations.ownerId, users.id))
    .orderBy(desc(generations.createdAt))
    .limit(25);

  const recentLedger = await db
    .select({
      id: creditLedger.id,
      eventId: creditLedger.eventId,
      userEmail: users.email,
      ticketType: creditLedger.ticketType,
      delta: creditLedger.delta,
      balanceBefore: creditLedger.balanceBefore,
      balanceAfter: creditLedger.balanceAfter,
      reason: creditLedger.reason,
      createdAt: creditLedger.createdAt,
    })
    .from(creditLedger)
    .innerJoin(users, eq(creditLedger.userId, users.id))
    .orderBy(desc(creditLedger.createdAt))
    .limit(30);

  const falKey = process.env.FAL_KEY?.trim() ?? "";
  const billingKey = process.env.FAL_BILLING_KEY?.trim() ?? "";
  const dailyBudget = Number(process.env.AI_DAILY_BUDGET_USD?.trim() ?? "0");

  return {
    counts: {
      users: Number(userStats?.total ?? 0),
      requests: Number(genStats?.total ?? 0),
      activeJobs: Number(activeStats?.total ?? 0),
      failures: Number(failedStats?.total ?? 0),
    },
    provider: {
      alias: "default-fal",
      hasApiKey: Boolean(falKey),
      keyFingerprint: falKey ? `****${falKey.slice(-4)}` : "Not configured",
      billingStatus: billingKey
        ? "Billing key configured"
        : "Balance unavailable",
      dailyBudgetUsd: Number.isFinite(dailyBudget) ? dailyBudget : 0,
      checkedAt: new Date().toISOString(),
    },
    recentRequests: recentRequests.map((r) => ({
      id: r.id,
      ownerEmail: r.ownerEmail,
      mediaType: r.mediaType,
      model: r.model,
      status: r.status,
      errorCode: r.errorCode,
      createdAt: r.createdAt.toISOString(),
      durationMs: r.completedAt
        ? Math.max(0, r.completedAt.getTime() - r.createdAt.getTime())
        : null,
    })),
    recentLedger: recentLedger.map((l) => ({
      ...l,
      createdAt: l.createdAt.toISOString(),
    })),
  };
}

export async function listAdminUsers(query = "") {
  const db = getDb();
  const trimmed = query.trim();

  const rows = await db
    .select({
      id: users.id,
      email: users.email,
      displayName: users.displayName,
      role: users.role,
      status: users.status,
      imageTickets: users.imageTickets,
      reservedImageTickets: users.reservedImageTickets,
      videoTickets: users.videoTickets,
      reservedVideoTickets: users.reservedVideoTickets,
      createdAt: users.createdAt,
    })
    .from(users)
    .where(
      trimmed
        ? or(
            ilike(users.email, `%${trimmed}%`),
            ilike(users.displayName, `%${trimmed}%`)
          )
        : undefined
    )
    .orderBy(desc(users.createdAt))
    .limit(50);

  return rows.map((u) => ({
    ...u,
    createdAt: u.createdAt.toISOString(),
  }));
}

export async function grantTicketsWithLedger(params: {
  actorId: string;
  targetUserId: string;
  ticketType: "image" | "video";
  delta: number;
  reason: string;
  eventId?: string;
}) {
  const reason = params.reason.trim();
  if (!reason) {
    return {
      ok: false as const,
      status: 422,
      message: "A reason is required for ticket adjustments.",
    };
  }
  if (!Number.isInteger(params.delta) || params.delta === 0) {
    return {
      ok: false as const,
      status: 422,
      message: "Ticket adjustment must be a non-zero whole number.",
    };
  }

  const db = getDb();
  const eventId = params.eventId ?? `admin:${crypto.randomUUID()}`;

  const [existingEvent] = await db
    .select({ id: creditLedger.id })
    .from(creditLedger)
    .where(eq(creditLedger.eventId, eventId))
    .limit(1);

  if (existingEvent) {
    return {
      ok: false as const,
      status: 409,
      message: "Duplicate grant event.",
    };
  }

  // Never let a deduction remove a reserved ticket.
  const updated =
    params.ticketType === "image"
      ? await db
          .update(users)
          .set({
            imageTickets: sql`${users.imageTickets} + ${params.delta}`,
            updatedAt: new Date(),
          })
          .where(
            and(
              eq(users.id, params.targetUserId),
              sql`(${users.imageTickets} + ${params.delta}) >= ${users.reservedImageTickets}`
            )
          )
          .returning({
            after: users.imageTickets,
          })
      : await db
          .update(users)
          .set({
            videoTickets: sql`${users.videoTickets} + ${params.delta}`,
            updatedAt: new Date(),
          })
          .where(
            and(
              eq(users.id, params.targetUserId),
              sql`(${users.videoTickets} + ${params.delta}) >= ${users.reservedVideoTickets}`
            )
          )
          .returning({
            after: users.videoTickets,
          });

  if (updated.length === 0) {
    return {
      ok: false as const,
      status: 409,
      message:
        "Cannot reduce allowance below currently reserved tickets (or user not found).",
    };
  }

  const balanceAfter = updated[0].after;
  const balanceBefore = balanceAfter - params.delta;

  await db.insert(creditLedger).values({
    userId: params.targetUserId,
    actorId: params.actorId,
    eventId,
    ticketType: params.ticketType,
    delta: params.delta,
    balanceBefore,
    balanceAfter,
    reason,
  });

  return {
    ok: true as const,
    balanceBefore,
    balanceAfter,
  };
}

export async function updateAdminUserAccount(params: {
  actorRole: "admin" | "super_admin";
  targetUserId: string;
  status?: "active" | "suspended" | "generation_paused";
  role?: "user" | "admin" | "super_admin";
  revokeSessions?: boolean;
  reason: string;
}) {
  const reason = params.reason.trim();
  if (!reason) {
    return {
      ok: false as const,
      status: 422,
      message: "A reason is required for sensitive account changes.",
    };
  }

  const db = getDb();
  const [target] = await db
    .select()
    .from(users)
    .where(eq(users.id, params.targetUserId))
    .limit(1);

  if (!target) {
    return { ok: false as const, status: 404, message: "User not found." };
  }

  if (target.role !== "user" && params.actorRole !== "super_admin") {
    return {
      ok: false as const,
      status: 403,
      message: "Only super admins can modify admin accounts.",
    };
  }

  if (params.role && params.actorRole !== "super_admin") {
    return {
      ok: false as const,
      status: 403,
      message: "Only super admins can change account roles.",
    };
  }

  // Protect the last super_admin from demotion or suspension.
  const willRemoveSuperAdmin =
    target.role === "super_admin" &&
    ((params.role && params.role !== "super_admin") ||
      params.status === "suspended");

  if (willRemoveSuperAdmin) {
    const [superCount] = await db
      .select({ total: count() })
      .from(users)
      .where(
        and(eq(users.role, "super_admin"), eq(users.status, "active"))
      );
    if (Number(superCount?.total ?? 0) <= 1) {
      return {
        ok: false as const,
        status: 409,
        message: "Cannot suspend or demote the last active super admin.",
      };
    }
  }

  if (params.status || params.role) {
    await db
      .update(users)
      .set({
        status: params.status ?? target.status,
        role: params.role ?? target.role,
        updatedAt: new Date(),
      })
      .where(eq(users.id, target.id));
  }

  if (params.revokeSessions || params.status === "suspended" || params.role) {
    await revokeAllUserSessions(target.id);
  }

  return { ok: true as const };
}
