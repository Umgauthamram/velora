# Velora

**Imagine in motion.** Create images, refine every detail, and keep your ideas together in one creative workspace.

- **Live Deployment:** `https://veloradotai.vercel.app`

---

## 1. Version 1 — What Actually Shipped

V1 is **image-only** and implements the official **fal Agent SDK (`@fal-ai/client@1.11.0-alpha.4`)** via `createFalClient({ credentials }).agent` in [client.ts](file:///g:/projects/Velora/lib/fal/client.ts) and [agent.ts](file:///g:/projects/Velora/lib/fal/agent.ts).

- **Verified Live Agent SDK Image Generation (Local Studio):**
  - One genuine text-to-image generation was verified in local Studio (`http://localhost:3000/studio`) using `fal-ai/flux/schnell` via `agent.responses.create` with `reviewBeforeGenerating: true` and `"text-to-image"` `generation_settings_overrides`.
  - The Agent requested pre-generation approval (estimated cost `$0.003`), the owner approved once, and the job completed with a genuine `image/png` rendered in Studio (no Demo mode badge or SVG placeholder).
  - Image tickets decremented from `1` to `0` once; the final provider charge remained `pending` (`$0.25` was only the local test reservation cap, not a confirmed charge).
  - The completed result persisted after refreshing the completed chat, downloaded cleanly, saved to a private project in Upstash Blob, and reopened after reload. (Live mid-run refresh was not tested; mid-run refresh without a duplicate submission was verified in zero-budget **Demo mode** on Vercel.)
  - The saved project cover thumbnail was verified on Vercel (`https://veloradotai.vercel.app/projects`) after the `toBrowserAssetUrl` cover URL fix.
- **Authentication, Sessions & Account Deletion (`/login`, `/signup`, `/verify-email`, `/settings`):**
  - Google OAuth and 6-digit Gmail OTP (`nodemailer`) via Auth.js v5, non-merging identity rules, Upstash Redis session registry, Neon `sessionVersion` enforcement, global logout, and permanent account deletion (`DELETE /api/settings` with `"DELETE"` confirmation and last-super-admin protection).
- **Studio, Projects & Spending Protection (`/studio`, `/projects`, `/skills`, `/admin`):**
  - Conversational Studio with starter drafts, `4 MB` magic-byte & dimension-validated uploads (`/api/uploads`), owner-checked `/api/assets/[id]`, side-by-side / split-slider comparison modal, 6 per-turn creative skills, and recent conversation management (`Share`, `Pin`, `Rename`, `Mark as unread`, `Delete`).
  - Transactional Neon PostgreSQL ticket & global concurrency reservations (`pg_advisory_xact_lock`), atomic Redis Lua daily spend settlement & pending reconciliation (`UTC` reset), fail-closed Upstash Ratelimit guards, and `/admin` user/ledger/provider controls.
  - The hosted deployment can show a saved result or run a clearly labeled zero-ticket **Demo mode** simulation when enabled (`AI_DAILY_BUDGET_USD=0.00`, `ALLOW_DEMO_SIMULATION=true`).

### Known Limitations & Unverified Paths
- **Live image editing** through the Agent SDK remains **unverified** (implemented and fixture-tested only).
- **Video generation** is deferred to **V2** (`Animate` stays disabled when unfunded).
- **Live mid-run refresh** on a real paid Agent run was not observed (completed-result refresh was verified locally; mid-run refresh was verified in Demo mode on Vercel).

---

## 2. Version 2 — Ordered Roadmap

1. **Video Generation:** Fund and bound video models, enable `Animate`, and verify end-to-end video artifact playback, download, and video ticket settlement.
2. **Live Image Editing Verification:** Verify a live reference-based edit flow (`sourceAssetId` → Agent SDK → compare → save) with funded budget.
3. **Playwright E2E & Load Suite:** Add automated browser E2E tests and staging `k6` concurrency benchmarks.
4. **Encrypted Multi-Account Provider Rotation:** Add `PROVIDER_ENCRYPTION_KEY` key storage and provider balance sync in `/admin`.

---

## Architecture & Technology Stack

- **Framework:** Next.js 16 (App Router, Turbopack, strict TypeScript), React 19, Tailwind CSS v4
- **AI Orchestration:** `@fal-ai/client@1.11.0-alpha.4` (official fal Agent SDK)
- **Database:** Neon PostgreSQL + Drizzle ORM (`@neondatabase/serverless` HTTP & `Pool` transactions)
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
2. Copy `.env.example` to `.env.local` and configure Neon, Upstash Redis, Upstash Blob, Auth.js, Google OAuth, Gmail SMTP, and fal Agent credentials:
   ```bash
   cp .env.example .env.local
   ```
3. Push the Drizzle schema to Neon:
   ```bash
   node --env-file=.env.local ./node_modules/drizzle-kit/bin.cjs push
   ```
4. Start the development server:
   ```bash
   pnpm dev
   ```

### Verification Commands
```bash
pnpm lint       # ESLint checks
pnpm typecheck  # Strict TypeScript check
pnpm test       # Vitest unit tests (39 tests across 6 files)
pnpm build      # Next.js production build
```
