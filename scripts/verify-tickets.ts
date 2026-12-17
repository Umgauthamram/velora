import { eq } from "drizzle-orm";
import crypto from "node:crypto";
import { getDb } from "../lib/db/index.ts";
import { conversations, messages, users } from "../lib/db/schema.ts";
import {
  finalizeGenerationTicket,
  getBudgetStatus,
  reserveGenerationTicket,
} from "../lib/generations/tickets.ts";

async function main() {
  const db = getDb();
  const suffix = crypto.randomUUID().slice(0, 8);

  const [reviewer] = await db
    .insert(users)
    .values({
      email: `reviewer-${suffix}@example.test`,
      displayName: "Reviewer Test",
      imageTickets: 1,
      videoTickets: 1,
    })
    .returning();

  try {
    const [conv] = await db
      .insert(conversations)
      .values({ ownerId: reviewer.id, title: "Ticket Race Test" })
      .returning();

    const [msg] = await db
      .insert(messages)
      .values({
        conversationId: conv.id,
        ownerId: reviewer.id,
        role: "user",
        content: "Test prompt",
      })
      .returning();

    // Two concurrent tabs competing for the last 1 image ticket
    const [tab1, tab2] = await Promise.all([
      reserveGenerationTicket({
        ownerId: reviewer.id,
        conversationId: conv.id,
        sourceMessageId: msg.id,
        clientSubmissionId: `tab1-${suffix}`,
        mediaType: "image",
        model: "fal-ai/flux/dev",
        prompt: "Test prompt",
      }),
      reserveGenerationTicket({
        ownerId: reviewer.id,
        conversationId: conv.id,
        sourceMessageId: msg.id,
        clientSubmissionId: `tab2-${suffix}`,
        mediaType: "image",
        model: "fal-ai/flux/dev",
        prompt: "Test prompt",
      }),
    ]);

    const successes = [tab1, tab2].filter((r) => r.ok);
    const failures = [tab1, tab2].filter((r) => !r.ok);

    if (successes.length !== 1 || failures.length !== 1) {
      throw new Error(
        `Expected exactly 1 success and 1 failure, got ${successes.length} successes`
      );
    }

    const winner = successes[0];
    if (winner.ok) {
      await finalizeGenerationTicket({
        generationId: winner.generation.id,
        ownerId: reviewer.id,
        outcome: "completed",
      });
    }

    const budget = getBudgetStatus();
    console.log("Ticket concurrency & budget verified:", {
      concurrentWinners: successes.length,
      concurrentBlocked: failures.length,
      blockedCode: failures[0].ok ? null : failures[0].code,
      videoEnabled: budget.videoEnabled,
      videoDisabledReason: budget.videoDisabledReason,
    });
  } finally {
    await db.delete(users).where(eq(users.id, reviewer.id));
  }
}

main().catch((err: unknown) => {
  console.error("Ticket verification failed:", err);
  process.exit(1);
});
