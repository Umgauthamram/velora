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
- **Current Focus**: Phase 14 complete (Live SSE progress stream, snapshot-replacing `GenerationProgressCard`, elapsed timer, and interactive question/approval flow)
- **Status**: Ready for Phase 15 (Reference attachment upload & validation to Upstash Blob)

## 3. Recent Progress (Rolling Snapshot - Max 5)
- Phase 11: Built Landing page (`app/page.tsx`) with product preview, `Create → Refine → Animate` steps, session-aware `Open studio` CTA, and `/privacy` (`01b0649`)
- Phase 12: Built `/studio` (`app/studio/page.tsx`, `components/studio/StudioWorkspace.tsx`) protected by `requireActiveSession()` (`5c99c0d`)
- Phase 13: Added `generations_one_active_per_user_uidx`, `lib/generations/tickets.ts`, and verified concurrent ticket race in Neon (`c8b3a03`)
- Phase 14: Added `lib/generations/runner.ts`, `POST /api/generations`, `GET /api/generations/[id]/stream` (SSE), `POST /api/generations/[id]/respond`, and `GenerationProgressCard.tsx`

## 4. Next Immediate Steps
- [ ] Phase 15: Reference attachment upload to Upstash Blob (`PUT` / `signedReadUrl`), MIME/magic-byte & 10 MB validation
- [ ] Phase 16: Load existing conversation threads, messages, and in-flight/completed jobs on page refresh
- [ ] Phase 17–21: Image edit & compare, private projects, settings/skills, and budget-gated video animation
