# Velora — Engineering Write-Up

**Target Submission:** `careers@email.gostudio.ai`  
**Live URL:** `https://veloradotai.vercel.app`

---

## 1. Version 1 — What Shipped & Verified

Velora is a Next.js 16 (App Router, strict TypeScript) creative workspace backed by **Neon PostgreSQL (Drizzle ORM)**, **Upstash Redis + Ratelimit**, **Upstash Blob**, **Auth.js v5** (Google OAuth + Gmail OTP), and the official **fal Agent SDK (`@fal-ai/client@1.11.0-alpha.4`)**.

- **Agent SDK & Studio:** `/studio` orchestrates `agent.conversations.create` and `agent.responses.{create,retrieve,stream,answer,cancel}` with plain-object snapshot serialization (`output_text`, `final_artifacts`, `pending_inputs`), refresh recovery (`/studio?chat=<id>`), `sourceAssetId` edit lineage with signed HTTPS references, fixed `Animate` (`mediaType: "video"`), and 6 per-turn creative skills.
- **Auth, Storage & Safety:** Passwordless Google OAuth and 6-digit Gmail OTP (`nodemailer`) with Redis session registry, Neon `sessionVersion` checks, permanent account deletion (`DELETE /api/settings`), `4 MB` magic-byte + dimension-validated uploads, owner-checked `/api/assets/[id]`, and durable Upstash Blob copying when saving assets to `/projects`.
- **Cost & Admin Controls:** Atomic Neon ticket reservation + `generations_one_active_per_user_uidx`, integer `microUSD` daily spend cap (`UTC` reset), fail-closed rate limiting (`auth` & `generation`), `/admin` user/ledger/provider controls, and explicit Demo mode (`sim:...`) consuming zero real tickets or budget.
- **Verified Provider Note:** Velora implements the official fal Agent SDK integration (`@fal-ai/client@1.11.0-alpha.4`). We tested the first-turn recovery and accounting with SDK fixtures and verified the Studio media workflow using the labeled demo path. Live fal Agent generation was not verified (`FAL_KEY` returned `This API key requires the AGENT preset permissions` and `AI_DAILY_BUDGET_USD=0.00`).

### Ordered V2 Backlog
1. Regenerate `FAL_KEY` with the `AGENT` preset, fund `AI_DAILY_BUDGET_USD > 0`, and verify live image/edit/video + `FAL_BILLING_KEY` sync.
2. Add Playwright E2E browser tests and `k6` concurrency benchmarks against staging.
3. Add encrypted multi-account provider key rotation (`PROVIDER_ENCRYPTION_KEY`) in `/admin`.

---

## 2. User Problem & Product Decisions

Creators want to generate and refine visual ideas without losing previous versions, accidentally double-spending limited credits on a refresh, or having saved assets break when temporary provider URLs expire. Velora solves this through conversational creation (`/studio?chat=<id>`), explicit `sourceAssetId` references for non-destructive editing and side-by-side comparison, durable Upstash Blob copying on project save, and limited reviewer allowances (`2` images, `1` video).

## 3. Key Engineering Decisions & Trade-Offs

- **Official fal Agent SDK vs. Direct Queue:** Using `createFalClient().agent` enables multi-turn conversation state, `clarification`/`approval` `pending_inputs`, and artifact extraction (`final_artifacts`) while keeping provider response IDs persisted in PostgreSQL for SSE reconnection and duplicate submission deduplication (`clientSubmissionId`).
- **PostgreSQL Authority + Redis Coordination:** Neon enforces durable ownership, `credit_ledger` auditability, and the single-active-job partial unique index, while Upstash Redis handles fast session revocation, rate limiting, and integer `microUSD` daily spend reservations — never holding DB transactions open across external Agent SDK calls.
- **Explicit Demo Mode vs. Blocking Unfunded Workspaces:** When `AI_DAILY_BUDGET_USD` is `0.00`, Velora visibly labels runs as **Demo mode** and consumes zero real tickets or monetary budget, rather than silently failing or fabricating live provider output.
