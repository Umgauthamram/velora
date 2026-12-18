import type {
  AgentAnswer,
  AgentArtifact,
  AgentConversation,
  AgentInputContent,
  AgentInputRequest,
  AgentOutputItem,
  AgentPlanBlock,
  AgentRequest,
  AgentResponseView,
} from "@fal-ai/client";
import { createServerAgentClient } from "./client.ts";

export type MappedGenerationStatus =
  | "preparing"
  | "queued"
  | "generating"
  | "awaiting_input"
  | "completed"
  | "failed"
  | "cancelled";

export interface PendingQuestionOption {
  id: string;
  label: string;
  description?: string;
}

export interface PendingQuestionPayload {
  inputRequestId?: string;
  kind?: "clarification" | "approval";
  questionId?: string;
  prompt: string;
  choices?: string[];
  options?: PendingQuestionOption[];
  allowCustomText?: boolean;
  description?: string;
  sourceAssetId?: string;
}

export interface ResolvedMediaFile {
  url: string;
  mimeType: string;
  mediaType: "image" | "video";
  width: number | null;
  height: number | null;
  durationMs: number | null;
}

export interface PlainAgentResponseSnapshot {
  id: string;
  status: AgentResponseView["status"];
  mappedStatus: MappedGenerationStatus;
  conversationId: string;
  phase: AgentResponseView["fal"]["phase"];
  sequenceNumber: number;
  outputText: string;
  artifacts: AgentArtifact[];
  finalArtifacts: AgentArtifact[];
  primaryArtifact: AgentArtifact | null;
  primaryFile: ResolvedMediaFile | null;
  pendingInputs: AgentInputRequest[];
  pendingQuestion: PendingQuestionPayload | null;
  errorCode: string | null;
  errorMessage: string | null;
  usage: AgentResponseView["usage"];
}

export async function createAgentConversation(
  title?: string | null
): Promise<AgentConversation> {
  const agent = createServerAgentClient();
  return agent.conversations.create({
    title: title ?? null,
  });
}

export function buildAgentInputContent(params: {
  prompt: string;
  sourceImageUrl?: string | null;
  sourceArtifactId?: string | null;
}): AgentInputContent[] {
  const content: AgentInputContent[] = [];

  if (params.sourceArtifactId) {
    content.push({
      type: "fal.input_artifact",
      artifact_id: params.sourceArtifactId,
    });
  } else if (
    params.sourceImageUrl &&
    /^https?:\/\//i.test(params.sourceImageUrl)
  ) {
    content.push({
      type: "input_image",
      image_url: params.sourceImageUrl,
    });
  }

  content.push({
    type: "input_text",
    text: params.prompt,
  });

  return content;
}

export const DEFAULT_TEXT_TO_IMAGE_MODEL = "fal-ai/flux/schnell";

export function buildAgentRequestPayload(params: {
  prompt: string;
  conversationId?: string | null;
  skills?: string[];
  sourceImageUrl?: string | null;
  sourceArtifactId?: string | null;
  onAmbiguity?: "ask";
  preferredTextToImageModel?: string;
  reviewBeforeGenerating?: boolean;
}): AgentRequest {
  const content = buildAgentInputContent({
    prompt: params.prompt,
    sourceImageUrl: params.sourceImageUrl,
    sourceArtifactId: params.sourceArtifactId,
  });

  const targetModel =
    params.preferredTextToImageModel ?? DEFAULT_TEXT_TO_IMAGE_MODEL;
  const reviewBeforeGenerating = params.reviewBeforeGenerating ?? true;

  return {
    input: [
      {
        role: "user",
        content,
      },
    ],
    ...(params.conversationId ? { conversation: params.conversationId } : {}),
    fal: {
      on_ambiguity: params.onAmbiguity ?? "ask",
      generation_settings_overrides: {
        groups: {
          "text-to-image": {
            model: targetModel,
          },
        },
        preferredModels: {
          "text-to-image": targetModel,
        },
        reviewBeforeGenerating,
      },
      ...(params.skills && params.skills.length > 0
        ? { skills: params.skills }
        : {}),
    },
  };
}

export async function submitExactAgentRequest(
  request: AgentRequest,
  idempotencyKey?: string
): Promise<AgentResponseView> {
  const agent = createServerAgentClient();
  return agent.responses.create(
    request,
    idempotencyKey ? { idempotencyKey } : undefined
  );
}

export async function createAgentResponse(params: {
  prompt: string;
  conversationId?: string | null;
  idempotencyKey?: string;
  skills?: string[];
  sourceImageUrl?: string | null;
  sourceArtifactId?: string | null;
  onAmbiguity?: "ask";
}): Promise<AgentResponseView> {
  const request = buildAgentRequestPayload(params);
  return submitExactAgentRequest(request, params.idempotencyKey);
}

