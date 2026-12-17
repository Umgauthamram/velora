import { createServerAgentClient } from "./client.ts";

export interface ModelCandidateSpec {
  category: "image_generation" | "image_editing" | "video_generation";
  label: string;
  searchKeywords: string;
  priority: "primary" | "secondary";
}

export const MODEL_CANDIDATES: ModelCandidateSpec[] = [
  // Image generation
  {
    category: "image_generation",
    label: "FLUX.3 Klein",
    searchKeywords: "flux klein",
    priority: "primary",
  },
  {
    category: "image_generation",
    label: "FLUX.2 Klein 9B",
    searchKeywords: "flux 2 klein 9b",
    priority: "secondary",
  },
  {
    category: "image_generation",
    label: "Z Image Turbo",
    searchKeywords: "z-image turbo",
    priority: "secondary",
  },
  {
    category: "image_generation",
    label: "Krea 3 Text to Image",
    searchKeywords: "krea",
    priority: "secondary",
  },
  {
    category: "image_generation",
    label: "Nano Banana 3",
    searchKeywords: "nano banana",
    priority: "secondary",
  },

  // Image editing
  {
    category: "image_editing",
    label: "FLUX.3 Klein Image Editing",
    searchKeywords: "flux klein edit",
    priority: "primary",
  },
  {
    category: "image_editing",
    label: "Krea 3 Edit",
    searchKeywords: "krea edit",
    priority: "secondary",
  },
  {
    category: "image_editing",
    label: "Nano Banana 3 Edit",
    searchKeywords: "nano banana edit",
    priority: "secondary",
  },
  {
    category: "image_editing",
    label: "Bria RMBG 2.0",
    searchKeywords: "bria rmbg",
    priority: "secondary",
  },
  {
    category: "image_editing",
    label: "Birefnet Background Removal V2",
    searchKeywords: "birefnet v2",
    priority: "secondary",
  },
  {
    category: "image_editing",
    label: "Image Outpaint",
    searchKeywords: "outpaint",
    priority: "secondary",
  },
  {
    category: "image_editing",
    label: "SeedVR2",
    searchKeywords: "seedvr2",
    priority: "secondary",
  },
  {
    category: "image_editing",
    label: "Recraft Crisp Upscale",
    searchKeywords: "recraft crisp upscale",
    priority: "secondary",
  },

  // Video generation
  {
    category: "video_generation",
    label: "HappyWan Image to Video",
    searchKeywords: "wan image to video",
    priority: "primary",
  },
  {
    category: "video_generation",
    label: "HappyWan Text to Video",
    searchKeywords: "wan text to video",
    priority: "secondary",
  },
  {
    category: "video_generation",
    label: "HappyWan Prime Image to Video",
    searchKeywords: "wan prime",
    priority: "secondary",
  },
  {
    category: "video_generation",
    label: "H3 Max Image to Video",
    searchKeywords: "hailuo max",
    priority: "secondary",
  },
  {
    category: "video_generation",
    label: "H3 Max Turbo Reference to Video",
    searchKeywords: "hailuo turbo",
    priority: "secondary",
  },
  {
    category: "video_generation",
    label: "MiniMax H3 Max Keyframes",
    searchKeywords: "minimax keyframes",
    priority: "secondary",
  },
];

export interface ProviderEnvStatus {
  hasFalKey: boolean;
  hasBillingKey: boolean;
  dailyBudgetUsd: number;
  maxConcurrentGenerations: number;
  liveExecutionAllowed: boolean;
  videoEnabled: boolean;
}

