# Project Tasks & Milestones

## Active Tasks
- [x] Phase 01: Define V1 release scope (Create → Refine/Compare → Save → Optional Animate) & deadline target (Dec 18, 2026 06:00 IST)
- [x] Phase 02: Checked fal.ai API key (`API` preset); confirmed free dashboard allowance does not cover API/SDK calls (`403 Exhausted balance`)
- [x] Phase 03: Bootstrap Next.js (strict TS), pnpm, Prettier, `.env.example`, README, and Veeshree memory
- [x] Phase 04: Built isolated `lib/fal/client.ts` + `scripts/prove-fal.ts`; live generation labeled **unverified** pending fal.ai credit top-up
- [x] Phase 05: Wired Neon (verified live), Upstash Redis (needs `https://` REST URL), and S3-compatible storage (alternative to R2 under review)
- [x] Phase 06: Defined ownership schema, pushed to Neon, and verified cross-user isolation (`scripts/verify-ownership.ts`)
- [x] Phase 07: Configured Auth.js v5 Google OAuth, `SUPER_ADMIN_EMAIL` bootstrap, non-merging identity resolution, `/login` & `/signup`
- [ ] Phase 08: Gmail OTP delivery (`nodemailer` + Upstash) and `/verify-email`
- [ ] Phase 09: Redis-backed session protection & revocation

## Backlog
- [ ] Phase 10–16: Visual design system, Landing/Auth UI, Studio workspace, ticket reservations, live progress, history/recovery
- [ ] Phase 17–21: Image edit & compare, private projects, settings/skills, and budget-gated video animation
- [ ] Phase 22–27: Admin panel, grant ledger, provider balance/switching, rate limiting, and error handling
- [ ] Phase 28–30: Vitest/Playwright/k6 checks, Vercel deployment, one-page write-up, and demo recording
