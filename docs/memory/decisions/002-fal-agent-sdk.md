# ADR 002: Official fal Agent SDK Orchestration (`@fal-ai/client@1.11.0-alpha.4`)

## Status
Accepted

## Context
Velora initially used `fal.queue.submit` / `fal.queue.status` / `fal.queue.result` directly against hardcoded model IDs (`fal-ai/flux/dev`). To support true creative agent orchestration — agent-managed conversations, multi-turn clarification questions and approvals (`pending_inputs`), artifact reuse (`final_artifacts`), streaming (`agent.responses.stream`), and creative skill routing — Velora requires the official fal Agent SDK (`fal.agent`).

Investigation of npm releases showed `@fal-ai/client@1.11.0` and `@fal-ai/client@1.11.0-alpha.6` do not include `src/agent/`, whereas `@fal-ai/client@1.11.0-alpha.4` exposes `createFalClient({ credentials }).agent` with full `responses` and `conversations` APIs.

## Decision
1. Pin `@fal-ai/client` to `1.11.0-alpha.4`.
2. Centralize all server-side Agent SDK calls in `lib/fal/client.ts` (`createServerFalClient`, `createServerAgentClient`) and `lib/fal/agent.ts` (`createAgentConversation`, `createAgentResponse`, `retrieveAgentResponse`, `streamAgentResponse`, `answerAgentInput`, `cancelAgentResponse`, and plain-object snapshot mappers).
3. Persist `conversations.remoteConversationId` and `generations.providerResponseId`, and map `AgentResponseView` getters (`output_text`, `artifacts`, `final_artifacts`, `pending_inputs`) into plain objects before sending over SSE/JSON.
4. Keep explicit `sim:...` demo mode only when `FAL_KEY` or `AI_DAILY_BUDGET_USD` is missing/zero, clearly labeled as Demo mode.
