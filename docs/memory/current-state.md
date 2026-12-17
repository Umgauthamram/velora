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
- **Current Focus**: Phase 33 Complete — Real Image Editing, Artifact Reuse & Durable Media Persistence
- **Status**: Phase 33 complete; awaiting user approval to start Phase 34 (Credit Accounting, Spending Protection and Administration)

## 3. Verified Provider Access & Blockers (Phase 32)
- `FAL_KEY` is configured (`len=72`), `FAL_BILLING_KEY` is empty, `AI_DAILY_BUDGET_USD=0.00`, `MAX_CONCURRENT_GENERATIONS=1`.
- Probing `createServerAgentClient().models.listAgentModels()` returned: **`This API key requires the AGENT preset permissions`**.
- Live Agent SDK generation remains blocked until `FAL_KEY` uses the **AGENT** preset and `AI_DAILY_BUDGET_USD > 0` with confirmed free eligibility or funded balance.

## 4. Recent Progress (Rolling Snapshot - Max 5)
- Phases 28–30: Vitest (`tests/core.test.ts`), `README.md`, `docs/one-page-writeup.md` (`9e9c931`)
- Phase 31: Integrated official fal Agent SDK (`@fal-ai/client@1.11.0-alpha.4`, `lib/fal/agent.ts`, runner, stream, respond, `tests/agent-sdk.test.ts`) (`c2ac371`)
- Phase 32: Added `lib/fal/provider.ts` and `scripts/verify-phase32.ts`; verified `AGENT` preset & `$0` budget blockers (`c5f88e1`)
- Phase 33: Fixed signed URL resolution for private uploaded references, separated raw storage keys from `/api/assets/[id]` browser URLs, implemented `ensureDurableAssetStorage` on project save (`lib/storage/durable.ts`), removed competing `lib/storage/r2.ts`, added dimension/corruption validation and 4 MB Vercel-safe upload limit, hardened `ImageCompareModal`

## 5. Next Immediate Steps
- [ ] Phase 34: Credit accounting, daily spending enforcement, rate limiting, and admin/provider controls (after user approval)
- [ ] Phases 35–37: Video & skills wiring, full test/deploy, final docs & handoff
