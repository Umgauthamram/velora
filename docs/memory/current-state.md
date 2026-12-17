# Current Project State

## 1. System Overview & Purpose
- **Project Name**: Velora
- **Active Branch**: `main`
- **Production Domain**: `https://veloradotai.vercel.app`
- **Target Schedule**: Dev target Dec 18, 2026; video recording Dec 19, 2026; assignment deadline Dec 20, 2026 22:20 IST (GoStudio.ai internship assignment; submission to `careers@email.gostudio.ai`)
- **Primary Purpose**: Creative AI workspace to generate images and videos, refine and compare versions, and organize saved work in private projects.
- **Languages**: TypeScript (`strict: true`)
- **Frameworks / Libraries**: Next.js 16 (App Router), React 19, Tailwind CSS v4, pnpm, Veeshree, `@fal-ai/client@1.11.0-alpha.4` (official fal Agent SDK), Drizzle ORM (`@neondatabase/serverless`), Upstash Redis, Upstash Blob, Upstash Ratelimit, Auth.js (`next-auth@beta`), Nodemailer, Geist, Lucide, Sonner, next-themes, Vitest

## 2. Active Feature / Milestone
- **Current Focus**: Phase 32 Complete — Live Generation, Provider Access & Cost Verification (`lib/fal/provider.ts`, `scripts/verify-phase32.ts`)
- **Status**: Phase 32 complete with documented provider blockers; awaiting user approval to start Phase 33

## 3. Verified Provider Access & Blockers (Phase 32)
- `FAL_KEY` is configured (`len=72`), `FAL_BILLING_KEY` is empty, `AI_DAILY_BUDGET_USD=0.00`, `MAX_CONCURRENT_GENERATIONS=1`.
- Probing `createServerAgentClient().models.listAgentModels()` returned: **`This API key requires the AGENT preset permissions`**.
- Because `FAL_KEY` lacks the `AGENT` preset and `AI_DAILY_BUDGET_USD` is `0.00` (with `$0.00` paid balance previously observed), live Agent SDK generation and candidate model endpoint lookup are blocked until:
  1. `FAL_KEY` is regenerated with the **AGENT** permission preset (and optional `FAL_BILLING_KEY` with **Billing** read-only preset).
  2. `AI_DAILY_BUDGET_USD` is set `> 0` and the fal account has confirmed free Agent SDK eligibility or funded paid balance.

## 4. Recent Progress (Rolling Snapshot - Max 5)
- Phases 28–30: Vitest (`tests/core.test.ts`), `README.md`, `docs/one-page-writeup.md` (`9e9c931`)
- Landing & Studio UI Refinement: Auros-inspired landing page, floating/curvy sidebar, theme transitions, per-asset downloads, auto-naming
- Phase 31: Integrated official fal Agent SDK (`@fal-ai/client@1.11.0-alpha.4`, `lib/fal/agent.ts`, runner, stream, respond, `tests/agent-sdk.test.ts`) (`c2ac371`)
- Phase 32: Added `lib/fal/provider.ts` (candidate catalog, `getServerProviderEnvStatus`, `probeAgentSdkAccess`, `lookupCandidateModelEndpoints`) and `scripts/verify-phase32.ts`; verified exact permission blocker

## 5. Next Immediate Steps
- [ ] Phase 33: Real image editing, artifact reuse, and durable Upstash Blob storage (after user approval)
- [ ] Phases 34–37: Credit/budget/rate-limit enforcement, video & skills wiring, full test/deploy, final docs & handoff
