# Velora — Engineering Write-Up

**Target Submission:** `careers@email.gostudio.ai`  
**Live URL:** `https://veloradotai.vercel.app`

---

## 1. Version 1 — What Shipped & Verified

Velora V1 is an **image-only** creative workspace built on Next.js 16 (App Router, strict TypeScript), **Neon PostgreSQL (Drizzle ORM)**, **Upstash Redis + Ratelimit**, **Upstash Blob**, **Auth.js v5** (Google OAuth + Gmail OTP), and the official **fal Agent SDK (`@fal-ai/client@1.11.0-alpha.4`)**.

- **Verified Live Agent SDK Image Generation (Local Studio):** One real text-to-image run was verified in local Studio using `fal-ai/flux/schnell` via `agent.responses.create` with `reviewBeforeGenerating: true`. The Agent requested pre-generation approval (estimated at `$0.003`), the owner approved once, and a genuine `image/png` rendered in Studio. The image-ticket balance went from `1` to `0` once; the final provider charge remained `pending` (`$0.25` was only the local reservation cap, not a confirmed charge). Refreshing the completed chat, downloading, saving to a private project, and reopening the project all passed; live mid-run refresh was not tested (mid-run refresh without duplicate submission was verified in zero-budget Demo mode on Vercel). The saved project cover thumbnail was verified on Vercel after the `toBrowserAssetUrl` cover URL fix. Live image editing remains unverified, and video belongs in V2. The hosted deployment can show saved results or run a clearly labeled simulation when enabled.
- **Campaign Studio (`/campaign`, Zero-Budget Local Editor):** Built on Konva / React Konva with 6 art-directed editable templates, 5 exact-dimension format presets (`Square`, `Portrait`, `Story`, `Landscape`, `LinkedIn`), non-destructive photo grading (7 presets), rule-based category-aware copy suggestions, and browser-local **Depth Text** manual foreground masking via inverse text compositing (no external AI segmentation). Uses same-origin owner-checked `/api/campaign/assets/[id]` bytes to prevent canvas tainting, gates Export on image readiness, and prevents headline/supporting-copy collisions via `fitTextToBox`. Verified with 51 unit/regression tests across 7 files.

### Ordered V2 Backlog
1. **Video Generation:** Enable `Animate` with a verified video allowance, model bound, and real video artifact tests.
2. **Live Image Editing:** Verify live reference-based image editing end-to-end with funded Agent SDK credits.
3. **Browser E2E & Load Suite:** Add Playwright E2E coverage and `k6` concurrency benchmarks, plus `/admin` multi-account rotation.

---

## 2. User Problem & V1 Trade-Off

Creators want to generate and refine visual ideas without losing in-flight work on browser refresh, accidentally double-spending limited tickets on retries, or losing saved assets when temporary provider URLs expire.

**Key V1 Trade-Off (Image-Only + Explicit Demo Simulation):** Rather than blocking hosted reviewers or shipping unverified video spend, V1 restricts live generation to images, enforces transactional Neon ticket + global concurrency reservations (`pg_advisory_xact_lock`) alongside atomic Redis Lua spend settlement, and exposes a clearly labeled zero-budget **Demo mode** when `AI_DAILY_BUDGET_USD=0.00`.

---

## 3. Concrete Lesson — First-Turn Job Recovery

Recovering an interrupted first-turn Agent SDK job requires resolving and persisting the remote `conversation` ID **before** building the outgoing `AgentRequest`, saving that exact request with its server-scoped `idempotencyKey` (`velora:${gen.id}`) prior to calling `agent.responses.create()`, and reusing that exact request and key on replay. Saving the retry record before creating the remote conversation would replay a different body under the same idempotency key.
