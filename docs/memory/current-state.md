# Current Project State

## 1. System Overview & Purpose
- **Project Name**: Velora
- **Active Branch**: `main`
- **Production Domain**: `https://veloradotai.vercel.app`
- **Target Schedule**: Dev target Dec 18, 2026; video recording Dec 19, 2026; assignment deadline Dec 20, 2026 22:20 IST (GoStudio.ai internship assignment; submission to `careers@email.gostudio.ai`)
- **Primary Purpose**: Creative AI workspace to generate images and videos, refine and compare versions, and organize saved work in private projects.
- **Languages**: TypeScript (`strict: true`)
- **Frameworks / Libraries**: Next.js 16 (App Router), React 19, Tailwind CSS v4, pnpm, Veeshree, `@fal-ai/client@1.11.0-alpha.4` (official fal Agent SDK), Drizzle ORM (`@neondatabase/serverless`), Upstash Redis, Upstash Blob, Upstash Ratelimit, Auth.js (`next-auth@beta`), Nodemailer, Geist, Lucide, Sonner, next-themes, Vitest

## 2. Active Feature / Milestone
- **Current Focus**: Phase 31 Complete — Core fal Agent SDK Integration (`lib/fal/agent.ts`, `lib/generations/runner.ts`, SSE streaming, clarification/approval responses)
- **Status**: Phase 31 complete; awaiting user approval to start Phase 32 (Live Generation & Cost Verification)

## 3. Recent Progress (Rolling Snapshot - Max 5)
- Phases 20–27: Skills presets, video budget gate, `/admin` console, `credit_ledger`, `@upstash/ratelimit`, provider status card, `app/not-found.tsx`, `app/error.tsx`
- Phases 28–30: Vitest (`tests/core.test.ts`), `README.md`, `docs/one-page-writeup.md` (`9e9c931`)
- Landing & Studio UI Refinement: Auros-inspired landing page with Three.js GLSL sphere, floating/curvy sidebar, theme transitions, per-asset downloads, and auto-naming
- Phase 31: Pinned `@fal-ai/client@1.11.0-alpha.4`, created `lib/fal/agent.ts`, wired `agent.conversations.create` and `agent.responses.{create,retrieve,stream,answer,cancel}` into `lib/generations/runner.ts` and `/api/generations/[id]/stream`, added `tests/agent-sdk.test.ts`

## 4. Next Immediate Steps
- [ ] Phase 32: Live Generation & Cost Verification (after user approval)
- [ ] Phases 33–37: Real image editing & durable Upstash Blob storage, credit/budget/rate-limit enforcement, video & skills wiring, E2E test & deploy, documentation & handoff
