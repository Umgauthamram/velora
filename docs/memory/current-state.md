# Current Project State

## 1. System Overview & Purpose
- **Project Name**: Velora
- **Active Branch**: `main`
- **Production Domain**: `https://veloradotai.vercel.app`
- **Target Deadline**: Dec 18, 2026 06:00 IST (GoStudio.ai internship assignment; submission to `careers@email.gostudio.ai`)
- **Primary Purpose**: Creative AI workspace to generate images and videos, refine and compare versions, and organize saved work in private projects.
- **Languages**: TypeScript (`strict: true`)
- **Frameworks / Libraries**: Next.js 16 (App Router), React 19, Tailwind CSS v4, pnpm, Veeshree, `@fal-ai/client`, Drizzle ORM (`@neondatabase/serverless`), Upstash Redis, Upstash Blob, Auth.js (`next-auth@beta`), Nodemailer, Geist, Lucide, Sonner, next-themes

## 2. Active Feature / Milestone
- **Current Focus**: Phases 22–23 complete (`/admin` console, sanitized overview/requests, user management, super-admin role protection, and `credit_ledger` grant/deduction audit log)
- **Status**: Ready for Phases 24–27 (Provider balance/switching, rate limiting, and error pages)

## 3. Recent Progress (Rolling Snapshot - Max 5)
- Phase 18: Added owner-scoped `/api/projects`, `/api/projects/[id]`, `/projects` gallery, and `SaveToProjectModal.tsx` (`2cba3c0`)
- Phase 19: Added `PATCH /api/settings`, `/settings` page (`SettingsView.tsx`), and Studio sidebar link (`0d044cd`)
- Phases 20–21: Added `lib/skills/presets.ts`, `/skills`, `?skill=` Studio prefill, and budget-gated `Animate` action (`f83c069`)
- Phases 22–23: Added `lib/admin/guards.ts`, `lib/admin/actions.ts`, `/api/admin/users`, `/api/admin/users/[id]`, and `/admin` (`AdminConsole.tsx`)

## 4. Next Immediate Steps
- [ ] Phases 24–27: Provider connection status/balance view, Upstash rate limiting (`@upstash/ratelimit`), and custom `not-found` / `error` pages
- [ ] Phase 28: Vitest unit tests (ticket race, ownership, OTP, upload validation) & verification
- [ ] Phases 29–30: Final README, one-page write-up, and Vercel deployment
