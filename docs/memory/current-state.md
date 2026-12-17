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
- **Current Focus**: Phase 19 complete (`/settings` + `PATCH /api/settings` for profile, theme, allowance view, and Log out everywhere)
- **Status**: Ready for Phase 20 (Skills presets)

## 3. Recent Progress (Rolling Snapshot - Max 5)
- Phase 16: Added `lib/conversations/history.ts`, `GET /api/conversations/[id]`, `/studio?chat=<id>`, and SSE refresh recovery (`1cea941`)
- Phase 17: Added `sourceAssetId` edit lineage, `ImageCompareModal.tsx`, and `Edit`/`Compare` actions (`0e5ac42`)
- Phase 18: Added owner-scoped `/api/projects`, `/api/projects/[id]`, `/projects` gallery, and `SaveToProjectModal.tsx` (`2cba3c0`)
- Phase 19: Added `PATCH /api/settings`, `/settings` page (`SettingsView.tsx`), and Studio sidebar link

## 4. Next Immediate Steps
- [ ] Phase 20: Skills presets (`/skills` + preset insertion in Studio)
- [ ] Phase 21: Budget-gated Image-to-Video animation action
- [ ] Phase 22–27: Admin panel, grant ledger, provider balance/switching, rate limiting, and error handling
