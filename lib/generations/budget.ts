import { getRedis, redisKey } from "../redis/client.ts";

export const RESET_TIMEZONE = "UTC";
const MICRO_USD_PER_USD = 1_000_000;
const DEFAULT_MAX_IMAGE_COST_USD = 0.1;
const DEFAULT_MAX_VIDEO_COST_USD = 0.5;

export function usdToMicroUsd(usd: number): number {
  if (!Number.isFinite(usd) || usd <= 0) return 0;
  return Math.round(usd * MICRO_USD_PER_USD);
}

export function microUsdToUsd(microUsd: number): number {
  if (!Number.isFinite(microUsd) || microUsd <= 0) return 0;
  return Math.round(microUsd) / MICRO_USD_PER_USD;
}

export function getUtcDateKey(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function getEstimatedMaxCostMicroUsd(
  mediaType: "image" | "video"
): number {
  const envKey =
    mediaType === "video"
      ? process.env.ESTIMATED_MAX_VIDEO_COST_USD
      : process.env.ESTIMATED_MAX_IMAGE_COST_USD;
  const fallback =
    mediaType === "video"
      ? DEFAULT_MAX_VIDEO_COST_USD
      : DEFAULT_MAX_IMAGE_COST_USD;
  const parsed = Number(envKey?.trim() ?? fallback);
  return usdToMicroUsd(
    Number.isFinite(parsed) && parsed > 0 ? parsed : fallback
  );
}

export function isDemoSimulationAllowed(): boolean {
  const flag = process.env.ALLOW_DEMO_SIMULATION?.trim().toLowerCase();
  if (flag === "true") return true;
  if (flag === "false") return false;
  return process.env.NODE_ENV !== "production";
}

export async function isGlobalGenerationPaused(): Promise<boolean> {
  if (process.env.AI_GLOBAL_PAUSE?.trim().toLowerCase() === "true") {
    return true;
  }
  try {
    const redis = getRedis();
    const paused = await redis.get<string>(
      redisKey("global", "generation_paused")
    );
    return paused === "1" || paused === "true";
  } catch {
    return false;
  }
}

export async function setGlobalGenerationPaused(paused: boolean): Promise<void> {
  const redis = getRedis();
  if (paused) {
    await redis.set(redisKey("global", "generation_paused"), "1");
  } else {
    await redis.del(redisKey("global", "generation_paused"));
  }
}

export type ReserveDailySpendResult =
  | {
      ok: true;
      mode: "live" | "demo";
      reservedMicroUsd: number;
    }
  | {
      ok: false;
      status: number;
      code: string;
      message: string;
    };

export async function reserveDailySpend(params: {
  generationId: string;
  mediaType: "image" | "video";
}): Promise<ReserveDailySpendResult> {
  if (await isGlobalGenerationPaused()) {
    return {
      ok: false,
      status: 503,
      code: "GEN_002",
      message: "Generation is temporarily paused by an administrator.",
    };
  }

  const rawBudget = Number(process.env.AI_DAILY_BUDGET_USD?.trim() ?? "0");
  const dailyBudgetMicroUsd = usdToMicroUsd(
    Number.isFinite(rawBudget) && rawBudget > 0 ? rawBudget : 0
  );
  const hasFalKey = Boolean(process.env.FAL_KEY?.trim());

  if (dailyBudgetMicroUsd <= 0 || !hasFalKey) {
    if (isDemoSimulationAllowed()) {
      return {
        ok: true,
        mode: "demo",
        reservedMicroUsd: 0,
      };
    }

    return {
      ok: false,
      status: 503,
      code: "GEN_002",
      message: "Live generation is unavailable until a daily budget is configured.",
    };
  }

  const estimatedMicroUsd = getEstimatedMaxCostMicroUsd(params.mediaType);
  const dateKey = getUtcDateKey();
  const reservedKey = redisKey("spend", dateKey, "reserved_microusd");
  const settledKey = redisKey("spend", dateKey, "settled_microusd");
  const jobMarkerKey = redisKey("spend", "job", params.generationId);

  try {
    const redis = getRedis();

    // Idempotency: if this generation already reserved budget, return it.
    const existingMarker = await redis.get<string>(jobMarkerKey);
    if (existingMarker !== null) {
      return {
        ok: true,
        mode: "live",
        reservedMicroUsd: Number(existingMarker) || 0,
      };
    }

    const [currentReservedRaw, currentSettledRaw] = await Promise.all([
      redis.get<number>(reservedKey),
      redis.get<number>(settledKey),
    ]);

    const currentReserved = Number(currentReservedRaw ?? 0);
    const currentSettled = Number(currentSettledRaw ?? 0);

    if (currentReserved + currentSettled + estimatedMicroUsd > dailyBudgetMicroUsd) {
      return {
        ok: false,
        status: 429,
        code: "LIMIT_001",
        message: "Daily workspace generation spending limit has been reached.",
      };
    }

    await Promise.all([
      redis.incrby(reservedKey, estimatedMicroUsd),
      redis.expire(reservedKey, 60 * 60 * 48),
      redis.set(jobMarkerKey, String(estimatedMicroUsd), { ex: 60 * 60 * 48 }),
    ]);

    return {
      ok: true,
      mode: "live",
      reservedMicroUsd: estimatedMicroUsd,
    };
  } catch {
    // Fail closed on paid traffic if budget store is unreachable
    return {
      ok: false,
      status: 503,
      code: "GEN_002",
      message: "Spending protection check failed. Try again shortly.",
    };
  }
}

export async function settleDailySpend(params: {
  generationId: string;
  settledUsd?: number | null;
  outcome: "completed" | "failed" | "cancelled";
}): Promise<void> {
  const jobMarkerKey = redisKey("spend", "job", params.generationId);

  try {
    const redis = getRedis();
    const reservedRaw = await redis.get<string>(jobMarkerKey);
    if (reservedRaw === null) return;

    const reservedMicroUsd = Number(reservedRaw) || 0;
    const dateKey = getUtcDateKey();
    const reservedKey = redisKey("spend", dateKey, "reserved_microusd");
    const settledKey = redisKey("spend", dateKey, "settled_microusd");

    await redis.del(jobMarkerKey);

    if (reservedMicroUsd > 0) {
      const nextReserved = await redis.decrby(reservedKey, reservedMicroUsd);
      if (nextReserved < 0) {
        await redis.set(reservedKey, 0, { ex: 60 * 60 * 48 });
      }
    }

    const settledMicroUsd =
      typeof params.settledUsd === "number" && params.settledUsd > 0
        ? usdToMicroUsd(params.settledUsd)
        : 0;

    if (settledMicroUsd > 0) {
      await Promise.all([
        redis.incrby(settledKey, settledMicroUsd),
        redis.expire(settledKey, 60 * 60 * 48),
      ]);
    }
  } catch {
    // Non-fatal on settlement cleanup; logged via telemetry if needed
  }
}

export interface DailySpendSnapshot {
  dateUtc: string;
  resetTimezone: string;
  dailyBudgetUsd: number;
  reservedUsd: number;
  settledUsd: number;
  remainingUsd: number;
  isGlobalPaused: boolean;
}

export async function getDailySpendSnapshot(): Promise<DailySpendSnapshot> {
  const dateUtc = getUtcDateKey();
  const rawBudget = Number(process.env.AI_DAILY_BUDGET_USD?.trim() ?? "0");
  const dailyBudgetUsd =
    Number.isFinite(rawBudget) && rawBudget > 0 ? rawBudget : 0;

  let reservedMicroUsd = 0;
  let settledMicroUsd = 0;
  try {
    const redis = getRedis();
    const [r, s] = await Promise.all([
      redis.get<number>(redisKey("spend", dateUtc, "reserved_microusd")),
      redis.get<number>(redisKey("spend", dateUtc, "settled_microusd")),
    ]);
    reservedMicroUsd = Math.max(0, Number(r ?? 0));
    settledMicroUsd = Math.max(0, Number(s ?? 0));
  } catch {
    // Fallback to 0 when Redis is unavailable
  }

  const reservedUsd = microUsdToUsd(reservedMicroUsd);
  const settledUsd = microUsdToUsd(settledMicroUsd);
  const remainingUsd = Math.max(
    0,
    microUsdToUsd(
      usdToMicroUsd(dailyBudgetUsd) - reservedMicroUsd - settledMicroUsd
    )
  );

  return {
    dateUtc,
    resetTimezone: RESET_TIMEZONE,
    dailyBudgetUsd,
    reservedUsd,
    settledUsd,
    remainingUsd,
    isGlobalPaused: await isGlobalGenerationPaused(),
  };
}
