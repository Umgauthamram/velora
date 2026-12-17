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
- **Current Focus**: Phase 15 complete (Magic-byte + 10 MB upload validation, private Upstash Blob uploads, owner-checked signed asset URLs)
- **Status**: Ready for Phase 16 (Thread history loading & refresh recovery)

## 3. Recent Progress (Rolling Snapshot - Max 5)
- Phase 12: Built `/studio` (`app/studio/page.tsx`, `components/studio/StudioWorkspace.tsx`) (`5c99c0d`)
- Phase 13: Added `generations_one_active_per_user_uidx` & `lib/generations/tickets.ts` (`c8b3a03`)
- Phase 14: Added `lib/generations/runner.ts`, `POST /api/generations`, SSE stream, `respond` route, and `GenerationProgressCard` (`583f5a4`)
- Phase 15: Added `lib/storage/upload-validation.ts`, `POST /api/uploads`, `GET /api/assets/[id]`, and Studio upload integration

## 4. Next Immediate Steps
- [ ] Phase 16: Load existing conversation threads, messages, and in-flight/completed jobs on page refresh
- [ ] Phase 17: Image editing (`sourceAssetId` lineage) & side-by-side comparison
- [ ] Phase 18–21: Private projects, settings/skills, and budget-gated video animation
