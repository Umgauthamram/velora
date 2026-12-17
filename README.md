# Velora

**Imagine in motion.** Create images and videos, refine every detail, and keep your ideas together in one creative workspace.

- **Live Deployment:** `https://veloradotai.vercel.app`
- **Demo Video:** Pending recording (scheduled prior to submission)

---

## 1. Version 1 — What Actually Shipped

- **Official fal Agent SDK Orchestration (`@fal-ai/client@1.11.0-alpha.4`):**
  - Server-side `createFalClient({ credentials }).agent` integration in [client.ts](file:///g:/projects/Velora/lib/fal/client.ts) and [agent.ts](file:///g:/projects/Velora/lib/fal/agent.ts).
  - Agent-managed conversations (`agent.conversations.create`), idempotent response creation (`agent.responses.create`), live SSE streaming (`agent.responses.stream`), polling recovery (`agent.responses.retrieve`), clarification & approval handling (`agent.responses.answer`), and cancellation (`agent.responses.cancel`).
  - Plain-object snapshot mapping for `output_text`, `final_artifacts`, `artifacts`, and `pending_inputs`.
- **Authentication, Sessions & Account Deletion (`/login`, `/signup`, `/verify-email`, `/settings`):**
  - Passwordless Google OAuth and 6-digit Gmail OTP (`nodemailer`) via Auth.js v5 with HMAC-SHA256 OTP digests, 5-minute TTL, 5 max attempts, and 60-second resend cooldown.
  - Non-merging identity rules, exclusive `SUPER_ADMIN_EMAIL` bootstrap, Upstash Redis session registry, PostgreSQL `sessionVersion` checks, single-device/global logout, and permanent account deletion (`DELETE /api/settings` with `"DELETE"` confirmation and last-super-admin protection).
- **Studio Workspace & Reference Editing (`/studio`):**
  - Conversational thread + composer with starter drafts, refresh recovery (`/studio?chat=<id>`), and SSE progress cards.
  - Reference image uploads (`/api/uploads`) validated by magic bytes, PNG/JPEG/WebP dimensions, and a Vercel-safe `4 MB` ceiling, stored privately in Upstash Blob and served via owner-checked `/api/assets/[id]`.
  - Reference-based image editing (`sourceAssetId` lineage with signed HTTPS URLs for private uploads) and side-by-side / split-slider `ImageCompareModal`.
  - Fixed **Animate** lifecycle submitting `mediaType: "video"` with source image reference, video player controls/poster, and budget/ticket enforcement.
  - Six per-turn creative skills (`Product Photography`, `Cinematic Director`, `Portrait Studio`, `Commercial Creator`, `Background Editor`, `Image to Motion`) wired via `applySkillGuidance`.
- **Durable Projects, Spending Protection & Admin (`/projects`, `/skills`, `/admin`):**
  - Saving an asset to a private project copies trusted provider media into private Upstash Blob storage (`lib/storage/durable.ts`) so saved work survives provider URL expiry.
  - Atomic ticket reservation + `generations_one_active_per_user_uidx` partial unique index in Neon, plus integer `microUSD` daily spend cap (`lib/generations/budget.ts`, UTC reset) and explicit Demo mode (`sim:...`) consuming zero real tickets/budget.
  - Role-gated `/admin` console with `credit_ledger` grants, user suspension/revocation, cached `/api/admin/provider` probe & global generation pause toggle, and fail-closed Upstash Ratelimit guards (`auth`, `generation`, `write`, `read`, `admin`).

> **Current Provider Access Note (Verified in Phase 32):** Probing `agent.models.listAgentModels()` with the currently configured `FAL_KEY` returned `This API key requires the AGENT preset permissions`, and `AI_DAILY_BUDGET_USD` is set to `0.00`. Live Agent SDK media execution requires regenerating `FAL_KEY` with the **AGENT** preset and funding/authorizing a positive `AI_DAILY_BUDGET_USD`. Until then, unfunded/unconfigured runs execute in visibly labeled **Demo mode**.

---

## 2. Version 2 — Ordered Roadmap

1. **Live Funded Agent SDK Verification:** Regenerate `FAL_KEY` with the **AGENT** preset, set `AI_DAILY_BUDGET_USD > 0`, and run end-to-end live image, edit, and video generations with `FAL_BILLING_KEY` balance sync.
2. **Automated Browser E2E & Load Suite:** Add Playwright E2E coverage across desktop/mobile viewports and `k6` concurrency benchmarks against staging.
3. **Encrypted Multi-Account Provider Rotation:** Add `PROVIDER_ENCRYPTION_KEY` key storage and manual provider switching in `/admin`.

---

## Architecture & Technology Stack

- **Framework:** Next.js 16 (App Router, Turbopack, strict TypeScript), React 19, Tailwind CSS v4
- **AI Orchestration:** `@fal-ai/client@1.11.0-alpha.4` (official fal Agent SDK)
- **Database:** Neon PostgreSQL + Drizzle ORM (`@neondatabase/serverless`)
- **Coordination & Caching:** Upstash Redis + `@upstash/ratelimit`
- **Private Storage:** Upstash Blob (`@upstash/blob`)
- **Auth & Email:** Auth.js (`next-auth@beta`), Google OAuth, Nodemailer (Gmail SMTP)
- **Testing:** Vitest (`tests/*.test.ts`)

---

## Local Development & Verification

### Prerequisites
- Node.js `22.20+`
- pnpm `10+`

### Setup
1. Install dependencies:
   ```bash
   pnpm install
   ```
2. Copy `.env.example` to `.env.local` and configure Neon, Upstash Redis, Upstash Blob, Auth.js, Google OAuth, Gmail SMTP, and fal Agent credentials (`FAL_KEY` with **AGENT** preset):
   ```bash
   cp .env.example .env.local
   ```
3. Push the Drizzle schema to Neon:
   ```bash
   node --env-file=.env.local ./node_modules/drizzle-kit/bin.cjs push
   ```
4. Run development server:
   ```bash
   pnpm dev
   ```

### Verification Commands
```bash
pnpm lint       # ESLint checks
pnpm typecheck  # Strict TypeScript check
pnpm test       # Vitest unit tests (28 tests across 5 files)
pnpm build      # Next.js production build
```
