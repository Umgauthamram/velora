# Project Tasks & Milestones

## Active Tasks
- [x] Phase 01: Define V1 release scope (Create → Refine/Compare → Save → Optional Animate) & deadline target (Dec 18, 2026 06:00 IST)
- [x] Phase 02: Checked fal.ai API key (`API` preset); confirmed free dashboard allowance does not cover API/SDK calls (`403 Exhausted balance`)
- [x] Phase 03: Bootstrap Next.js (strict TS), pnpm, Prettier, `.env.example`, README, and Veeshree memory
- [x] Phase 04: Built isolated `lib/fal/client.ts` + `scripts/prove-fal.ts`; live generation labeled **unverified** pending fal.ai credit top-up
- [x] Phase 05: Wired Neon (verified live), Upstash Redis, and Upstash Blob (`@upstash/blob`)
- [x] Phase 06: Defined ownership schema, pushed to Neon, and verified cross-user isolation (`scripts/verify-ownership.ts`)
- [x] Phase 07: Configured Auth.js v5 Google OAuth, `SUPER_ADMIN_EMAIL` bootstrap, non-merging identity resolution, `/login` & `/signup`
- [x] Phase 08: Added Gmail OTP (`nodemailer` + Upstash HMAC digest, 5-min expiry, 5 attempts, 60s resend cooldown, atomic Lua single-use) & `/verify-email`
- [x] Phase 09: Added Redis-backed session validation, `sessionVersion` global logout, origin guard, and fail-safe outage handling
- [ ] Phase 10: Build shared visual language (Geist, Lucide, Sonner, next-themes, dark/light tokens)

## Backlog
- [ ] Phase 11–16: Landing/Auth UI, Studio workspace, ticket reservations, live progress, history/recovery
- [ ] Phase 17–21: Image edit & compare, private projects, settings/skills, and budget-gated video animation
- [ ] Phase 22–27: Admin panel, grant ledger, provider balance/switching, rate limiting, and error handling
- [ ] Phase 28–30: Vitest/Playwright/k6 checks, Vercel deployment, one-page write-up, and demo recording
