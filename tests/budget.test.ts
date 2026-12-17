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
    // Simulates atomic single-threaded Redis Lua eval execution
    eval: async (
      _script: string,
      keys: string[],
      args: Array<string | number>
    ) => {
      if (keys.length === 1) {
        const val = (redisStore.get(keys[0]) as string | undefined) ?? null;
        if (val !== null) redisStore.delete(keys[0]);
        return val;
      }

      const [reservedKey, settledKey, pendingKey, markerKey] = keys;
      const [dateKey, estimatedRaw, dailyBudgetRaw] = args;
      const estimated = Number(estimatedRaw);
      const dailyBudget = Number(dailyBudgetRaw);

      const existing = redisStore.get(markerKey) as string | undefined;
      if (existing) {
        const amt = Number(existing.split("|")[1] ?? estimated);
        return [1, amt];
      }

      const reserved = Number(redisStore.get(reservedKey) ?? 0);
      const settled = Number(redisStore.get(settledKey) ?? 0);
      const pending = Number(redisStore.get(pendingKey) ?? 0);

      if (reserved + settled + pending + estimated > dailyBudget) {
        return [0, reserved + settled + pending];
      }

      redisStore.set(reservedKey, reserved + estimated);
      redisStore.set(markerKey, `${dateKey}|${estimated}`);
      return [1, estimated];
    },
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

  it("allows only one winner when two users race for the final budget slot", async () => {
    process.env.AI_DAILY_BUDGET_USD = "0.10";
    process.env.FAL_KEY = "test-fal-key";
    process.env.AI_GLOBAL_PAUSE = "false";

    const [a, b] = await Promise.all([
      reserveDailySpend({ generationId: "race-user-a", mediaType: "image" }),
      reserveDailySpend({ generationId: "race-user-b", mediaType: "image" }),
    ]);

    const successes = [a, b].filter((r) => r.ok);
    const rejections = [a, b].filter((r) => !r.ok);
    expect(successes).toHaveLength(1);
    expect(rejections).toHaveLength(1);
    if (!rejections[0].ok) {
      expect(rejections[0].status).toBe(429);
    }
  });

  it("settles jobs crossing UTC midnight against their original UTC budget window", async () => {
    process.env.AI_DAILY_BUDGET_USD = "0.20";
    process.env.FAL_KEY = "test-fal-key";
    process.env.AI_GLOBAL_PAUSE = "false";

    const dec18 = new Date("2026-12-18T23:59:55.000Z");
    const dec19 = new Date("2026-12-19T00:00:10.000Z");

    const r = await reserveDailySpend({
      generationId: "gen-midnight",
      mediaType: "image",
      now: dec18,
    });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.dateUtc).toBe("2026-12-18");
    }

    await settleDailySpend({
      generationId: "gen-midnight",
      settledUsd: 0.05,
      outcome: "completed",
    });

    const snapDec18 = await getDailySpendSnapshot(dec18);
    const snapDec19 = await getDailySpendSnapshot(dec19);
    expect(snapDec18.reservedUsd).toBe(0);
    expect(snapDec18.settledUsd).toBe(0.05);
    expect(snapDec19.reservedUsd).toBe(0);
    expect(snapDec19.settledUsd).toBe(0);
  });

  it("keeps missing/unknown cost pending and handles repeated settlement idempotently", async () => {
    process.env.AI_DAILY_BUDGET_USD = "0.15";
    process.env.FAL_KEY = "test-fal-key";
    process.env.AI_GLOBAL_PAUSE = "false";

    await reserveDailySpend({
      generationId: "gen-unknown-cost",
      mediaType: "image",
    });

    // Concurrent repeated settlements with null cost
    await Promise.all([
      settleDailySpend({
        generationId: "gen-unknown-cost",
        settledUsd: null,
        outcome: "cancelled",
      }),
      settleDailySpend({
        generationId: "gen-unknown-cost",
        settledUsd: null,
        outcome: "cancelled",
      }),
    ]);

    const snap = await getDailySpendSnapshot();
    expect(snap.reservedUsd).toBe(0);
    expect(snap.pendingUsd).toBe(0.1);
    expect(snap.remainingUsd).toBe(0.05);
  });

  it("distinguishes verified zero cost from unknown cost", async () => {
    process.env.AI_DAILY_BUDGET_USD = "0.15";
    process.env.FAL_KEY = "test-fal-key";
    process.env.AI_GLOBAL_PAUSE = "false";

    await reserveDailySpend({
      generationId: "gen-free-verified",
      mediaType: "image",
    });

    await settleDailySpend({
      generationId: "gen-free-verified",
      settledUsd: 0,
      outcome: "cancelled",
    });

    const snap = await getDailySpendSnapshot();
    expect(snap.reservedUsd).toBe(0);
    expect(snap.pendingUsd).toBe(0);
    expect(snap.settledUsd).toBe(0);
    expect(snap.remainingUsd).toBe(0.15);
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
      dateUtc: getUtcDateKey(),
    });
  });
});
