# Project Tasks & Milestones

## Active Tasks
- [x] Phase 01–30: Initial full-stack build, auth, Redis sessions, Studio, tickets, SSE, uploads, projects, settings, skills, admin, rate limiting, initial tests & docs
- [x] Phase 31: Official fal Agent SDK integration (`@fal-ai/client@1.11.0-alpha.4`, `lib/fal/agent.ts`, runner, stream, respond, `tests/agent-sdk.test.ts`)
- [x] Phase 32: Live generation, provider access & cost verification (`lib/fal/provider.ts`, `scripts/verify-phase32.ts`, documented `AGENT` preset & `$0` budget blockers)
- [x] Phase 33: Real image editing, artifact reuse, & durable Upstash Blob storage (`lib/storage/durable.ts`, `/api/assets/[id]` media URL separation, 4 MB upload limit + dimension check, `ImageCompareModal` hardening)
- [x] Phase 34: Credit accounting, daily spending enforcement, rate limiting, & admin/provider controls (`lib/generations/budget.ts`, `lib/ratelimit/limiter.ts`, `/api/admin/provider`, `tests/budget.test.ts`)
- [ ] Phase 35: Video generation & creative skills wiring
- [ ] Phase 36: Full testing, security check, & Vercel deployment
- [ ] Phase 37: Final documentation, write-up, landing-page accuracy, & handoff

## Release Handoff
- [ ] Push to GitHub / Vercel and verify live OAuth + email login on `https://veloradotai.vercel.app`
- [ ] Record walkthrough & send submission to `careers@email.gostudio.ai`
