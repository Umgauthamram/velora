import { getRedis, redisKey } from "../redis/client.ts";

export const RESET_TIMEZONE = "UTC";
const MICRO_USD_PER_USD = 1_000_000;
const DEFAULT_MAX_IMAGE_COST_USD = 0.1;
const DEFAULT_MAX_VIDEO_COST_USD = 0.5;
const SPEND_TTL_SECONDS = 60 * 60 * 48;

const RESERVE_SPEND_LUA = `
local reservedKey = KEYS[1]
local settledKey = KEYS[2]
local pendingKey = KEYS[3]
local markerKey = KEYS[4]

local dateKey = ARGV[1]
local estimated = tonumber(ARGV[2])
local dailyBudget = tonumber(ARGV[3])
local ttl = tonumber(ARGV[4])

local existing = redis.call("GET", markerKey)
if existing then
  local sep = string.find(existing, "|")
  local amt = sep and tonumber(string.sub(existing, sep + 1)) or estimated
  return { 1, amt or 0 }
end

local reserved = tonumber(redis.call("GET", reservedKey) or "0")
local settled = tonumber(redis.call("GET", settledKey) or "0")
local pending = tonumber(redis.call("GET", pendingKey) or "0")

if (reserved + settled + pending + estimated) > dailyBudget then
  return { 0, reserved + settled + pending }
end

redis.call("INCRBY", reservedKey, estimated)
redis.call("EXPIRE", reservedKey, ttl)
redis.call("SET", markerKey, dateKey .. "|" .. tostring(estimated), "EX", ttl)
return { 1, estimated }
`;

const CLAIM_MARKER_LUA = `
local markerKey = KEYS[1]
local val = redis.call("GET", markerKey)
if not val then
  return nil
end
redis.call("DEL", markerKey)
return val
`;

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
      dateUtc: string;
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
  now?: Date;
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
  const dateKey = getUtcDateKey(params.now);

  if (dailyBudgetMicroUsd <= 0 || !hasFalKey) {
    if (isDemoSimulationAllowed()) {
      return {
        ok: true,
        mode: "demo",
        reservedMicroUsd: 0,
        dateUtc: dateKey,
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
  const reservedKey = redisKey("spend", dateKey, "reserved_microusd");
  const settledKey = redisKey("spend", dateKey, "settled_microusd");
  const pendingKey = redisKey("spend", dateKey, "pending_microusd");
  const jobMarkerKey = redisKey("spend", "job", params.generationId);

  try {
    const redis = getRedis();
    const res = (await redis.eval(
      RESERVE_SPEND_LUA,
      [reservedKey, settledKey, pendingKey, jobMarkerKey],
      [dateKey, estimatedMicroUsd, dailyBudgetMicroUsd, SPEND_TTL_SECONDS]
    )) as [number, number];

    if (!Array.isArray(res) || res[0] !== 1) {
      return {
        ok: false,
        status: 429,
        code: "LIMIT_001",
        message: "Daily workspace generation spending limit has been reached.",
      };
    }

    return {
      ok: true,
      mode: "live",
      reservedMicroUsd: Number(res[1]) || estimatedMicroUsd,
      dateUtc: dateKey,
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
  unbilled?: boolean;
  outcome: "completed" | "failed" | "cancelled";
}): Promise<void> {
  const jobMarkerKey = redisKey("spend", "job", params.generationId);

  try {
    const redis = getRedis();
    const markerRaw = (await redis.eval(
      CLAIM_MARKER_LUA,
      [jobMarkerKey],
      []
    )) as string | null;
    if (markerRaw === null || markerRaw === undefined) return;

    const parts = String(markerRaw).split("|");
    const originalDateKey = parts.length === 2 ? parts[0] : getUtcDateKey();
    const reservedMicroUsd =
      Number(parts.length === 2 ? parts[1] : parts[0]) || 0;

    const reservedKey = redisKey(
      "spend",
      originalDateKey,
      "reserved_microusd"
    );
    const settledKey = redisKey("spend", originalDateKey, "settled_microusd");
    const pendingKey = redisKey("spend", originalDateKey, "pending_microusd");

    if (reservedMicroUsd > 0) {
      const nextReserved = await redis.decrby(reservedKey, reservedMicroUsd);
      if (nextReserved < 0) {
        await redis.set(reservedKey, 0, { ex: SPEND_TTL_SECONDS });
      }
    }

    if (params.unbilled) {
      return;
    }

    // Distinguish verified zero/positive cost from unknown/missing cost
    if (typeof params.settledUsd === "number" && Number.isFinite(params.settledUsd)) {
      const settledMicroUsd = usdToMicroUsd(params.settledUsd);
      if (settledMicroUsd > 0) {
        await Promise.all([
          redis.incrby(settledKey, settledMicroUsd),
          redis.expire(settledKey, SPEND_TTL_SECONDS),
        ]);
      }
      return;
    }

    // Missing or unknown cost on a live run: keep reservation pending against allowance
    if (reservedMicroUsd > 0) {
      await Promise.all([
        redis.incrby(pendingKey, reservedMicroUsd),
        redis.expire(pendingKey, SPEND_TTL_SECONDS),
      ]);
    }
  } catch {
    // Non-fatal on settlement cleanup
  }
}

export interface DailySpendSnapshot {
  dateUtc: string;
  resetTimezone: string;
  dailyBudgetUsd: number;
  reservedUsd: number;
  settledUsd: number;
  pendingUsd: number;
  remainingUsd: number;
  isGlobalPaused: boolean;
}

export async function getDailySpendSnapshot(
  date = new Date()
): Promise<DailySpendSnapshot> {
  const dateUtc = getUtcDateKey(date);
  const rawBudget = Number(process.env.AI_DAILY_BUDGET_USD?.trim() ?? "0");
  const dailyBudgetUsd =
    Number.isFinite(rawBudget) && rawBudget > 0 ? rawBudget : 0;

  let reservedMicroUsd = 0;
  let settledMicroUsd = 0;
  let pendingMicroUsd = 0;
  try {
    const redis = getRedis();
    const [r, s, p] = await Promise.all([
      redis.get<number>(redisKey("spend", dateUtc, "reserved_microusd")),
      redis.get<number>(redisKey("spend", dateUtc, "settled_microusd")),
      redis.get<number>(redisKey("spend", dateUtc, "pending_microusd")),
    ]);
    reservedMicroUsd = Math.max(0, Number(r ?? 0));
    settledMicroUsd = Math.max(0, Number(s ?? 0));
    pendingMicroUsd = Math.max(0, Number(p ?? 0));
  } catch {
    // Fallback to 0 when Redis is unavailable
  }

  const reservedUsd = microUsdToUsd(reservedMicroUsd);
  const settledUsd = microUsdToUsd(settledMicroUsd);
  const pendingUsd = microUsdToUsd(pendingMicroUsd);
  const remainingUsd = Math.max(
    0,
    microUsdToUsd(
      usdToMicroUsd(dailyBudgetUsd) -
        reservedMicroUsd -
        settledMicroUsd -
        pendingMicroUsd
    )
  );

  return {
    dateUtc,
    resetTimezone: RESET_TIMEZONE,
    dailyBudgetUsd,
    reservedUsd,
    settledUsd,
    pendingUsd,
    remainingUsd,
    isGlobalPaused: await isGlobalGenerationPaused(),
  };
}
