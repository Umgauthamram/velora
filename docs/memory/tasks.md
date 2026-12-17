# Project Tasks & Milestones

## Active Tasks
- [x] Phases 01–43: Full-stack Velora build, official fal Agent SDK (`1.11.0-alpha.4`), editing/storage hardening, spend cap, video/skills, account deletion, docs
- [x] Fix 1: Single-Lua atomic spend settlement & pending reconciliation (`lib/generations/budget.ts`, `tests/budget.test.ts`)
- [x] Fix 2: Real spending-bound restriction & atomic approval claim (`lib/fal/provider.ts`, `lib/generations/runner.ts`)
- [x] Fix 3: Neon `Pool` transactional global concurrency & ticket/ledger safety (`lib/db/index.ts`, `lib/generations/tickets.ts`, `scripts/verify-tickets.ts`)
- [x] Fix 4: Uncertain provider acceptance & DB-write failure recovery (`lib/generations/runner.ts`, `tests/recovery.test.ts`)

## Release Handoff (Recording Gate)
- [ ] Update `FAL_KEY` (`AGENT` preset) & `AI_DAILY_BUDGET_USD > 0`, push `main` to Vercel, and run live Studio image + refresh + edit proof
- [ ] Complete Google OAuth + Gmail OTP browser smoke test on `https://veloradotai.vercel.app`
- [ ] Record walkthrough & send submission to `careers@email.gostudio.ai`
