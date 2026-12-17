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
- **Current Focus**: Phase 18 complete (Private projects `/projects`, `/api/projects` & `/api/projects/[id]`, `SaveToProjectModal` in Studio)
- **Status**: Ready for Phase 19–21 (Settings, Skills presets, and budget-gated Video Animation)

## 3. Recent Progress (Rolling Snapshot - Max 5)
- Phase 15: Added magic-byte upload validation, `POST /api/uploads`, and `GET /api/assets/[id]` (`a2330c6`)
- Phase 16: Added `lib/conversations/history.ts`, `GET /api/conversations/[id]`, `/studio?chat=<id>`, and SSE refresh recovery (`1cea941`)
- Phase 17: Added `sourceAssetId` edit lineage, `ImageCompareModal.tsx`, and `Edit`/`Compare` actions (`0e5ac42`)
- Phase 18: Added owner-scoped `/api/projects`, `/api/projects/[id]`, `/projects` gallery, and `SaveToProjectModal.tsx`

## 4. Next Immediate Steps
- [ ] Phase 19: User settings (`/settings`) with display name, theme preference, session info, and **Log out everywhere**
- [ ] Phase 20: Skills & Prompt Presets (`/skills` + custom preset insertion in Studio)
- [ ] Phase 21: Budget-gated Image-to-Video animation action
