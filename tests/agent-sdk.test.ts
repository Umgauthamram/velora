import type { AgentArtifact, AgentResponseView } from "@fal-ai/client";
import { describe, expect, it } from "vitest";
import {
  buildAgentAnswerFromUserResponse,
  buildAgentInputContent,
  extractAgentArtifacts,
  mapAgentResponseToPlainSnapshot,
  mapAgentStatusToGenerationStatus,
  mapPendingInputToQuestion,
  pickPrimaryMediaArtifact,
  resolveArtifactMediaFile,
} from "../lib/fal/agent.ts";
import {
  getServerProviderEnvStatus,
  MODEL_CANDIDATES,
} from "../lib/fal/provider.ts";

function makeArtifact(overrides: Partial<AgentArtifact> = {}): AgentArtifact {
  return {
    id: "art_1",
    type: "fal.artifact",
    kind: "media",
    media_type: "image",
    revision: 1,
    files: [
      {
        role: "primary",
        url: "https://fal.media/files/test-image.png",
        mime_type: "image/png",
      },
    ],
    metadata: {
      width: 1024,
      height: 1024,
    },
    ...overrides,
  };
}

function makeResponseView(
  overrides: Partial<AgentResponseView> = {}
): AgentResponseView {
  return {
    id: "resp_123",
    status: "completed",
    error: null,
    output: [],
    usage: null,
    fal: {
      conversation_id: "conv_123",
      phase: "finished",
      sequence_number: 4,
      pending_input_ids: [],
      final_artifact_ids: [],
    },
    output_text: "",
    artifacts: [],
    final_artifacts: [],
    pending_inputs: [],
    ...overrides,
  };
}