export async function retrieveAgentResponse(
  responseId: string
): Promise<AgentResponseView> {
  const agent = createServerAgentClient();
  return agent.responses.retrieve(responseId);
}

export function streamAgentResponse(
  responseId: string,
  signal?: AbortSignal
): AsyncIterable<AgentResponseView> {
  const agent = createServerAgentClient();
  return agent.responses.stream(responseId, signal ? { signal } : undefined);
}

export async function answerAgentInput(params: {
  responseId: string;
  inputRequestId: string;
  answer: AgentAnswer;
}): Promise<AgentResponseView> {
  const agent = createServerAgentClient();
  return agent.responses.answer(params.responseId, {
    input_request_id: params.inputRequestId,
    answer: params.answer,
  });
}

export async function cancelAgentResponse(
  responseId: string
): Promise<AgentResponseView> {
  const agent = createServerAgentClient();
  return agent.responses.cancel(responseId);
}

export function extractAgentArtifacts(
  response: Pick<AgentResponseView, "final_artifacts" | "artifacts">
): AgentArtifact[] {
  if (response.final_artifacts && response.final_artifacts.length > 0) {
    return [...response.final_artifacts];
  }
  if (response.artifacts && response.artifacts.length > 0) {
    return [...response.artifacts];
  }
  return [];
}

function getArtifactPrimaryFileUrl(artifact: AgentArtifact): string | null {
  if (!artifact.files?.length) return null;
  const primary = artifact.files.find(
    (f) => f.role === "primary" && Boolean(f.url)
  );
  if (primary?.url) return primary.url;
  return artifact.files.find((f) => Boolean(f.url))?.url ?? null;
}

export function pickPrimaryMediaArtifact(
  artifacts: AgentArtifact[],
  preferredMediaType?: "image" | "video"
): AgentArtifact | null {
  if (!artifacts.length) return null;

  const mediaArtifacts = artifacts.filter(
    (a) =>
      (a.media_type === "image" ||
        a.media_type === "video" ||
        a.kind === "media") &&
      Boolean(getArtifactPrimaryFileUrl(a))
  );

  if (!mediaArtifacts.length) return null;

  if (preferredMediaType) {
    const exact = mediaArtifacts.find(
      (a) => a.media_type === preferredMediaType
    );
    if (exact) return exact;
  }

  return mediaArtifacts[0] ?? null;
}

export function resolveArtifactMediaFile(
  artifact: AgentArtifact | null
): ResolvedMediaFile | null {
  if (!artifact || !artifact.files?.length) return null;

  const file =
    artifact.files.find((f) => f.role === "primary" && Boolean(f.url)) ??
    artifact.files.find((f) => Boolean(f.url));
  if (!file?.url) return null;

  const mediaType: "image" | "video" =
    artifact.media_type === "video" || file.mime_type.startsWith("video/")
      ? "video"
      : "image";

  const width =
    typeof artifact.metadata?.width === "number"
      ? artifact.metadata.width
      : null;
  const height =
    typeof artifact.metadata?.height === "number"
      ? artifact.metadata.height
      : null;
  const durationSec =
    typeof artifact.metadata?.duration === "number"
      ? artifact.metadata.duration
      : null;

  return {
    url: file.url,
    mimeType:
      file.mime_type || (mediaType === "video" ? "video/mp4" : "image/png"),
    mediaType,
    width,
    height,
    durationMs: durationSec !== null ? Math.round(durationSec * 1000) : null,
  };
}

export function mapAgentStatusToGenerationStatus(
  response: Pick<AgentResponseView, "status" | "fal" | "pending_inputs">
): MappedGenerationStatus {
  const hasPending = Boolean(
    response.pending_inputs && response.pending_inputs.length > 0
  );

  if (
    response.status === "in_progress" &&
    (response.fal.phase === "waiting_for_input" || hasPending)
  ) {
    return "awaiting_input";
  }

  if (response.status === "queued" || response.fal.phase === "queued") {
    return "queued";
  }

  if (response.status === "in_progress") {
    return "generating";
  }

  if (response.status === "completed") {
    return "completed";
  }

  if (response.status === "cancelled") {
    return "cancelled";
  }

  return "failed";
}

