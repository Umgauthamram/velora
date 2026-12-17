# Current Project State

## 1. System Overview & Purpose
- **Project Name**: Velora
- **Active Branch**: `main`
- **Production Domain**: `https://veloradotai.vercel.app`
- **Target Deadline**: Dec 18, 2026 06:00 IST (GoStudio.ai internship assignment; submission to `careers@email.gostudio.ai`)
- **Primary Purpose**: Creative AI workspace to generate images and videos, refine and compare versions, and organize saved work in private projects.
- **Languages**: TypeScript (`strict: true`)
- **Frameworks / Libraries**: Next.js 16 (App Router), React 19, Tailwind CSS v4, pnpm, Veeshree, `@fal-ai/client`, Drizzle ORM (`@neondatabase/serverless`), Upstash Redis, Upstash Blob, Upstash Ratelimit, Auth.js (`next-auth@beta`), Nodemailer, Geist, Lucide, Sonner, next-themes

## 2. Active Feature / Milestone
- **Current Focus**: Phases 24–27 complete (Provider status card in `/admin`, `@upstash/ratelimit` with fail-closed generation guard, `not-found.tsx` and `error.tsx`)
- **Status**: Ready for Phases 28–30 (Vitest unit tests, final README, one-page write-up, and deployment verification)

## 3. Recent Progress (Rolling Snapshot - Max 5)
- Phase 19: Added `PATCH /api/settings`, `/settings` page (`SettingsView.tsx`), and Studio sidebar link (`0d044cd`)
- Phases 20–21: Added `lib/skills/presets.ts`, `/skills`, `?skill=` Studio prefill, and budget-gated `Animate` action (`f83c069`)
- Phases 22–23: Added `/admin` console, user management, and `credit_ledger` (`bfd09ba`)
- Phases 24–27: Installed `@upstash/ratelimit`, added `lib/ratelimit/limiter.ts`, provider status card in `/admin`, `app/not-found.tsx`, and `app/error.tsx`

## 4. Next Immediate Steps
- [ ] Phase 28: Install `vitest`, add unit tests for upload magic bytes, ticket/budget status, and identity normalization, and run `pnpm test`
- [ ] Phases 29–30: Update `README.md` with V1/V2 scope & setup, add `docs/one-page-writeup.md`, and run final verification
