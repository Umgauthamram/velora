import { eq } from "drizzle-orm";
import crypto from "node:crypto";
import { closeTransactionalPool, getDb } from "../lib/db/index.ts";
import {
  conversations,
  creditLedger,
  messages,
  users,
} from "../lib/db/schema.ts";
import {
  finalizeGenerationTicket,
  getBudgetStatus,
  reserveGenerationTicket,
} from "../lib/generations/tickets.ts";

async function main() {
  const db = getDb();
  const suffix = crypto.randomUUID().slice(0, 8);

  const [reviewer1] = await db
    .insert(users)
    .values({
      email: `reviewer1-${suffix}@example.test`,
      displayName: "Reviewer One",
      imageTickets: 1,
      videoTickets: 1,
    })
    .returning();

  const [reviewer2] = await db
    .insert(users)
    .values({
      email: `reviewer2-${suffix}@example.test`,
      displayName: "Reviewer Two",
      imageTickets: 1,
      videoTickets: 1,
    })
    .returning();

  try {
    const [conv1] = await db
      .insert(conversations)
      .values({ ownerId: reviewer1.id, title: "Ticket Race Test 1" })
      .returning();
    const [msg1] = await db
      .insert(messages)
      .values({
        conversationId: conv1.id,
        ownerId: reviewer1.id,
        role: "user",
        content: "Test prompt 1",
      })
      .returning();

    const [conv2] = await db
      .insert(conversations)
      .values({ ownerId: reviewer2.id, title: "Ticket Race Test 2" })
      .returning();
    const [msg2] = await db
      .insert(messages)
      .values({
        conversationId: conv2.id,
        ownerId: reviewer2.id,
        role: "user",
        content: "Test prompt 2",
      })
      .returning();

    // 1. Two concurrent tabs for the same user competing for the last 1 image ticket
    const [tab1, tab2] = await Promise.all([
      reserveGenerationTicket({
        ownerId: reviewer1.id,
        conversationId: conv1.id,
        sourceMessageId: msg1.id,
        clientSubmissionId: `tab1-${suffix}`,
        mediaType: "image",
        model: "fal-agent",
        prompt: "Test prompt 1",
      }),
      reserveGenerationTicket({
        ownerId: reviewer1.id,
        conversationId: conv1.id,
        sourceMessageId: msg1.id,
        clientSubmissionId: `tab2-${suffix}`,
        mediaType: "image",
        model: "fal-agent",
        prompt: "Test prompt 1",
      }),
    ]);

    const tabSuccesses = [tab1, tab2].filter((r) => r.ok);
    const tabFailures = [tab1, tab2].filter((r) => !r.ok);

    if (tabSuccesses.length !== 1 || tabFailures.length !== 1) {
      throw new Error(
        `Expected 1 tab success and 1 failure, got ${tabSuccesses.length}`
      );
    }

    const winner = tabSuccesses[0];
    if (winner.ok) {
      // 2. While reviewer1 holds the only global slot (MAX_CONCURRENT_GENERATIONS=1),
      //    reviewer2 must be blocked by GLOBAL_CONCURRENCY_LIMIT
      const user2Attempt = await reserveGenerationTicket({
        ownerId: reviewer2.id,
        conversationId: conv2.id,
        sourceMessageId: msg2.id,
        clientSubmissionId: `u2-${suffix}`,
        mediaType: "image",
        model: "fal-agent",
        prompt: "Test prompt 2",
      });

      if (
        user2Attempt.ok ||
        user2Attempt.code !== "GLOBAL_CONCURRENCY_LIMIT"
      ) {
        throw new Error(
          `Expected GLOBAL_CONCURRENCY_LIMIT for user2, got ${JSON.stringify(
            user2Attempt
          )}`
        );
      }

      // 3. Two concurrent finalizations on the same job must debit once
      await Promise.all([
        finalizeGenerationTicket({
          generationId: winner.generation.id,
          ownerId: reviewer1.id,
          outcome: "completed",
        }),
        finalizeGenerationTicket({
          generationId: winner.generation.id,
          ownerId: reviewer1.id,
          outcome: "completed",
        }),
      ]);

      const [afterUser1] = await db
        .select({
          imageTickets: users.imageTickets,
          reservedImageTickets: users.reservedImageTickets,
        })
        .from(users)
        .where(eq(users.id, reviewer1.id));

      const ledgerRows = await db
        .select({ id: creditLedger.id })
        .from(creditLedger)
        .where(eq(creditLedger.eventId, `consume:${winner.generation.id}`));

      if (
        afterUser1.imageTickets !== 0 ||
        afterUser1.reservedImageTickets !== 0 ||
        ledgerRows.length !== 1
      ) {
        throw new Error(
          `Concurrent finalization mismatch: tickets=${afterUser1.imageTickets}, reserved=${afterUser1.reservedImageTickets}, ledger=${ledgerRows.length}`
        );
      }
    }

    const budget = getBudgetStatus();
    console.log("Ticket & global concurrency verified against Neon:", {
      sameUserTabWinners: tabSuccesses.length,
      sameUserTabBlockedCode: tabFailures[0].ok ? null : tabFailures[0].code,
      twoUserGlobalSlotBlocked: true,
      concurrentFinalizationLedgerRows: 1,
      videoEnabled: budget.videoEnabled,
    });
  } finally {
    await db.delete(users).where(eq(users.id, reviewer1.id));
    await db.delete(users).where(eq(users.id, reviewer2.id));
    await closeTransactionalPool();
  }
}

main().catch((err: unknown) => {
  console.error("Ticket verification failed:", err);
  process.exit(1);
});