export function getServerProviderEnvStatus(): ProviderEnvStatus {
  const hasFalKey = Boolean(process.env.FAL_KEY?.trim());
  const hasBillingKey = Boolean(process.env.FAL_BILLING_KEY?.trim());

  const rawBudget = Number(process.env.AI_DAILY_BUDGET_USD?.trim() ?? "0");
  const dailyBudgetUsd =
    Number.isFinite(rawBudget) && rawBudget > 0 ? rawBudget : 0;

  const rawConcurrent = Number(
    process.env.MAX_CONCURRENT_GENERATIONS?.trim() ?? "1"
  );
  const maxConcurrentGenerations =
    Number.isFinite(rawConcurrent) && rawConcurrent >= 1
      ? Math.floor(rawConcurrent)
      : 1;

  const liveExecutionAllowed = hasFalKey && dailyBudgetUsd > 0;

  return {
    hasFalKey,
    hasBillingKey,
    dailyBudgetUsd,
    maxConcurrentGenerations,
    liveExecutionAllowed,
    videoEnabled: liveExecutionAllowed,
  };
}

export interface AgentSdkProbeResult {
  env: ProviderEnvStatus;
  agentAuthenticated: boolean;
  agentModels: Array<{ id: string; label: string; tag?: string }>;
  preferencesError: string | null;
  probeError: string | null;
}

export async function probeAgentSdkAccess(): Promise<AgentSdkProbeResult> {
  const env = getServerProviderEnvStatus();
  if (!env.hasFalKey) {
    return {
      env,
      agentAuthenticated: false,
      agentModels: [],
      preferencesError: null,
      probeError: "FAL_KEY is missing.",
    };
  }

  try {
    const agent = createServerAgentClient();
    const agentModels = await agent.models.listAgentModels();

    let preferencesError: string | null = null;
    try {
      await agent.preferences.retrieve();
    } catch (err) {
      preferencesError =
        err instanceof Error ? err.message : "Failed to retrieve preferences.";
    }

    return {
      env,
      agentAuthenticated: true,
      agentModels: agentModels.map((m) => ({
        id: m.id,
        label: m.label,
        tag: m.tag,
      })),
      preferencesError,
      probeError: null,
    };
  } catch (err) {
    return {
      env,
      agentAuthenticated: false,
      agentModels: [],
      preferencesError: null,
      probeError:
        err instanceof Error ? err.message : "Agent SDK probe failed.",
    };
  }
}

export interface SpendingBoundAssessment {
  hasProviderResponseSpendCap: boolean;
  unattendedPublicPaidAllowed: boolean;
  reason: string;
}

export function getSpendingBoundAssessment(): SpendingBoundAssessment {
  const allowUnbounded =
    process.env.ALLOW_UNBOUNDED_AGENT_SPEND?.trim().toLowerCase() === "true";

  return {
    hasProviderResponseSpendCap: false,
    unattendedPublicPaidAllowed: allowUnbounded,
    reason: allowUnbounded
      ? "Unbounded multi-step Agent SDK spend explicitly enabled by configuration."
      : "Installed @fal-ai/client AgentRequest does not expose a hard per-response USD cap; public paid generation is restricted to authorized smoke-test accounts.",
  };
}

export function isUserAuthorizedForPaidGeneration(
  userEmail?: string | null
): boolean {
  if (
    process.env.ALLOW_UNBOUNDED_AGENT_SPEND?.trim().toLowerCase() === "true"
  ) {
    return true;
  }

  const normalized = userEmail?.trim().toLowerCase();
  if (!normalized) return false;

  const smokeEmail = process.env.SMOKE_TEST_USER_EMAIL?.trim().toLowerCase();
  const superAdmin = process.env.SUPER_ADMIN_EMAIL?.trim().toLowerCase();

  return (
    (Boolean(smokeEmail) && normalized === smokeEmail) ||
    (Boolean(superAdmin) && normalized === superAdmin)
  );
}

export async function lookupCandidateModelEndpoints(
  keywords: string,
  limit = 3
): Promise<Array<{ id: string; modelId: string; title: string; category: string }>> {
  const agent = createServerAgentClient();
  const res = await agent.models.list({ keywords, limit });
  return res.items.map((item) => ({
    id: item.id,
    modelId: item.modelId,
    title: item.title,
    category: item.category,
  }));
}
