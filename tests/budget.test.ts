import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const redisStore = new Map<string, unknown>();

vi.mock("../lib/redis/client.ts", () => ({
  redisKey: (...parts: string[]) => ["velora", ...parts].join(":"),
  getRedis: () => ({
    get: async <T>(key: string): Promise<T | null> =>
      (redisStore.get(key) as T | undefined) ?? null,
    set: async (key: string, val: unknown) => {
      redisStore.set(key, val);
      return "OK";
    },
    del: async (key: string) => {
      redisStore.delete(key);
      return 1;
    },
    incrby: async (key: string, delta: number) => {
      const next = Number(redisStore.get(key) ?? 0) + delta;
      redisStore.set(key, next);
      return next;
    },
    decrby: async (key: string, delta: number) => {
      const next = Number(redisStore.get(key) ?? 0) - delta;
      redisStore.set(key, next);
      return next;
    },
    expire: async () => 1,
  }),
}));

import {
  getDailySpendSnapshot,
  getEstimatedMaxCostMicroUsd,
  getUtcDateKey,
  microUsdToUsd,
  reserveDailySpend,
  RESET_TIMEZONE,
  setGlobalGenerationPaused,
  settleDailySpend,
  usdToMicroUsd,
} from "../lib/generations/budget.ts";

describe("precise monetary budget helpers & daily spend enforcement", () => {
  const origBudget = process.env.AI_DAILY_BUDGET_USD;
  const origFalKey = process.env.FAL_KEY;
  const origAllowDemo = process.env.ALLOW_DEMO_SIMULATION;
  const origPause = process.env.AI_GLOBAL_PAUSE;

  beforeEach(() => {
    redisStore.clear();
  });

  afterEach(() => {
    process.env.AI_DAILY_BUDGET_USD = origBudget;
    process.env.FAL_KEY = origFalKey;
    process.env.ALLOW_DEMO_SIMULATION = origAllowDemo;
    process.env.AI_GLOBAL_PAUSE = origPause;
  });

  it("converts USD to integer microUSD without floating-point drift", () => {
    expect(usdToMicroUsd(0.1)).toBe(100_000);
    expect(usdToMicroUsd(0.3)).toBe(300_000);
    expect(usdToMicroUsd(0.1 + 0.2)).toBe(300_000);
    expect(microUsdToUsd(300_000)).toBe(0.3);
    expect(usdToMicroUsd(-5)).toBe(0);
    expect(usdToMicroUsd(Number.NaN)).toBe(0);
  });

  it("uses UTC reset boundary and positive default cost caps", () => {
    expect(RESET_TIMEZONE).toBe("UTC");
    expect(getUtcDateKey(new Date("2026-12-18T23:59:59.000Z"))).toBe(
      "2026-12-18"
    );
    expect(getEstimatedMaxCostMicroUsd("image")).toBeGreaterThan(0);
    expect(getEstimatedMaxCostMicroUsd("video")).toBeGreaterThan(
      getEstimatedMaxCostMicroUsd("image")
    );
  });

  it("blocks generation when globally paused", async () => {
    await setGlobalGenerationPaused(true);
    const res = await reserveDailySpend({
      generationId: "gen-paused",
      mediaType: "image",
    });
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.status).toBe(503);
    }
  });

  it("enforces daily spending cap and settles actual cost idempotently", async () => {
    process.env.AI_DAILY_BUDGET_USD = "0.15";
    process.env.FAL_KEY = "test-fal-key";
    process.env.AI_GLOBAL_PAUSE = "false";

    // First image (default cap $0.10) succeeds
    const first = await reserveDailySpend({
      generationId: "gen-1",
      mediaType: "image",
    });
    expect(first).toEqual({
      ok: true,
      mode: "live",
      reservedMicroUsd: 100_000,
    });

    // Duplicate call for same generationId is idempotent
    const dup = await reserveDailySpend({
      generationId: "gen-1",
      mediaType: "image",
    });
    expect(dup).toEqual(first);

    // Second image would reach $0.20 > $0.15 daily budget -> blocked (429)
    const second = await reserveDailySpend({
      generationId: "gen-2",
      mediaType: "image",
    });
    expect(second.ok).toBe(false);
    if (!second.ok) {
      expect(second.status).toBe(429);
    }

    // Settle gen-1 at actual cost $0.04
    await settleDailySpend({
      generationId: "gen-1",
      settledUsd: 0.04,
      outcome: "completed",
    });

    const snap = await getDailySpendSnapshot();
    expect(snap.reservedUsd).toBe(0);
    expect(snap.settledUsd).toBe(0.04);
    expect(snap.remainingUsd).toBe(0.11);

    // Now second image ($0.10) fits within $0.11 remaining
    const retrySecond = await reserveDailySpend({
      generationId: "gen-2",
      mediaType: "image",
    });
    expect(retrySecond.ok).toBe(true);
  });

  it("uses explicit demo mode when budget is 0 and demo simulation is allowed", async () => {
    process.env.AI_DAILY_BUDGET_USD = "0.00";
    process.env.ALLOW_DEMO_SIMULATION = "true";
    const res = await reserveDailySpend({
      generationId: "gen-demo",
      mediaType: "image",
    });
    expect(res).toEqual({
      ok: true,
      mode: "demo",
      reservedMicroUsd: 0,
    });
  });
});
