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
    eval: async (
      script: string,
      keys: string[],
      args: Array<string | number>
    ) => {
      // 1. RESERVE_SPEND_LUA (4 keys)
      if (keys.length === 4) {
        const [reservedKey, settledKey, pendingKey, markerKey] = keys;
        const [dateKey, estimatedRaw, dailyBudgetRaw] = args;
        const estimated = Number(estimatedRaw);
        const dailyBudget = Number(dailyBudgetRaw);

        const existing = redisStore.get(markerKey) as string | undefined;
        if (existing) {
          const parts = existing.split("|");
          return [1, Number(parts[2] ?? estimated), parts[0]];
        }

        const reserved = Number(redisStore.get(reservedKey) ?? 0);
        const settled = Number(redisStore.get(settledKey) ?? 0);
        const pending = Number(redisStore.get(pendingKey) ?? 0);

        if (reserved + settled + pending + estimated > dailyBudget) {
          return [0, reserved + settled + pending, "budget_exceeded"];
        }

        redisStore.set(reservedKey, reserved + estimated);
        redisStore.set(
          markerKey,
          `reserved|${dateKey}|${estimated}|0|estimated`
        );
        return [1, estimated, "reserved"];
      }

      // 2. RECONCILE_PENDING_LUA (1 key, script checks "status ~= \"pending\"")
      if (script.includes('status ~= "pending"')) {
        const [markerKey] = keys;
        const [keyPrefix, finalSettledRaw, costKind] = args;
        const finalSettledAmt = Number(finalSettledRaw ?? 0);
        const existing = redisStore.get(markerKey) as string | undefined;
        if (!existing) return [0, "missing", 0, 0];

        const [status, dateKey, reservedStr, prevSettledStr] =
          existing.split("|");
        const reservedAmt = Number(reservedStr ?? 0);
        const prevSettled = Number(prevSettledStr ?? 0);

        if (status !== "pending") {
          return [2, status, reservedAmt, prevSettled];
        }

        const pendingKey = `${keyPrefix}:${dateKey}:pending_microusd`;
        const settledKey = `${keyPrefix}:${dateKey}:settled_microusd`;

        if (reservedAmt > 0) {
          const nextPending = Math.max(
            0,
            Number(redisStore.get(pendingKey) ?? 0) - reservedAmt
          );
          redisStore.set(pendingKey, nextPending);
        }
        if (finalSettledAmt > 0) {
          redisStore.set(
            settledKey,
            Number(redisStore.get(settledKey) ?? 0) + finalSettledAmt
          );
        }
        redisStore.set(
          markerKey,
          `settled|${dateKey}|${reservedAmt}|${finalSettledAmt}|${costKind}`
        );
        return [1, "settled", reservedAmt, finalSettledAmt];
      }

      // 3. SETTLE_SPEND_LUA (1 key)
      const [markerKey] = keys;
      const [keyPrefix, mode, settledRaw, costKind] = args;
      const settledAmt = Number(settledRaw ?? 0);
      const existing = redisStore.get(markerKey) as string | undefined;
      if (!existing) return [0, "missing", 0, 0];

      const [status, dateKey, reservedStr, prevSettledStr] =
        existing.split("|");
      const reservedAmt = Number(reservedStr ?? 0);
      const prevSettled = Number(prevSettledStr ?? 0);

      if (status !== "reserved") {
        return [2, status, reservedAmt, prevSettled];
      }

      const reservedKey = `${keyPrefix}:${dateKey}:reserved_microusd`;
      const settledKey = `${keyPrefix}:${dateKey}:settled_microusd`;
      const pendingKey = `${keyPrefix}:${dateKey}:pending_microusd`;

      if (reservedAmt > 0) {
        const nextReserved = Math.max(
          0,
          Number(redisStore.get(reservedKey) ?? 0) - reservedAmt
        );
        redisStore.set(reservedKey, nextReserved);
      }

      if (mode === "unbilled") {
        redisStore.set(
          markerKey,
          `unbilled|${dateKey}|${reservedAmt}|0|unbilled`
        );
        return [1, "unbilled", reservedAmt, 0];
      }

      if (mode === "settled") {
        if (settledAmt > 0) {
          redisStore.set(
            settledKey,
            Number(redisStore.get(settledKey) ?? 0) + settledAmt
          );
        }
        redisStore.set(
          markerKey,
          `settled|${dateKey}|${reservedAmt}|${settledAmt}|${costKind}`
        );
        return [1, "settled", reservedAmt, settledAmt];
      }

      if (reservedAmt > 0) {
        redisStore.set(
          pendingKey,
          Number(redisStore.get(pendingKey) ?? 0) + reservedAmt
        );
      }
      redisStore.set(
        markerKey,
        `pending|${dateKey}|${reservedAmt}|0|${costKind}`
      );
      return [1, "pending", reservedAmt, 0];
    },
  }),
}));

