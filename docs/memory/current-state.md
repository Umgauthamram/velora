# Current Project State

## 1. System Overview & Purpose
- **Project Name**: Velora
- **Active Branch**: `main`
- **Production Domain**: `https://veloradotai.vercel.app`
- **Target Schedule**: Assignment received Dec 15, 2026 22:20 IST; 5-day window ends Dec 20, 2026 22:20 IST; Dec 19, 2026 reserved for recording & submission (`careers@email.gostudio.ai`)
- **Primary Purpose**: Creative AI workspace to generate images and videos, refine and compare versions, and organize saved work in private projects.
- **Languages**: TypeScript (`strict: true`)
- **Frameworks / Libraries**: Next.js 16 (App Router), React 19, Tailwind CSS v4, pnpm, Veeshree, `@fal-ai/client@1.11.0-alpha.4` (official fal Agent SDK), Drizzle ORM (`@neondatabase/serverless`), Upstash Redis, Upstash Blob, Upstash Ratelimit, Auth.js (`next-auth@beta`), Nodemailer, Geist, Lucide, Sonner, next-themes, Vitest

## 2. Active Feature / Milestone
- **Current Focus**: Phases 38–43 Release Fixes Complete (Atomic Lua Spend/Settlement, Midnight Windowing, Global Concurrency, Server-Scoped Idempotency, Monotonic Sync, SSE Bounded Reconnect, Neon DB Concurrency Verified)
- **Status**: Engineering & verification complete; live fal Agent SDK media run remains Blocked pending `AGENT`-preset `FAL_KEY` and approved `AI_DAILY_BUDGET_USD > 0`

## 3. Verified Provider Access & Blockers (Phase 38 Recheck)
- `FAL_KEY`: configured (fails read-only Agent probe with **`This API key requires the AGENT preset permissions`**)
- `FAL_BILLING_KEY`: missing
- `AI_DAILY_BUDGET_USD`: `0.00`, `MAX_CONCURRENT_GENERATIONS`: `1`
- Live Agent SDK image/edit/video execution is blocked until `FAL_KEY` is updated to the **AGENT** preset and `AI_DAILY_BUDGET_USD > 0` with confirmed free eligibility or funded balance.

## 4. Recent Progress (Rolling Snapshot - Max 5)
- Phase 35: Fixed `Animate` `mediaType: "video"` submission & attachment `sourceAssetId`, video poster/controls, 6 creative skills (`e3cab4a`)
- Phase 36: Added permanent account deletion (`DELETE /api/settings`), expanded unit tests (`ab7d12d`)
- Phase 37: Updated `README.md`, `docs/one-page-writeup.md`, and `.env.example` (`1662638`)
- Phases 38–43: Separated read-only Agent probe (`scripts/verify-phase32.ts`); implemented atomic Redis Lua spend reservation & marker-claim settlement with UTC midnight windowing and pending unknown-cost tracking (`lib/generations/budget.ts`), global `MAX_CONCURRENT_GENERATIONS` & demo zero-ticket isolation (`lib/generations/tickets.ts`), server-scoped `velora:${gen.id}` idempotency, monotonic status sync & text-only/mismatched-media ticket rules (`lib/generations/runner.ts`), and bounded SSE reconnect (`StudioWorkspace.tsx`); verified 31/31 Vitest unit tests + live Neon `verify-tickets.ts` & `verify-ownership.ts`

## 5. Next Immediate Steps
- [ ] Owner: Regenerate `FAL_KEY` with the **AGENT** preset in fal, set `FAL_KEY` + `AI_DAILY_BUDGET_USD > 0` in `.env.local` and Vercel, and run one live Studio image + edit proof
- [ ] Push `main` to GitHub / Vercel and complete signed-in browser smoke test (Google OAuth + Gmail OTP)
- [ ] Record 3–5 minute demo walkthrough and submit to `careers@email.gostudio.ai`
