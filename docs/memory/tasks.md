# Project Tasks & Milestones

## Active Tasks
- [x] Phase 01–30: Initial full-stack build, auth, Redis sessions, Studio, tickets, SSE, uploads, projects, settings, skills, admin, rate limiting, initial tests & docs
- [x] Phase 31: Official fal Agent SDK integration (`@fal-ai/client@1.11.0-alpha.4`, `lib/fal/agent.ts`, runner, stream, respond, `tests/agent-sdk.test.ts`)
- [x] Phase 32: Live generation, provider access & cost verification (`lib/fal/provider.ts`, `scripts/verify-phase32.ts`, documented `AGENT` preset & `$0` budget blockers)
- [x] Phase 33: Real image editing, artifact reuse, & durable Upstash Blob storage (`lib/storage/durable.ts`, `/api/assets/[id]` media URL separation, 4 MB upload limit + dimension check, `ImageCompareModal` hardening)
- [x] Phase 34: Credit accounting, daily spending enforcement, rate limiting, & admin/provider controls (`lib/generations/budget.ts`, `lib/ratelimit/limiter.ts`, `/api/admin/provider`, `tests/budget.test.ts`)
- [x] Phase 35: Complete video generation & 6 creative skills wiring (`StudioWorkspace.tsx` Animate fix, `lib/skills/presets.ts`, `applySkillGuidance` in `runner.ts`)
- [x] Phase 36: Full testing, account deletion, security check, & build verification (`DELETE /api/settings`, `tests/admin.test.ts`, expanded Vitest suite, `pnpm lint/typecheck/test/build`)
- [x] Phase 37: Final documentation, write-up, `.env.example`, & handoff (`README.md`, `docs/one-page-writeup.md`)

## Release Handoff
- [ ] Push to GitHub / Vercel and verify live OAuth + email login on `https://veloradotai.vercel.app`
- [ ] Record walkthrough & send submission to `careers@email.gostudio.ai`