import {
  getDailySpendSnapshot,
  getEstimatedMaxCostMicroUsd,
  getSpendMarkerState,
  getUtcDateKey,
  microUsdToUsd,
  reconcilePendingSpend,
  reserveDailySpend,
  RESET_TIMEZONE,
  setGlobalGenerationPaused,
  settleDailySpend,
  usdToMicroUsd,
} from "../lib/generations/budget.ts";

describe("atomic spend reservation, settlement & reconciliation", () => {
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

  it("keeps new admission consistent when racing with atomic settlement", async () => {
    process.env.AI_DAILY_BUDGET_USD = "0.10";
    process.env.FAL_KEY = "test-fal-key";
    process.env.AI_GLOBAL_PAUSE = "false";

    await reserveDailySpend({ generationId: "gen-first", mediaType: "image" });

    // Racing settlement (which writes $0.08 settled) against a new $0.10 admission
    const [settlement, nextAdmission] = await Promise.all([
      settleDailySpend({
        generationId: "gen-first",
        settledUsd: 0.08,
        outcome: "completed",
      }),
      reserveDailySpend({ generationId: "gen-second", mediaType: "image" }),
    ]);

    expect(settlement.transitioned).toBe(true);
    expect(nextAdmission.ok).toBe(false);
    if (!nextAdmission.ok) {
      expect(nextAdmission.status).toBe(429);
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

  it("keeps estimated/missing cost pending, handles duplicate settlement, and reconciles once", async () => {
    process.env.AI_DAILY_BUDGET_USD = "0.15";
    process.env.FAL_KEY = "test-fal-key";
    process.env.AI_GLOBAL_PAUSE = "false";

    await reserveDailySpend({
      generationId: "gen-est",
      mediaType: "image",
    });

    // Estimated cost + duplicate settlement across two observers
    const [s1, s2] = await Promise.all([
      settleDailySpend({
        generationId: "gen-est",
        settledUsd: 0.03,
        isEstimateOnly: true,
        outcome: "completed",
      }),
      settleDailySpend({
        generationId: "gen-est",
        settledUsd: 0.03,
        isEstimateOnly: true,
        outcome: "completed",
      }),
    ]);

    expect([s1.transitioned, s2.transitioned].filter(Boolean)).toHaveLength(1);
    const markerPending = await getSpendMarkerState("gen-est");
    expect(markerPending?.status).toBe("pending");
    expect(markerPending?.costKind).toBe("estimated");

    const snapPending = await getDailySpendSnapshot();
    expect(snapPending.reservedUsd).toBe(0);
    expect(snapPending.pendingUsd).toBe(0.1);
    expect(snapPending.remainingUsd).toBe(0.05);

    // Reconcile pending entry with confirmed final cost ($0.04) twice
    const [rec1, rec2] = await Promise.all([
      reconcilePendingSpend({
        generationId: "gen-est",
        finalSettledUsd: 0.04,
      }),
      reconcilePendingSpend({
        generationId: "gen-est",
        finalSettledUsd: 0.04,
      }),
    ]);

    expect([rec1.transitioned, rec2.transitioned].filter(Boolean)).toHaveLength(
      1
    );
    const snapFinal = await getDailySpendSnapshot();
    expect(snapFinal.pendingUsd).toBe(0);
    expect(snapFinal.settledUsd).toBe(0.04);
    expect(snapFinal.remainingUsd).toBe(0.11);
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

    const marker = await getSpendMarkerState("gen-free-verified");
    expect(marker?.status).toBe("settled");
    expect(marker?.costKind).toBe("verified_zero");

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
