import type { AgentRequest, AgentResponseView } from "@fal-ai/client";
import { assets, messages } from "../lib/db/schema.ts";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const {
  mockRedisStore,
  mockRedisSetFailKeys,
  mockReserveGenerationTicket,
  mockFinalizeGenerationTicket,
  mockReserveDailySpend,
  mockSettleDailySpend,
  mockCreateAgentConversation,
  mockSubmitExactAgentRequest,
  mockRetrieveAgentResponse,
  mockAnswerAgentInput,
  mockGetOwnedGeneration,
  dbState,
} = vi.hoisted(() => ({
  mockRedisStore: new Map<string, string>(),
  mockRedisSetFailKeys: new Set<string>(),
  mockReserveGenerationTicket: vi.fn(),
  mockFinalizeGenerationTicket: vi.fn(),
  mockReserveDailySpend: vi.fn(),
  mockSettleDailySpend: vi.fn(),
  mockCreateAgentConversation: vi.fn(),
  mockSubmitExactAgentRequest: vi.fn(),
  mockRetrieveAgentResponse: vi.fn(),
  mockAnswerAgentInput: vi.fn(),
  mockGetOwnedGeneration: vi.fn(),
  dbState: {
    conversations: new Map<string, Record<string, unknown>>(),
    messages: new Map<string, Record<string, unknown>>(),
    generations: new Map<string, Record<string, unknown>>(),
    assets: [] as Array<Record<string, unknown>>,
  },
}));

vi.mock("../lib/redis/client.ts", () => ({
  redisKey: (...parts: string[]) => ["velora", ...parts].join(":"),
  getRedis: () => ({
    get: async <T>(key: string): Promise<T | null> =>
      (mockRedisStore.get(key) as T | undefined) ?? null,
    set: async (key: string, val: string) => {
      if (mockRedisSetFailKeys.has(key)) {
        throw new Error("Redis write failed");
      }
      mockRedisStore.set(key, val);
      return "OK";
    },
  }),
}));

vi.mock("../lib/generations/tickets.ts", () => ({
  reserveGenerationTicket: (...args: unknown[]) =>
    mockReserveGenerationTicket(...args),
  finalizeGenerationTicket: (...args: unknown[]) =>
    mockFinalizeGenerationTicket(...args),
  getBudgetStatus: () => ({
    dailyBudgetUsd: 1,
    hasApprovedBudget: true,
    videoEnabled: true,
    videoDisabledReason: null,
  }),
}));

vi.mock("../lib/generations/budget.ts", () => ({
  isDemoSimulationAllowed: () => false,
  isGlobalGenerationPaused: async () => false,
  getDailySpendSnapshot: async () => ({
    dateUtc: "2026-12-18",
    resetTimezone: "UTC",
    dailyBudgetUsd: 1,
    reservedUsd: 0.1,
    settledUsd: 0,
    pendingUsd: 0,
    remainingUsd: 0.9,
    isGlobalPaused: false,
  }),
  reserveDailySpend: (...args: unknown[]) => mockReserveDailySpend(...args),
  settleDailySpend: (...args: unknown[]) => mockSettleDailySpend(...args),
}));

vi.mock("../lib/fal/agent.ts", async () => {
  const actual =
    await vi.importActual<typeof import("../lib/fal/agent.ts")>(
      "../lib/fal/agent.ts"
    );
  return {
    ...actual,
    createAgentConversation: (...args: unknown[]) =>
      mockCreateAgentConversation(...args),
    submitExactAgentRequest: (...args: unknown[]) =>
      mockSubmitExactAgentRequest(...args),
    retrieveAgentResponse: (...args: unknown[]) =>
      mockRetrieveAgentResponse(...args),
    answerAgentInput: (...args: unknown[]) => mockAnswerAgentInput(...args),
  };
});

vi.mock("../lib/db/ownership.ts", () => ({
  getOwnedAsset: async () => null,
  getOwnedConversation: async (_ownerId: string, id: string) =>
    dbState.conversations.get(id) ?? null,
  getOwnedGeneration: (...args: unknown[]) => mockGetOwnedGeneration(...args),
}));

