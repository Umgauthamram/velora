# Velora — Engineering Write-Up

**Target Submission:** `careers@email.gostudio.ai`  
**Live URL:** `https://veloradotai.vercel.app`

---

## 1. What Shipped in V1

Velora is a Next.js 16 (App Router, strict TypeScript) creative workspace backed by **Neon PostgreSQL (Drizzle ORM)**, **Upstash Redis + Ratelimit**, **Upstash Blob**, **Auth.js v5** (Google OAuth + Gmail OTP), and **`@fal-ai/client`**.

- **Auth & Session Security:** Passwordless Google OAuth and 6-digit Gmail OTP (`nodemailer`) with keyed HMAC-SHA256 digests, 5-minute TTL, 5 max attempts, 60-second resend cooldown, and atomic Lua single-use consumption. Sessions store a random `sessionId` in Upstash Redis and validate against `users.sessionVersion` in Neon for instant single-browser and global logout.
- **Studio & Ticket Safety:** `/studio` supports prompt composition, starter drafts, magic-byte validated image uploads (`JPEG`/`PNG`/`WebP` <= 10 MB), live SSE progress updates, refresh recovery (`/studio?chat=<id>`), `sourceAssetId` image edit lineage, side-by-side / split-slider comparison, and private projects (`/projects`).
- **Admin & Cost Controls:** Role-gated `/admin` console with sanitized request metadata, user suspension/revocation, `credit_ledger` ticket grants, last-super-admin protection, and budget-gated video animation.

### Ordered V2 Backlog
1. Funded live fal.ai image/video runs (`AI_DAILY_BUDGET_USD > 0`) and `FAL_BILLING_KEY` balance sync.
2. Full Playwright mobile/desktop E2E suite and `k6` load benchmarks against production.
3. Encrypted multi-account provider key rotation (`PROVIDER_ENCRYPTION_KEY`) in `/admin`.

---

## 2. One User Problem

Creators lose in-flight generation progress when refreshing a browser tab or switching devices, and repeated clicks can accidentally double-charge limited generation credits. Velora persists every thread, message, and job in Neon, syncs `/studio?chat=<id>`, and automatically reconnects the SSE stream on reload while enforcing a database-level single-active-job lock.

## 3. One Key Trade-Off

**Simulated Demo Fallback vs. Blocking All Studio Flows:** During Phase 04, live `fal-ai/flux/dev` testing returned `403 Exhausted balance` on the $0.00 API account. Rather than hard-blocking the entire Studio UX or faking a live provider call, Velora gates live fal calls behind `AI_DAILY_BUDGET_USD > 0` and labels unfunded runs clearly as **Demo mode**, while still exercising the exact same Neon ticket reservation, SSE streaming, edit lineage, and project-saving pipeline.

## 4. One Failure Test

We tested two concurrent tabs competing for a user's **last 1 image ticket** using `Promise.all` against Neon (`scripts/verify-tickets.ts`). Protected by an atomic conditional `UPDATE` and a PostgreSQL partial unique index (`generations_one_active_per_user_uidx`), **exactly 1 request succeeded** and **1 was blocked** (`ACTIVE_JOB_EXISTS`). Unit tests (`pnpm test`) also verified magic-byte rejection of disguised SVG uploads, video budget gating, and cross-origin blocking.

## 5. One Lesson

Next.js 16 with `cacheComponents: true` enforces strict `<Suspense>` boundaries around runtime `searchParams` and session reads, and circular imports between `auth.ts` and session helpers surface only during `next build` page-data collection. Isolating `session-store.ts` from `auth.ts` and running `pnpm typecheck && pnpm build` at every phase kept deployments clean.
