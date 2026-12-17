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
- **Current Focus**: Phases 31–37 Complete — Official fal Agent SDK Integration, Editing/Storage Hardening, Spend Cap, Video/Skills, Testing & Final Docs
- **Status**: All 37 phases complete; ready for Vercel deployment verification, demo video recording, and final submission

## 3. Verified Provider Access & Blockers (Phase 32)
- `FAL_KEY` is configured (`len=72`), `FAL_BILLING_KEY` is empty, `AI_DAILY_BUDGET_USD=0.00`, `MAX_CONCURRENT_GENERATIONS=1`.
- Probing `createServerAgentClient().models.listAgentModels()` returned: **`This API key requires the AGENT preset permissions`**.
- Live Agent SDK generation remains blocked until `FAL_KEY` uses the **AGENT** preset and `AI_DAILY_BUDGET_USD > 0` with confirmed free eligibility or funded balance.

## 4. Recent Progress (Rolling Snapshot - Max 5)
- Phase 33: Reference editing signed URLs, `/api/assets/[id]` separation, durable Upstash Blob save (`lib/storage/durable.ts`), 4 MB upload limit & dimension check (`53a7d27`)
- Phase 34: Integer microUSD daily spend cap (`lib/generations/budget.ts`), demo-mode zero-ticket separation, fail-closed `auth` & `generation` rate limits, `/api/admin/provider` (`32b549f`)
- Phase 35: Fixed `Animate` `mediaType: "video"` submission & attachment `sourceAssetId` forwarding, video poster/controls, and 6 creative skills (`e3cab4a`)
- Phase 36: Added permanent account deletion (`DELETE /api/settings` + Settings UI), expanded Vitest suite to 28 tests across 5 files, security & build check (`ab7d12d`)
- Phase 37: Updated `.env.example`, `README.md`, and `docs/one-page-writeup.md` with accurate V1/V2 scope and verified provider status

## 5. Next Immediate Steps
- [ ] Push `main` to GitHub and verify live Vercel deployment (`https://veloradotai.vercel.app`)
- [ ] Optionally regenerate `FAL_KEY` with `AGENT` preset and fund `AI_DAILY_BUDGET_USD > 0` for live media recording
- [ ] Record 3–5 minute demo walkthrough and submit repo + `docs/one-page-writeup.md` to `careers@email.gostudio.ai`