vi.mock("../lib/db/index.ts", () => ({
  getDb: () => ({
    insert: () => ({
      values: (vals: Record<string, unknown>) => {
        if ("title" in vals) {
          const id = "conv_local_1";
          const row = {
            id,
            ...vals,
            remoteConversationId: null,
            createdAt: new Date(),
            updatedAt: new Date(),
          };
          dbState.conversations.set(id, row);
          return { returning: async () => [row] };
        }
        if ("role" in vals) {
          const id = "msg_local_1";
          const row = { id, ...vals, createdAt: new Date() };
          dbState.messages.set(id, row);
          return { returning: async () => [row] };
        }
        dbState.assets.push({ id: "asset_local_1", ...vals });
        return { returning: async () => [{ id: "asset_local_1", ...vals }] };
      },
    }),
    update: () => ({
      set: (vals: Record<string, unknown>) => ({
        where: () => {
          const gen = dbState.generations.get("gen_local_1");
          // Simulate atomic WHERE status = 'awaiting_input' claim when transitioning to generating
          let claimed: Record<string, unknown> | undefined = gen;
          if (
            gen &&
            vals.status === "generating" &&
            gen.status !== "awaiting_input"
          ) {
            claimed = undefined;
          }
          if (claimed && ("providerResponseId" in vals || "status" in vals)) {
            Object.assign(claimed, vals);
          }
          const msg = dbState.messages.get("msg_local_1");
          if (msg && "pendingQuestion" in vals) {
            msg.pendingQuestion = vals.pendingQuestion;
          }
          const conv = dbState.conversations.get("conv_local_1");
          if (conv && "remoteConversationId" in vals) {
            Object.assign(conv, vals);
          }
          return {
            returning: async () => (claimed ? [claimed] : []),
          };
        },
      }),
    }),
    select: () => ({
      from: (table: unknown) => ({
        where: () => ({
          limit: async () => {
            if (table === messages) {
              const msg = dbState.messages.get("msg_local_1");
              return msg ? [{ pendingQuestion: msg.pendingQuestion }] : [];
            }
            if (table === assets) {
              return dbState.assets.length > 0 ? [dbState.assets[0]] : [];
            }
            return [];
          },
        }),
      }),
    }),
  }),
}));

import {
  buildAgentRequestPayload,
  DEFAULT_TEXT_TO_IMAGE_MODEL,
} from "../lib/fal/agent.ts";
import {
  extractCostClassification,
  isConfirmedProviderRejection,
  pollAndAdvanceGeneration,
  respondToGenerationQuestion,
  startGenerationJob,
} from "../lib/generations/runner.ts";
import {
  getSpendingBoundAssessment,
  isUserAuthorizedForPaidGeneration,
} from "../lib/fal/provider.ts";

function makeCompletedImageView(
  overrides: Partial<AgentResponseView> = {}
): AgentResponseView {
  return {
    id: "resp_first_turn",
    status: "completed",
    error: null,
    output: [],
    usage: {
      cost: { currency: "USD", settled: 0.04, estimated: 0.05 },
    },
    fal: {
      conversation_id: "fal_conv_first_turn",
      phase: "finished",
      sequence_number: 5,
      pending_input_ids: [],
      final_artifact_ids: ["art_1"],
    },
    output_text: "",
    artifacts: [],
    final_artifacts: [
      {
        id: "art_1",
        type: "fal.artifact",
        kind: "media",
        media_type: "image",
        revision: 1,
        files: [
          {
            role: "primary",
            url: "https://fal.media/files/perfume.png",
            mime_type: "image/png",
          },
        ],
        metadata: { width: 1024, height: 1024 },
      },
    ],
    pending_inputs: [],
    ...overrides,
  };
}

