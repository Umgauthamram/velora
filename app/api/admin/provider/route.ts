import { NextResponse } from "next/server";
import { requireAdminSession } from "../../../../lib/admin/guards.ts";
import { assertSameOrigin } from "../../../../lib/auth/session.ts";
import { probeAgentSdkAccess } from "../../../../lib/fal/provider.ts";
import {
  getDailySpendSnapshot,
  setGlobalGenerationPaused,
} from "../../../../lib/generations/budget.ts";
import {
  checkRateLimit,
  rateLimitErrorResponse,
} from "../../../../lib/ratelimit/limiter.ts";
import { getRedis, redisKey } from "../../../../lib/redis/client.ts";

const PROBE_CACHE_KEY = redisKey("provider", "probe_cache");

function getMaskedKeyFingerprint(): string {
  const key = process.env.FAL_KEY?.trim() ?? "";
  if (!key) return "Not configured";
  if (key.length <= 8) return "****";
  return `${key.slice(0, 4)}...${key.slice(-4)}`;
}

export async function GET(request: Request) {
  const guard = await requireAdminSession();
  if (!guard.ok) {
    return NextResponse.json(
      { ok: false, code: guard.code, message: guard.message },
      { status: guard.status }
    );
  }

  const rl = await checkRateLimit("admin", guard.user.id);
  if (!rl.ok) {
    return rateLimitErrorResponse(rl);
  }

  const url = new URL(request.url);
  const forceRefresh = url.searchParams.get("refresh") === "1";

  let probeResult = null;
  if (!forceRefresh) {
    try {
      const redis = getRedis();
      probeResult = await redis.get<Awaited<ReturnType<typeof probeAgentSdkAccess>>>(
        PROBE_CACHE_KEY
      );
    } catch {
      probeResult = null;
    }
  }

  if (!probeResult) {
    probeResult = await probeAgentSdkAccess();
    try {
      const redis = getRedis();
      await redis.set(PROBE_CACHE_KEY, probeResult, { ex: 60 });
    } catch {
      // Cache write failure is non-fatal
    }
  }

  const spend = await getDailySpendSnapshot();

  return NextResponse.json({
    ok: true,
    provider: {
      connectionName: "Primary fal Agent SDK",
      keyFingerprint: getMaskedKeyFingerprint(),
      hasBillingKey: probeResult.env.hasBillingKey,
      agentAuthenticated: probeResult.agentAuthenticated,
      agentModelsCount: probeResult.agentModels.length,
      probeError: probeResult.probeError,
      preferencesError: probeResult.preferencesError,
    },
    spend,
  });
}

export async function POST(request: Request) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json(
      { ok: false, code: "AUTH_003", message: "Invalid request origin." },
      { status: 403 }
    );
  }

  const guard = await requireAdminSession();
  if (!guard.ok) {
    return NextResponse.json(
      { ok: false, code: guard.code, message: guard.message },
      { status: guard.status }
    );
  }

  const rl = await checkRateLimit("admin", guard.user.id);
  if (!rl.ok) {
    return rateLimitErrorResponse(rl);
  }

  const body = (await request.json()) as {
    action?: "pause" | "resume";
  };

  if (body.action === "pause") {
    await setGlobalGenerationPaused(true);
  } else if (body.action === "resume") {
    await setGlobalGenerationPaused(false);
  } else {
    return NextResponse.json(
      { ok: false, code: "INPUT_001", message: "Unsupported action." },
      { status: 400 }
    );
  }

  const spend = await getDailySpendSnapshot();
  return NextResponse.json({ ok: true, spend });
}
