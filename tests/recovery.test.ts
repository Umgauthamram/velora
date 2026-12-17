import type { AgentResponseView } from "@fal-ai/client";
import { describe, expect, it } from "vitest";
import {
  extractCostClassification,
  isConfirmedProviderRejection,
} from "../lib/generations/runner.ts";
import {
  getSpendingBoundAssessment,
  isUserAuthorizedForPaidGeneration,
} from "../lib/fal/provider.ts";

function makeCostView(
  cost: NonNullable<AgentResponseView["usage"]>["cost"] | undefined
): AgentResponseView {
  return {
    id: "resp_cost",
    status: "completed",
    error: null,
    output: [],
    usage: cost ? { cost } : null,
    fal: {
      conversation_id: "conv_1",
      phase: "finished",
      sequence_number: 1,
      pending_input_ids: [],
      final_artifact_ids: [],
    },
    output_text: "",
    artifacts: [],
    final_artifacts: [],
    pending_inputs: [],
  };
}

describe("provider rejection vs uncertain acceptance, cost & spending bounds", () => {
  it("distinguishes confirmed 4xx rejection from uncertain timeouts/5xx", () => {
    expect(isConfirmedProviderRejection({ status: 400 })).toBe(true);
    expect(isConfirmedProviderRejection({ status: 401 })).toBe(true);
    expect(isConfirmedProviderRejection({ status: 403 })).toBe(true);
    expect(isConfirmedProviderRejection({ statusCode: 422 })).toBe(true);

    expect(isConfirmedProviderRejection({ status: 500 })).toBe(false);
    expect(isConfirmedProviderRejection({ status: 502 })).toBe(false);
    expect(isConfirmedProviderRejection({ status: 504 })).toBe(false);
    expect(isConfirmedProviderRejection(new Error("fetch timeout"))).toBe(
      false
    );
  });

  it("distinguishes settled cost, estimated-only cost, and missing cost", () => {
    expect(
      extractCostClassification(
        makeCostView({ currency: "USD", settled: 0.04, estimated: 0.05 })
      )
    ).toEqual({ settledUsd: 0.04, isEstimateOnly: false });

    expect(
      extractCostClassification(
        makeCostView({ currency: "USD", settled: 0, estimated: 0.05 })
      )
    ).toEqual({ settledUsd: 0, isEstimateOnly: false });

    expect(
      extractCostClassification(makeCostView({ currency: "USD", estimated: 0.05 }))
    ).toEqual({ settledUsd: 0.05, isEstimateOnly: true });

    expect(extractCostClassification(makeCostView(undefined))).toEqual({
      settledUsd: null,
      isEstimateOnly: false,
    });
  });

  it("restricts unattended public paid generation when SDK lacks hard per-response USD cap", () => {
    const origSmoke = process.env.SMOKE_TEST_USER_EMAIL;
    const origSuper = process.env.SUPER_ADMIN_EMAIL;
    const origUnbounded = process.env.ALLOW_UNBOUNDED_AGENT_SPEND;

    try {
      process.env.ALLOW_UNBOUNDED_AGENT_SPEND = "false";
      process.env.SMOKE_TEST_USER_EMAIL = "smoke@example.com";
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
      process.env.SMOKE_TEST_USER_EMAIL = origSmoke;
      process.env.SUPER_ADMIN_EMAIL = origSuper;
      process.env.ALLOW_UNBOUNDED_AGENT_SPEND = origUnbounded;
    }
  });
});
