import { getRedis, redisKey } from "../redis/client.ts";

export const RESET_TIMEZONE = "UTC";
const MICRO_USD_PER_USD = 1_000_000;
const DEFAULT_MAX_IMAGE_COST_USD = 0.1;
const DEFAULT_MAX_VIDEO_COST_USD = 0.5;
const COUNTER_TTL_SECONDS = 60 * 60 * 48; // 48h for daily counters
const MARKER_TTL_SECONDS = 60 * 60 * 24 * 7; // 7d job-level audit marker

const RESERVE_SPEND_LUA = `
local reservedKey = KEYS[1]
local settledKey = KEYS[2]
local pendingKey = KEYS[3]
local markerKey = KEYS[4]

local dateKey = ARGV[1]
local estimated = tonumber(ARGV[2])
local dailyBudget = tonumber(ARGV[3])
local counterTtl = tonumber(ARGV[4])
local markerTtl = tonumber(ARGV[5])

local existing = redis.call("GET", markerKey)
if existing then
  local parts = {}
  for p in string.gmatch(existing, "([^|]+)") do
    table.insert(parts, p)
  end
  local amt = tonumber(parts[3] or "0") or estimated
  return { 1, amt, parts[1] or "reserved" }
end

local reserved = tonumber(redis.call("GET", reservedKey) or "0")
local settled = tonumber(redis.call("GET", settledKey) or "0")
local pending = tonumber(redis.call("GET", pendingKey) or "0")

if (reserved + settled + pending + estimated) > dailyBudget then
  return { 0, reserved + settled + pending, "budget_exceeded" }
end

redis.call("INCRBY", reservedKey, estimated)
redis.call("EXPIRE", reservedKey, counterTtl)
redis.call("SET", markerKey, "reserved|" .. dateKey .. "|" .. tostring(estimated) .. "|0|estimated", "EX", markerTtl)
return { 1, estimated, "reserved" }
`;

const SETTLE_SPEND_LUA = `
local markerKey = KEYS[1]
local keyPrefix = ARGV[1]
local mode = ARGV[2]
local settledAmt = tonumber(ARGV[3] or "0")
local costKind = ARGV[4]
local counterTtl = tonumber(ARGV[5])
local markerTtl = tonumber(ARGV[6])

local existing = redis.call("GET", markerKey)
if not existing then
  return { 0, "missing", 0, 0 }
end

local parts = {}
for p in string.gmatch(existing, "([^|]+)") do
  table.insert(parts, p)
end

local status = parts[1]
local dateKey = parts[2]
local reservedAmt = tonumber(parts[3] or "0")
local prevSettled = tonumber(parts[4] or "0")

if status ~= "reserved" then
  return { 2, status, reservedAmt, prevSettled }
end

local reservedKey = keyPrefix .. ":" .. dateKey .. ":reserved_microusd"
local settledKey = keyPrefix .. ":" .. dateKey .. ":settled_microusd"
local pendingKey = keyPrefix .. ":" .. dateKey .. ":pending_microusd"

if reservedAmt > 0 then
  local nextReserved = tonumber(redis.call("GET", reservedKey) or "0") - reservedAmt
  if nextReserved < 0 then
    nextReserved = 0
  end
  redis.call("SET", reservedKey, nextReserved, "EX", counterTtl)
end

if mode == "unbilled" then
  redis.call("SET", markerKey, "unbilled|" .. dateKey .. "|" .. tostring(reservedAmt) .. "|0|unbilled", "EX", markerTtl)
  return { 1, "unbilled", reservedAmt, 0 }
elseif mode == "settled" then
  if settledAmt > 0 then
    redis.call("INCRBY", settledKey, settledAmt)
    redis.call("EXPIRE", settledKey, counterTtl)
  end
  redis.call("SET", markerKey, "settled|" .. dateKey .. "|" .. tostring(reservedAmt) .. "|" .. tostring(settledAmt) .. "|" .. costKind, "EX", markerTtl)
  return { 1, "settled", reservedAmt, settledAmt }
else
  if reservedAmt > 0 then
    redis.call("INCRBY", pendingKey, reservedAmt)
    redis.call("EXPIRE", pendingKey, counterTtl)
  end
  redis.call("SET", markerKey, "pending|" .. dateKey .. "|" .. tostring(reservedAmt) .. "|0|" .. costKind, "EX", markerTtl)
  return { 1, "pending", reservedAmt, 0 }
end
`;