describe("fal Agent SDK mapping & helpers", () => {
  it("extracts final_artifacts first and falls back to artifacts", () => {
    const fallback = makeArtifact({ id: "art_fallback" });
    const finalArt = makeArtifact({ id: "art_final" });

    expect(
      extractAgentArtifacts(
        makeResponseView({
          artifacts: [fallback],
          final_artifacts: [finalArt],
        })
      ).map((a) => a.id)
    ).toEqual(["art_final"]);

    expect(
      extractAgentArtifacts(
        makeResponseView({
          artifacts: [fallback],
          final_artifacts: [],
        })
      ).map((a) => a.id)
    ).toEqual(["art_fallback"]);
  });

  it("picks primary media artifact respecting preferred media_type", () => {
    const img = makeArtifact({ id: "img_1", media_type: "image" });
    const vid = makeArtifact({
      id: "vid_1",
      media_type: "video",
      files: [
        {
          role: "primary",
          url: "https://fal.media/files/test.mp4",
          mime_type: "video/mp4",
        },
      ],
      metadata: { duration: 5.5 },
    });

    expect(pickPrimaryMediaArtifact([img, vid], "video")?.id).toBe("vid_1");
    expect(pickPrimaryMediaArtifact([img, vid], "image")?.id).toBe("img_1");
    expect(pickPrimaryMediaArtifact([vid], "image")?.id).toBe("vid_1");
    expect(pickPrimaryMediaArtifact([], "image")).toBeNull();

    const resolved = resolveArtifactMediaFile(vid);
    expect(resolved).toEqual({
      url: "https://fal.media/files/test.mp4",
      mimeType: "video/mp4",
      mediaType: "video",
      width: null,
      height: null,
      durationMs: 5500,
    });
  });

  it("maps AgentResponseView statuses accurately", () => {
    expect(
      mapAgentStatusToGenerationStatus(
        makeResponseView({
          status: "queued",
          fal: {
            conversation_id: "c",
            phase: "queued",
            sequence_number: 1,
            pending_input_ids: [],
            final_artifact_ids: [],
          },
        })
      )
    ).toBe("queued");

    expect(
      mapAgentStatusToGenerationStatus(
        makeResponseView({
          status: "in_progress",
          fal: {
            conversation_id: "c",
            phase: "running",
            sequence_number: 2,
            pending_input_ids: [],
            final_artifact_ids: [],
          },
        })
      )
    ).toBe("generating");

    expect(
      mapAgentStatusToGenerationStatus(
        makeResponseView({
          status: "in_progress",
          fal: {
            conversation_id: "c",
            phase: "waiting_for_input",
            sequence_number: 3,
            pending_input_ids: ["req_1"],
            final_artifact_ids: [],
          },
        })
      )
    ).toBe("awaiting_input");

    expect(
      mapAgentStatusToGenerationStatus(makeResponseView({ status: "cancelled" }))
    ).toBe("cancelled");

    expect(
      mapAgentStatusToGenerationStatus(
        makeResponseView({ status: "incomplete" })
      )
    ).toBe("failed");
  });

  it("maps clarification and approval pending inputs", () => {
    const qPayload = mapPendingInputToQuestion({
      id: "req_q1",
      type: "fal.input_request",
      status: "pending",
      prompt: "Clarification needed",
      kind: "clarification",
      questions: [
        {
          id: "q_aspect",
          text: "Which aspect ratio do you prefer?",
          multiple: false,
          allow_text: true,
          options: [
            { id: "opt_1", label: "1:1 Square" },
            { id: "opt_2", label: "16:9 Wide" },
          ],
        },
      ],
    });

    expect(qPayload).toEqual({
      inputRequestId: "req_q1",
      kind: "clarification",
      questionId: "q_aspect",
      prompt: "Which aspect ratio do you prefer?",
      choices: ["1:1 Square", "16:9 Wide"],
      options: [
        { id: "opt_1", label: "1:1 Square", description: undefined },
        { id: "opt_2", label: "16:9 Wide", description: undefined },
      ],
      allowCustomText: true,
    });

    const aPayload = mapPendingInputToQuestion({
      id: "req_a1",
      type: "fal.input_request",
      status: "pending",
      prompt: "Run high-cost video model?",
      kind: "approval",
      target: { item_id: "op_1", revision: 1 },
      accepted_answers: ["approve", "reject"],
    });

    expect(aPayload).toEqual({
      inputRequestId: "req_a1",
      kind: "approval",
      prompt: "Run high-cost video model?",
      allowCustomText: false,
    });
  });

  it("builds AgentAnswer for both option selection and custom text or approval", () => {
    const qPayload = mapPendingInputToQuestion({
      id: "req_q1",
      type: "fal.input_request",
      status: "pending",
      prompt: "Pick a style",
      kind: "clarification",
      questions: [
        {
          id: "q_style",
          text: "Pick a style",
          multiple: false,
          allow_text: true,
          options: [{ id: "opt_min", label: "Minimalist" }],
        },
      ],
    });

    expect(
      buildAgentAnswerFromUserResponse({
        pendingQuestion: qPayload,
        decision: "approve",
        answerText: "Minimalist",
      })
    ).toEqual({
      kind: "answers",
      answers: [
        {
          question_id: "q_style",
          selected_option_ids: ["opt_min"],
        },
      ],
    });

    expect(
      buildAgentAnswerFromUserResponse({
        pendingQuestion: qPayload,
        decision: "approve",
        answerText: "Brutalist editorial",
      })
    ).toEqual({
      kind: "answers",
      answers: [
        {
          question_id: "q_style",
          selected_option_ids: [],
          text: "Brutalist editorial",
        },
      ],
    });

    expect(
      buildAgentAnswerFromUserResponse({
        pendingQuestion: {
          inputRequestId: "req_a1",
          kind: "approval",
          prompt: "Approve?",
        },
        decision: "decline",
      })
    ).toEqual({
      kind: "approval",
      decision: "reject",
    });
  });

  it("builds AgentInputContent for text, https image, and fal artifact", () => {
    expect(buildAgentInputContent({ prompt: "Studio bottle" })).toEqual([
      { type: "input_text", text: "Studio bottle" },
    ]);

    expect(
      buildAgentInputContent({
        prompt: "Make background warmer",
        sourceImageUrl: "https://fal.media/files/src.png",
      })
    ).toEqual([
      { type: "input_image", image_url: "https://fal.media/files/src.png" },
      { type: "input_text", text: "Make background warmer" },
    ]);

    expect(
      buildAgentInputContent({
        prompt: "Make background warmer",
        sourceArtifactId: "art_99",
      })
    ).toEqual([
      { type: "fal.input_artifact", artifact_id: "art_99" },
      { type: "input_text", text: "Make background warmer" },
    ]);

    expect(
      buildAgentInputContent({
        prompt: "Edit",
        sourceImageUrl: "data:image/svg+xml;base64,AAA",
      })
    ).toEqual([{ type: "input_text", text: "Edit" }]);
  });

  it("serializes AgentResponseView into plain JSON-safe snapshot", () => {
    const view = makeResponseView({
      output_text: "Generated your perfume bottle.",
      final_artifacts: [makeArtifact()],
      error: { code: "WARN_0", message: "Minor warning" },
    });

    const plain = JSON.parse(
      JSON.stringify(mapAgentResponseToPlainSnapshot(view, "image"))
    ) as ReturnType<typeof mapAgentResponseToPlainSnapshot>;

    expect(plain.outputText).toBe("Generated your perfume bottle.");
    expect(plain.primaryFile?.url).toBe(
      "https://fal.media/files/test-image.png"
    );
    expect(plain.sequenceNumber).toBe(4);
    expect(plain.errorCode).toBe("WARN_0");
  });

  it("exposes structured model candidates and safe env status", () => {
    expect(MODEL_CANDIDATES.length).toBeGreaterThanOrEqual(19);
    expect(
      MODEL_CANDIDATES.some((m) => m.category === "image_generation")
    ).toBe(true);
    expect(MODEL_CANDIDATES.some((m) => m.category === "image_editing")).toBe(
      true
    );
    expect(
      MODEL_CANDIDATES.some((m) => m.category === "video_generation")
    ).toBe(true);

    const status = getServerProviderEnvStatus();
    expect(typeof status.hasFalKey).toBe("boolean");
    expect(typeof status.hasBillingKey).toBe("boolean");
    expect(typeof status.dailyBudgetUsd).toBe("number");
    expect(status.maxConcurrentGenerations).toBeGreaterThanOrEqual(1);
  });

  it("handles text-only response, missing artifact, and provider errors", () => {
    const textOnly = mapAgentResponseToPlainSnapshot(
      makeResponseView({
        status: "completed",
        output_text: "I need more details before generating.",
        artifacts: [],
        final_artifacts: [],
      }),
      "image"
    );
    expect(textOnly.mappedStatus).toBe("completed");
    expect(textOnly.primaryArtifact).toBeNull();
    expect(textOnly.primaryFile).toBeNull();
    expect(textOnly.outputText).toBe("I need more details before generating.");

    const missingArtifact = mapAgentResponseToPlainSnapshot(
      makeResponseView({
        status: "completed",
        output_text: "",
        artifacts: [],
        final_artifacts: [],
      }),
      "image"
    );
    expect(missingArtifact.primaryFile).toBeNull();

    const providerFailed = mapAgentResponseToPlainSnapshot(
      makeResponseView({
        status: "failed",
        error: { code: "BALANCE_EXHAUSTED", message: "Insufficient balance." },
      }),
      "image"
    );
    expect(providerFailed.mappedStatus).toBe("failed");
    expect(providerFailed.errorCode).toBe("BALANCE_EXHAUSTED");
    expect(providerFailed.errorMessage).toBe("Insufficient balance.");
  });
});
