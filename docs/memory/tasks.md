# Project Tasks & Milestones

## Active Tasks
- [x] Phase 01–37: Full-stack Velora build, official fal Agent SDK (`1.11.0-alpha.4`), editing/storage hardening, spend cap, video/skills, account deletion, docs
- [x] Phase 38: Read-only Agent SDK access probe separated (`scripts/verify-phase32.ts`); live media run Blocked on `AGENT` preset + `$0.00` budget
- [x] Phase 39: Atomic Redis Lua spend reservation & settlement, UTC midnight windowing, pending unknown-cost tracking, global `MAX_CONCURRENT_GENERATIONS`, text-only/mismatch/demo ticket rules
- [x] Phase 40: Server-scoped `velora:${gen.id}` idempotency, strict reference resolution before paid call, monotonic status sync, assistant message deduplication, bounded SSE reconnect (`StudioWorkspace.tsx`)
- [x] Phase 41: Verified 6 creative skills + disabled video gate when unfunded
- [x] Phase 42: `pnpm lint`, `pnpm typecheck`, `pnpm test` (31/31), `pnpm build`, live Neon `verify-tickets.ts` & `verify-ownership.ts`
- [x] Phase 43: Veeshree handoff & evidence packet ready

## Release Handoff
- [ ] Update `FAL_KEY` (`AGENT` preset) & `AI_DAILY_BUDGET_USD > 0`, push `main` to Vercel, and run live Studio image + edit proof
- [ ] Complete Google OAuth + Gmail OTP browser smoke test on `https://veloradotai.vercel.app`
- [ ] Record walkthrough & send submission to `careers@email.gostudio.ai`