export function mapPendingInputToQuestion(
  input: AgentInputRequest | undefined,
  outputItems?: AgentOutputItem[],
  estimatedCostUsd?: number | null
): PendingQuestionPayload | null {
  if (!input) return null;

  if (input.kind === "clarification") {
    const firstQuestion = input.questions[0];
    if (!firstQuestion) {
      return {
        inputRequestId: input.id,
        kind: "clarification",
        prompt: input.prompt || "Clarification needed to continue.",
        allowCustomText: true,
      };
    }

    return {
      inputRequestId: input.id,
      kind: "clarification",
      questionId: firstQuestion.id,
      prompt: firstQuestion.text || input.prompt,
      choices: firstQuestion.options.map((opt) => opt.label),
      options: firstQuestion.options.map((opt) => ({
        id: opt.id,
        label: opt.label,
        description: opt.description,
      })),
      allowCustomText: firstQuestion.allow_text,
    };
  }

  if (input.kind === "approval") {
    const detailParts: string[] = [];
    const targetItem = outputItems?.find(
      (item) => "id" in item && item.id === input.target.item_id
    );

    let planBlock: AgentPlanBlock | undefined;
    if (!targetItem && outputItems) {
      for (const item of outputItems) {
        if (item.type === "message") {
          const found = item.content.find(
            (c) => c.type === "fal.block" && c.id === input.target.item_id
          );
          if (found && found.type === "fal.block") {
            planBlock = found as AgentPlanBlock;
            break;
          }
        }
      }
    }

    if (planBlock) {
      if (planBlock.kind === "plan" && Array.isArray(planBlock.data?.steps)) {
        const stepsText = planBlock.data.steps
          .map(
            (s, idx) =>
              `${idx + 1}. ${s.label}${s.endpoint_id ? ` (${s.endpoint_id})` : ""}`
          )
          .join(" · ");
        if (stepsText) {
          detailParts.push(
            `Operations (${planBlock.data.steps.length}): ${stepsText}`
          );
        }
      } else if (planBlock.fallback_text) {
        detailParts.push(planBlock.fallback_text);
      }
    } else if (targetItem && targetItem.type === "fal.operation") {
      detailParts.push(`Operation: ${targetItem.name} (${targetItem.kind})`);
    }

    if (typeof estimatedCostUsd === "number" && Number.isFinite(estimatedCostUsd)) {
      detailParts.push(`Estimated cost: $${estimatedCostUsd.toFixed(4)}`);
    }

    return {
      inputRequestId: input.id,
      kind: "approval",
      prompt: input.prompt || "Approve this action to continue?",
      ...(detailParts.length > 0 ? { description: detailParts.join(" | ") } : {}),
      allowCustomText: false,
    };
  }

  return null;
}

export function buildAgentAnswerFromUserResponse(params: {
  pendingQuestion: PendingQuestionPayload | null;
  decision: "approve" | "decline";
  answerText?: string;
}): AgentAnswer {
  const { pendingQuestion, decision, answerText } = params;

  if (
    pendingQuestion?.kind === "clarification" &&
    pendingQuestion.questionId
  ) {
    const trimmed = answerText?.trim() ?? "";
    const matchedOption = trimmed
      ? pendingQuestion.options?.find(
          (opt) =>
            opt.id === trimmed ||
            opt.label.toLowerCase() === trimmed.toLowerCase()
        )
      : undefined;

    return {
      kind: "answers",
      answers: [
        {
          question_id: pendingQuestion.questionId,
          selected_option_ids: matchedOption ? [matchedOption.id] : [],
          ...(!matchedOption && trimmed ? { text: trimmed } : {}),
        },
      ],
    };
  }

  return {
    kind: "approval",
    decision: decision === "decline" ? "reject" : "approve",
  };
}

export function mapAgentResponseToPlainSnapshot(
  response: AgentResponseView,
  preferredMediaType?: "image" | "video"
): PlainAgentResponseSnapshot {
  const artifacts = [...(response.artifacts ?? [])];
  const finalArtifacts = [...(response.final_artifacts ?? [])];
  const resolvedArtifacts = extractAgentArtifacts(response);
  const primaryArtifact = pickPrimaryMediaArtifact(
    resolvedArtifacts,
    preferredMediaType
  );
  const primaryFile = resolveArtifactMediaFile(primaryArtifact);
  const pendingInputs = [...(response.pending_inputs ?? [])];
  const pendingQuestion = mapPendingInputToQuestion(
    pendingInputs[0],
    response.output,
    response.usage?.cost?.estimated ?? null
  );

  return {
    id: response.id,
    status: response.status,
    mappedStatus: mapAgentStatusToGenerationStatus(response),
    conversationId: response.fal.conversation_id,
    phase: response.fal.phase,
    sequenceNumber: response.fal.sequence_number,
    outputText: response.output_text ?? "",
    artifacts,
    finalArtifacts,
    primaryArtifact,
    primaryFile,
    pendingInputs,
    pendingQuestion,
    errorCode: response.error?.code ?? null,
    errorMessage: response.error?.message ?? null,
    usage: response.usage ?? null,
  };
}