const RECONCILE_PENDING_LUA = `
local markerKey = KEYS[1]
local keyPrefix = ARGV[1]
local finalSettledAmt = tonumber(ARGV[2] or "0")
local costKind = ARGV[3]
local counterTtl = tonumber(ARGV[4])
local markerTtl = tonumber(ARGV[5])

local existing = redis.call("GET", markerKey)
if not existing then
  return { 0, "missing", 0, 0 }
end

local parts = {}
for p in string.gmatch(existing, "([^|]+)") do
  table.insert(parts, p)
end

local status = parts[1]
local dateKey = parts[2]
local reservedAmt = tonumber(parts[3] or "0")
local prevSettled = tonumber(parts[4] or "0")

if status ~= "pending" then
  return { 2, status, reservedAmt, prevSettled }
end

local settledKey = keyPrefix .. ":" .. dateKey .. ":settled_microusd"
local pendingKey = keyPrefix .. ":" .. dateKey .. ":pending_microusd"

if reservedAmt > 0 then
  local nextPending = tonumber(redis.call("GET", pendingKey) or "0") - reservedAmt
  if nextPending < 0 then
    nextPending = 0
  end
  redis.call("SET", pendingKey, nextPending, "EX", counterTtl)
end

if finalSettledAmt > 0 then
  redis.call("INCRBY", settledKey, finalSettledAmt)
  redis.call("EXPIRE", settledKey, counterTtl)
end

redis.call("SET", markerKey, "settled|" .. dateKey .. "|" .. tostring(reservedAmt) .. "|" .. tostring(finalSettledAmt) .. "|" .. costKind, "EX", markerTtl)
return { 1, "settled", reservedAmt, finalSettledAmt }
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
      [
        dateKey,
        estimatedMicroUsd,
        dailyBudgetMicroUsd,
        COUNTER_TTL_SECONDS,
        MARKER_TTL_SECONDS,
      ]
    )) as [number, number, string];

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
    return {
      ok: false,
      status: 503,
      code: "GEN_002",
      message: "Spending protection check failed. Try again shortly.",
    };
  }
}

export interface SpendSettlementResult {
  transitioned: boolean;
  status: "reserved" | "settled" | "pending" | "unbilled" | "missing";
  reservedMicroUsd: number;
  settledMicroUsd: number;
}

export async function settleDailySpend(params: {
  generationId: string;
  settledUsd?: number | null;
  isEstimateOnly?: boolean;
  unbilled?: boolean;
  outcome: "completed" | "failed" | "cancelled";
}): Promise<SpendSettlementResult> {
  const jobMarkerKey = redisKey("spend", "job", params.generationId);
  const keyPrefix = redisKey("spend");

  let mode: "unbilled" | "settled" | "pending" = "pending";
  let settledMicroUsd = 0;
  let costKind = "unknown";

  if (params.unbilled) {
    mode = "unbilled";
    costKind = "unbilled";
  } else if (
    !params.isEstimateOnly &&
    typeof params.settledUsd === "number" &&
    Number.isFinite(params.settledUsd) &&
    params.settledUsd >= 0
  ) {
    mode = "settled";
    settledMicroUsd = usdToMicroUsd(params.settledUsd);
    costKind = settledMicroUsd === 0 ? "verified_zero" : "known_positive";
  } else if (params.isEstimateOnly) {
    mode = "pending";
    costKind = "estimated";
  }

  try {
    const redis = getRedis();
    const res = (await redis.eval(
      SETTLE_SPEND_LUA,
      [jobMarkerKey],
      [
        keyPrefix,
        mode,
        settledMicroUsd,
        costKind,
        COUNTER_TTL_SECONDS,
        MARKER_TTL_SECONDS,
      ]
    )) as [number, string, number, number];

    return {
      transitioned: res?.[0] === 1,
      status: (res?.[1] as SpendSettlementResult["status"]) ?? "missing",
      reservedMicroUsd: Number(res?.[2] ?? 0),
      settledMicroUsd: Number(res?.[3] ?? 0),
    };
  } catch {
    return {
      transitioned: false,
      status: "missing",
      reservedMicroUsd: 0,
      settledMicroUsd: 0,
    };
  }
}

export async function reconcilePendingSpend(params: {
  generationId: string;
  finalSettledUsd: number;
}): Promise<SpendSettlementResult> {
  const jobMarkerKey = redisKey("spend", "job", params.generationId);
  const keyPrefix = redisKey("spend");
  const finalSettledMicroUsd = usdToMicroUsd(params.finalSettledUsd);
  const costKind =
    finalSettledMicroUsd === 0 ? "reconciled_zero" : "reconciled_positive";

  try {
    const redis = getRedis();
    const res = (await redis.eval(
      RECONCILE_PENDING_LUA,
      [jobMarkerKey],
      [
        keyPrefix,
        finalSettledMicroUsd,
        costKind,
        COUNTER_TTL_SECONDS,
        MARKER_TTL_SECONDS,
      ]
    )) as [number, string, number, number];

    return {
      transitioned: res?.[0] === 1,
      status: (res?.[1] as SpendSettlementResult["status"]) ?? "missing",
      reservedMicroUsd: Number(res?.[2] ?? 0),
      settledMicroUsd: Number(res?.[3] ?? 0),
    };
  } catch {
    return {
      transitioned: false,
      status: "missing",
      reservedMicroUsd: 0,
      settledMicroUsd: 0,
    };
  }
}

export async function getSpendMarkerState(generationId: string): Promise<{
  status: string;
  dateUtc: string;
  reservedMicroUsd: number;
  settledMicroUsd: number;
  costKind: string;
} | null> {
  try {
    const redis = getRedis();
    const raw = await redis.get<string>(
      redisKey("spend", "job", generationId)
    );
    if (!raw) return null;
    const [status, dateUtc, reserved, settled, costKind] = String(raw).split("|");
    return {
      status: status ?? "unknown",
      dateUtc: dateUtc ?? "",
      reservedMicroUsd: Number(reserved ?? 0),
      settledMicroUsd: Number(settled ?? 0),
      costKind: costKind ?? "unknown",
    };
  } catch {
    return null;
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
