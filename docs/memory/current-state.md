# Current Project State

## 1. System Overview & Purpose
- **Project Name**: Velora
- **Active Branch**: `main`
- **Production Domain**: `https://veloradotai.vercel.app`
- **Target Schedule**: Assignment received Dec 15, 2026 22:20 IST; 5-day window ends Dec 20, 2026 22:20 IST; Dec 19, 2026 reserved for recording & submission (`careers@email.gostudio.ai`)
- **Primary Purpose**: Creative AI workspace to generate images and videos, refine and compare versions, and organize saved work in private projects.
- **Languages**: TypeScript (`strict: true`)
- **Frameworks / Libraries**: Next.js 16 (App Router), React 19, Tailwind CSS v4, pnpm, Veeshree, `@fal-ai/client@1.11.0-alpha.4` (official fal Agent SDK), Drizzle ORM (`@neondatabase/serverless` + `Pool` transactions), Upstash Redis, Upstash Blob, Upstash Ratelimit, Auth.js (`next-auth@beta`), Nodemailer, Geist, Lucide, Sonner, next-themes, Vitest

## 2. Active Feature / Milestone
- **Current Focus**: Four Release Hardening Fixes Complete — Atomic Single-Lua Spend Settlement/Reconciliation, Real Spending-Bound Enforcement, Transactional Neon Global Concurrency, & Uncertain Acceptance Recovery
- **Status**: Engineering & verification complete (`35/35` Vitest unit tests + live Neon 2-user/tab/finalization test); live fal Agent SDK Studio image proof remains Blocked pending `AGENT`-preset `FAL_KEY` and approved `AI_DAILY_BUDGET_USD > 0`

## 3. Verified Provider Access & Blockers
- `FAL_KEY`: configured (fails read-only Agent probe with **`This API key requires the AGENT preset permissions`**)
- `FAL_BILLING_KEY`: missing
- `AI_DAILY_BUDGET_USD`: `0.00`, `MAX_CONCURRENT_GENERATIONS`: `1`
- `@fal-ai/client@1.11.0-alpha.4` `AgentRequest` has no hard per-response USD cap; unattended public reviewer paid generation is restricted (`isUserAuthorizedForPaidGeneration`) to `SMOKE_TEST_USER_EMAIL` / `SUPER_ADMIN_EMAIL` unless `ALLOW_UNBOUNDED_AGENT_SPEND=true`.

## 4. Recent Progress (Rolling Snapshot - Max 5)
- `f59045a`: Phases 38–43 initial atomic spend/ticket accounting, server-scoped idempotency, monotonic sync, and SSE reconnect
- `7b1870c`: Fixed Next.js 16 prerender `crypto.getRandomValues()` error on `/` by calling `connection()` before `auth()`
- Release Hardening (4 Fixes):
  1. Single-Lua atomic spend settlement (`SETTLE_SPEND_LUA`) & pending-to-final reconciliation (`RECONCILE_PENDING_LUA`) with 7-day job markers & UTC midnight windowing (`lib/generations/budget.ts`)
  2. Real spending-bound restriction (`getSpendingBoundAssessment`, `isUserAuthorizedForPaidGeneration`) & atomic approval claim (`lib/fal/provider.ts`, `lib/generations/runner.ts`)
  3. Neon `Pool` transactional global concurrency (`pg_advisory_xact_lock`, `lib/db/index.ts`, `lib/generations/tickets.ts`) verified by 2-user & concurrent-finalization test (`scripts/verify-tickets.ts`)
  4. Uncertain provider acceptance & DB-write failure recovery with Redis request/response fallback & confirmed 4xx vs uncertain 5xx/timeout separation (`lib/generations/runner.ts`, `tests/recovery.test.ts`)

## 5. Next Immediate Steps
- [ ] Owner: Regenerate `FAL_KEY` with the **AGENT** preset in fal, set `FAL_KEY` + `AI_DAILY_BUDGET_USD > 0` in `.env.local` and Vercel, push `main`, and run one live Studio image + edit proof
- [ ] Record 3–5 minute demo walkthrough (only after Recording Gate passes) and submit to `careers@email.gostudio.ai`
