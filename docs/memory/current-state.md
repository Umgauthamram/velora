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
- **Current Focus**: Phases 20–21 complete (Skills presets `/skills` + `?skill=` Studio prefill, and budget-gated Image-to-Video `Animate` action)
- **Status**: Ready for Phases 22–23 (Admin overview, user management, and credit grant ledger)

## 3. Recent Progress (Rolling Snapshot - Max 5)
- Phase 17: Added `sourceAssetId` edit lineage, `ImageCompareModal.tsx`, and `Edit`/`Compare` actions (`0e5ac42`)
- Phase 18: Added owner-scoped `/api/projects`, `/api/projects/[id]`, `/projects` gallery, and `SaveToProjectModal.tsx` (`2cba3c0`)
- Phase 19: Added `PATCH /api/settings`, `/settings` page (`SettingsView.tsx`), and Studio sidebar link (`0d044cd`)
- Phases 20–21: Added `lib/skills/presets.ts`, `/skills`, `?skill=` Studio prefill, and budget-gated `Animate` action on completed images

## 4. Next Immediate Steps
- [ ] Phases 22–23: Admin console (`/admin`, `/admin/users`, `/admin/requests`, `/admin/usage`) + manual ticket grant ledger
- [ ] Phases 24–25: Provider balance/connection status view
- [ ] Phases 26–27: Upstash rate limiting and standardized error pages/codes
