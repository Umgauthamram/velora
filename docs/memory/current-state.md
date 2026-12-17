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
- **Current Focus**: Phase 36 Complete — System Testing, Account Deletion, Security & Build Readiness
- **Status**: Phase 36 complete; awaiting user approval to start Phase 37 (Final Documentation, Write-up and Handoff)

## 3. Verified Provider Access & Blockers (Phase 32)
- `FAL_KEY` is configured (`len=72`), `FAL_BILLING_KEY` is empty, `AI_DAILY_BUDGET_USD=0.00`, `MAX_CONCURRENT_GENERATIONS=1`.
- Probing `createServerAgentClient().models.listAgentModels()` returned: **`This API key requires the AGENT preset permissions`**.
- Live Agent SDK generation remains blocked until `FAL_KEY` uses the **AGENT** preset and `AI_DAILY_BUDGET_USD > 0` with confirmed free eligibility or funded balance.

## 4. Recent Progress (Rolling Snapshot - Max 5)
- Phase 32: Added `lib/fal/provider.ts` and `scripts/verify-phase32.ts`; verified `AGENT` preset & `$0` budget blockers (`c5f88e1`)
- Phase 33: Fixed reference editing signed URLs, `/api/assets/[id]` URL separation, durable Upstash Blob save (`lib/storage/durable.ts`), 4 MB upload limit & dimension check, `ImageCompareModal` hardening (`53a7d27`)
- Phase 34: Added integer microUSD daily spend cap (`lib/generations/budget.ts`, UTC reset), demo-mode zero-ticket/zero-budget separation, fail-closed `auth` & `generation` rate limits with `Retry-After`, and `/api/admin/provider` endpoint (`32b549f`)
- Phase 35: Fixed `Animate` `mediaType: "video"` submission & attachment `sourceAssetId` forwarding in `StudioWorkspace.tsx`, added video poster/controls, and wired all 6 creative skills (`e3cab4a`)
- Phase 36: Added permanent account deletion (`DELETE /api/settings` + Settings UI with `DELETE` confirmation and last-super-admin protection), expanded automated tests (`tests/agent-sdk.test.ts`, `tests/budget.test.ts`, `tests/admin.test.ts`), and verified lint/typecheck/test/build/security

## 5. Next Immediate Steps
- [ ] Phase 37: Final documentation, write-up, landing-page accuracy, and handoff (after user approval)
