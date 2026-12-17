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
- **Current Focus**: Phase 16 complete (Persisted thread history loading, `/studio?chat=<id>` URL sync, and automatic SSE reconnection on refresh)
- **Status**: Ready for Phase 17 (Image editing & side-by-side comparison)

## 3. Recent Progress (Rolling Snapshot - Max 5)
- Phase 13: Added `generations_one_active_per_user_uidx` & `lib/generations/tickets.ts` (`c8b3a03`)
- Phase 14: Added `lib/generations/runner.ts`, `POST /api/generations`, SSE stream, `respond` route, and `GenerationProgressCard` (`583f5a4`)
- Phase 15: Added magic-byte upload validation, `POST /api/uploads`, and `GET /api/assets/[id]` (`a2330c6`)
- Phase 16: Added `lib/conversations/history.ts`, `GET /api/conversations/[id]`, `/studio?chat=<id>` loading, and automatic SSE recovery on page refresh

## 4. Next Immediate Steps
- [ ] Phase 17: Image editing (`sourceAssetId` lineage) & side-by-side / slider comparison
- [ ] Phase 18: Private projects (`/projects` & Save-to-Project modal)
- [ ] Phase 19–21: User settings, skills presets, and budget-gated video animation
