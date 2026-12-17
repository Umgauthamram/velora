# Velora

**Imagine in motion.** Create images and videos, refine every detail, and keep your ideas together in one creative workspace.

Live deployment target: `https://veloradotai.vercel.app`

---

## What Shipped in V1

- **Authentication & Session Protection (`/login`, `/signup`, `/verify-email`):**
  - Passwordless Google OAuth and 6-digit Gmail OTP (`nodemailer`) via Auth.js v5.
  - Non-merging identity rules (`(provider, provider_account_id)` uniqueness) and exclusive `SUPER_ADMIN_EMAIL` bootstrap.
  - Upstash Redis-backed `sessionId` + Neon `sessionVersion` enforcement, 24-hour HTTP-only cookies, same-origin checks, and **Log out everywhere**.
- **Landing & Design System (`/`, `/privacy`):**
  - Dark/Light/System themes (`next-themes`), Geist typography, geometric `V` favicon/logo, Sonner toasts, and session-aware **Open studio** / **Start creating** CTA.
- **Studio Workspace (`/studio`):**
  - `240 px` collapsible-to-`64 px` sidebar, `60 px` top bar, `840 px` thread, `800 px` composer, and 4 draft-only starter cards.
  - Atomic ticket reservation + `generations_one_active_per_user_uidx` partial unique index in Neon.
  - Live SSE progress card (`Preparing` → `Queued` → `Generating` → `Completed`) with elapsed timer, snapshot replacement, and refresh recovery (`/studio?chat=<id>`).
  - Reference image upload (`/api/uploads`) with magic-byte & `10 MB` validation, private Upstash Blob storage, and owner-checked `/api/assets/[id]`.
- **Refine, Compare & Projects (`/projects`, `/skills`, `/settings`):**
  - Image editing (`sourceAssetId` lineage) and side-by-side / split-slider comparison modal.
  - Private projects gallery (`/projects`) with real create, save-asset, remove-asset, and delete controls.
  - Curated creative skill presets (`/skills`), user preferences (`/settings`), and budget-gated **Animate** action (disabled with explanation when `AI_DAILY_BUDGET_USD <= 0`).
- **Admin, Rate Limiting & Errors (`/admin`, `not-found.tsx`, `error.tsx`):**
  - Role-gated `/admin` console with sanitized request metadata, user suspension/revocation, `credit_ledger` ticket grants, last-super-admin protection, and provider status card.
  - Upstash sliding-window rate limits (`120` reads/min, `30` writes/min, `10` generations/min, failing closed on generation).

> **Note on Live fal.ai Generation:** `@fal-ai/client` (`1.11.0`) is wired in `lib/fal/client.ts` and `lib/generations/runner.ts`. During Phase 04 verification, `fal-ai/flux/dev` returned `403 Forbidden: Exhausted balance`, so live paid generation is gated behind `AI_DAILY_BUDGET_USD > 0` and falls back to a clearly labeled Demo mode when unfunded.

---

## Ordered V2 Roadmap

1. **Live Funded Media & Video Runs:** Top up fal.ai credits, set `AI_DAILY_BUDGET_USD`, and enable `fal-ai/wan-i2v` video generation + `FAL_BILLING_KEY` balance sync.
2. **Playwright E2E & k6 Load Suite:** Automate browser end-to-end tests across mobile/desktop and run `k6` concurrency benchmarks against the deployed preview.
3. **Encrypted Admin Key Rotation:** Add `PROVIDER_ENCRYPTION_KEY` storage and safe multi-account switching in `/admin`.

---

## Prerequisites & Local Setup

- **Node.js** `22.20+`
- **pnpm** `10+`

1. Install dependencies:
   ```bash
   pnpm install
   ```
2. Copy `.env.example` to `.env.local` and fill in your private credentials:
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

## Verification Commands

```bash
pnpm lint       # ESLint checks
pnpm typecheck  # Strict TypeScript check
pnpm test       # Vitest unit tests
pnpm build      # Next.js production build
```

Database & storage verification scripts:
- `node --env-file=.env.local --experimental-strip-types scripts/verify-ownership.ts` (passed against Neon)
- `node --env-file=.env.local --experimental-strip-types scripts/verify-tickets.ts` (passed concurrent ticket race against Neon)
- `node --env-file=.env.local --experimental-strip-types scripts/verify-storage.ts` (Neon passed; Upstash Redis REST & Blob require matching `.env.local` tokens)