describe("first-turn replay, recovery & spending bounds", () => {
  const origFalKey = process.env.FAL_KEY;
  const origBudget = process.env.AI_DAILY_BUDGET_USD;
  const origSmoke = process.env.SMOKE_TEST_USER_EMAIL;

  beforeEach(() => {
    mockRedisStore.clear();
    mockRedisSetFailKeys.clear();
    dbState.conversations.clear();
    dbState.messages.clear();
    dbState.generations.clear();
    dbState.assets = [];
    vi.clearAllMocks();

    process.env.FAL_KEY = "test-agent-key";
    process.env.AI_DAILY_BUDGET_USD = "1.00";
    process.env.SMOKE_TEST_USER_EMAIL = "smoke@example.com";

    mockReserveDailySpend.mockResolvedValue({
      ok: true,
      mode: "live",
      reservedMicroUsd: 100_000,
      dateUtc: "2026-12-18",
    });

    mockReserveGenerationTicket.mockImplementation(async (p) => {
      const row = {
        id: "gen_local_1",
        ownerId: p.ownerId,
        conversationId: p.conversationId,
        sourceMessageId: p.sourceMessageId,
        providerConnectionId: null,
        clientSubmissionId: p.clientSubmissionId,
        providerResponseId: null,
        mediaType: p.mediaType,
        model: p.model,
        prompt: p.prompt,
        status: "preparing",
        errorCode: null,
        errorMessage: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        completedAt: null,
      };
      dbState.generations.set("gen_local_1", row);
      return { ok: true, generation: row, deduplicated: false };
    });

    mockGetOwnedGeneration.mockImplementation(async (_ownerId, id: string) => {
      return dbState.generations.get(id) ?? null;
    });

    mockFinalizeGenerationTicket.mockImplementation(async (p) => {
      const gen = dbState.generations.get(p.generationId);
      if (gen) {
        gen.status = p.outcome;
        gen.errorCode = p.errorCode ?? null;
        gen.errorMessage = p.errorMessage ?? null;
      }
      return gen ?? null;
    });
  });

  afterEach(() => {
    process.env.FAL_KEY = origFalKey;
    process.env.AI_DAILY_BUDGET_USD = origBudget;
    process.env.SMOKE_TEST_USER_EMAIL = origSmoke;
  });

  it("replays first-turn lost acknowledgement with the exact resolved conversation, request body, and idempotency key", async () => {
    mockCreateAgentConversation.mockResolvedValueOnce({
      id: "fal_conv_first_turn",
      title: "Perfume bottle",
      active_response_ids: [],
    });

    const recordedCalls: Array<{
      request: AgentRequest;
      idempotencyKey?: string;
    }> = [];

    // 1st attempt: provider accepted, acknowledgement lost (timeout)
    mockSubmitExactAgentRequest.mockImplementationOnce(
      async (req: AgentRequest, key?: string) => {
        recordedCalls.push({ request: req, idempotencyKey: key });
        throw new Error("Socket timeout after provider accepted");
      }
    );

    // 2nd attempt (replay): returns same provider response with completed image
    mockSubmitExactAgentRequest.mockImplementationOnce(
      async (req: AgentRequest, key?: string) => {
        recordedCalls.push({ request: req, idempotencyKey: key });
        return makeCompletedImageView();
      }
    );

    const started = await startGenerationJob({
      ownerId: "user_1",
      ownerEmail: "smoke@example.com",
      prompt: "Create one product photo of a matte black perfume bottle.",
      clientSubmissionId: "sub_first_turn",
      mediaType: "image",
    });

    expect(started.ok).toBe(true);
    if (!started.ok) return;

    expect(started.snapshot.status).toBe("preparing");
    expect(mockFinalizeGenerationTicket).not.toHaveBeenCalled();

    // Resume via normal recovery path
    const recovered = await pollAndAdvanceGeneration(
      started.snapshot.id,
      "user_1"
    );

    expect(recovered?.status).toBe("completed");
    expect(recovered?.id).toBe("gen_local_1");
    expect(recovered?.providerResponseId).toBe("resp_first_turn");

    // Both attempts must have the exact same remote conversation ID, body, and idempotency key
    expect(recordedCalls).toHaveLength(2);
    expect(recordedCalls[0].request.conversation).toBe("fal_conv_first_turn");
    expect(recordedCalls[1].request).toEqual(recordedCalls[0].request);
    expect(recordedCalls[0].idempotencyKey).toBe("velora:gen_local_1");
    expect(recordedCalls[1].idempotencyKey).toBe("velora:gen_local_1");

    // Reserved once, settled once
    expect(mockReserveGenerationTicket).toHaveBeenCalledTimes(1);
    expect(mockReserveDailySpend).toHaveBeenCalledTimes(1);
    expect(mockSettleDailySpend).toHaveBeenCalledTimes(1);
    expect(mockFinalizeGenerationTicket).toHaveBeenCalledTimes(1);
    expect(mockFinalizeGenerationTicket).toHaveBeenCalledWith(
      expect.objectContaining({ outcome: "completed" })
    );
  });

  it("produces zero provider submissions and cleans up reservations if recovery record fails to save", async () => {
    mockCreateAgentConversation.mockResolvedValueOnce({
      id: "fal_conv_1",
      title: "Test",
      active_response_ids: [],
    });
    mockRedisSetFailKeys.add("velora:req:gen_local_1");

    const res = await startGenerationJob({
      ownerId: "user_1",
      ownerEmail: "smoke@example.com",
      prompt: "Perfume bottle",
      clientSubmissionId: "sub_redis_fail",
      mediaType: "image",
    });

    expect(res.ok).toBe(false);
    expect(mockSubmitExactAgentRequest).not.toHaveBeenCalled();
    expect(mockSettleDailySpend).toHaveBeenCalledWith(
      expect.objectContaining({ unbilled: true, outcome: "failed" })
    );
    expect(mockFinalizeGenerationTicket).toHaveBeenCalledWith(
      expect.objectContaining({ outcome: "failed" })
    );
  });

  it("treats confirmed 403 rejection as unbilled failure distinct from uncertain acceptance", async () => {
    mockCreateAgentConversation.mockResolvedValueOnce({
      id: "fal_conv_2",
      title: "Test",
      active_response_ids: [],
    });
    mockSubmitExactAgentRequest.mockRejectedValueOnce({
      status: 403,
      message: "Exhausted balance",
    });

    const res = await startGenerationJob({
      ownerId: "user_1",
      ownerEmail: "smoke@example.com",
      prompt: "Perfume bottle",
      clientSubmissionId: "sub_403",
      mediaType: "image",
    });

    expect(res.ok).toBe(false);
    expect(mockSettleDailySpend).toHaveBeenCalledWith(
      expect.objectContaining({ unbilled: true, outcome: "failed" })
    );
    expect(mockFinalizeGenerationTicket).toHaveBeenCalledWith(
      expect.objectContaining({ outcome: "failed" })
    );
  });

  it("distinguishes confirmed 4xx rejection from uncertain timeouts/5xx", () => {
    expect(isConfirmedProviderRejection({ status: 400 })).toBe(true);
    expect(isConfirmedProviderRejection({ status: 403 })).toBe(true);
    expect(isConfirmedProviderRejection({ status: 504 })).toBe(false);
    expect(isConfirmedProviderRejection(new Error("timeout"))).toBe(false);
  });

  it("distinguishes settled cost, estimated-only cost, and missing cost", () => {
    expect(
      extractCostClassification(
        makeCompletedImageView({
          usage: { cost: { currency: "USD", settled: 0.04, estimated: 0.05 } },
        })
      )
    ).toEqual({ settledUsd: 0.04, isEstimateOnly: false });

    expect(
      extractCostClassification(
        makeCompletedImageView({
          usage: { cost: { currency: "USD", estimated: 0.05 } },
        })
      )
    ).toEqual({ settledUsd: 0.05, isEstimateOnly: true });

    expect(
      extractCostClassification(makeCompletedImageView({ usage: null }))
    ).toEqual({ settledUsd: null, isEstimateOnly: false });
  });

  it("restricts unattended public paid generation when SDK lacks hard per-response USD cap", () => {
    const origSuper = process.env.SUPER_ADMIN_EMAIL;
    const origUnbounded = process.env.ALLOW_UNBOUNDED_AGENT_SPEND;

    try {
      process.env.ALLOW_UNBOUNDED_AGENT_SPEND = "false";
      process.env.SUPER_ADMIN_EMAIL = "owner@example.com";

      const assessment = getSpendingBoundAssessment();
      expect(assessment.hasProviderResponseSpendCap).toBe(false);
      expect(assessment.unattendedPublicPaidAllowed).toBe(false);

      expect(isUserAuthorizedForPaidGeneration("smoke@example.com")).toBe(true);
      expect(isUserAuthorizedForPaidGeneration("owner@example.com")).toBe(true);
      expect(isUserAuthorizedForPaidGeneration("reviewer@example.com")).toBe(
        false
      );
    } finally {
      process.env.SUPER_ADMIN_EMAIL = origSuper;
      process.env.ALLOW_UNBOUNDED_AGENT_SPEND = origUnbounded;
    }
  });

  it("scopes generation_settings_overrides to fal-ai/flux/schnell with reviewBeforeGenerating, pauses before generating, and blocks duplicate approvals", async () => {
    const req = buildAgentRequestPayload({
      prompt: "Create one product photograph.",
      conversationId: "fal_conv_review",
    });

    expect(req.fal?.generation_settings_overrides).toEqual({
      groups: {
        "text-to-image": { model: DEFAULT_TEXT_TO_IMAGE_MODEL },
      },
      preferredModels: {
        "text-to-image": DEFAULT_TEXT_TO_IMAGE_MODEL,
      },
      reviewBeforeGenerating: true,
    });

    mockCreateAgentConversation.mockResolvedValueOnce({
      id: "fal_conv_review",
      title: "Review test",
      active_response_ids: [],
    });

    mockSubmitExactAgentRequest.mockResolvedValueOnce({
      id: "resp_awaiting_1",
      status: "in_progress",
      error: null,
      output: [
        {
          id: "msg_plan_1",
          type: "message",
          role: "assistant",
          status: "in_progress",
          content: [
            {
              id: "plan_1",
              type: "fal.block",
              kind: "plan",
              revision: 1,
              fallback_text: "Generate 1 image with fal-ai/flux/schnell",
              data: {
                title: "Image generation plan",
                steps: [
                  {
                    id: "step_1",
                    label: "Generate 1 product image",
                    endpoint_id: "fal-ai/flux/schnell",
                    model_pinned: true,
                    requires_approval: true,
                  },
                ],
              },
            },
          ],
        },
      ],
      usage: {
        cost: { currency: "USD", estimated: 0.003 },
      },
      fal: {
        conversation_id: "fal_conv_review",
        phase: "waiting_for_input",
        sequence_number: 2,
        pending_input_ids: ["inp_approve_1"],
        final_artifact_ids: [],
      },
      output_text: "",
      artifacts: [],
      final_artifacts: [],
      pending_inputs: [
        {
          id: "inp_approve_1",
          type: "fal.input_request",
          status: "pending",
          prompt: "Approve generating 1 image with fal-ai/flux/schnell?",
          kind: "approval",
          target: { item_id: "plan_1", revision: 1 },
          accepted_answers: ["approve", "reject"],
        },
      ],
    });

    const started = await startGenerationJob({
      ownerId: "user_1",
      ownerEmail: "smoke@example.com",
      prompt: "Create one product photograph.",
      clientSubmissionId: "sub_review_1",
      mediaType: "image",
    });

    expect(started.ok).toBe(true);
    if (!started.ok) return;

    expect(started.snapshot.status).toBe("awaiting_input");
    expect(started.snapshot.pendingQuestion?.kind).toBe("approval");
    expect(started.snapshot.pendingQuestion?.description).toContain(
      "fal-ai/flux/schnell"
    );
    expect(started.snapshot.pendingQuestion?.description).toContain(
      "Estimated cost: $0.0030"
    );

    // Concurrent duplicate approvals must authorize at most ONE answerAgentInput call
    mockAnswerAgentInput.mockResolvedValueOnce(
      makeCompletedImageView({ id: "resp_awaiting_1" })
    );

    await Promise.all([
      respondToGenerationQuestion({
        generationId: "gen_local_1",
        ownerId: "user_1",
        ownerEmail: "smoke@example.com",
        decision: "approve",
      }),
      respondToGenerationQuestion({
        generationId: "gen_local_1",
        ownerId: "user_1",
        ownerEmail: "smoke@example.com",
        decision: "approve",
      }),
    ]);

    expect(mockAnswerAgentInput).toHaveBeenCalledTimes(1);
    expect(mockFinalizeGenerationTicket).toHaveBeenCalledTimes(1);
  });
});
