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
- **Current Focus**: Phase 13 complete (Atomic ticket reservation, single-active-job partial unique index, budget gate for video, and `scripts/verify-tickets.ts` passed)
- **Status**: Ready for Phase 14 (Live progress streaming card & interactive agent questions)

## 3. Recent Progress (Rolling Snapshot - Max 5)
- Phase 10: Configured Geist, Lucide, Sonner, next-themes, dark/light tokens, geometric V favicon (`691825e`)
- Phase 11: Built Landing page (`app/page.tsx`) with product preview, `Create → Refine → Animate` steps, session-aware `Open studio` CTA, and `/privacy` (`01b0649`)
- Phase 12: Built `/studio` (`app/studio/page.tsx`, `components/studio/StudioWorkspace.tsx`) protected by `requireActiveSession()` (`5c99c0d`)
- Phase 13: Added `generations_one_active_per_user_uidx`, `lib/generations/tickets.ts`, and verified concurrent ticket race in Neon (`scripts/verify-tickets.ts`)

## 4. Next Immediate Steps
- [ ] Phase 14: Live progress streaming card (`Preparing` → `Queued` → `Generating` → `Completed`), SSE stream, and interactive questions
- [ ] Phase 15: Reference attachment upload to Upstash Blob with MIME/size validation
- [ ] Phase 16: Persist conversations/messages in Neon and recover active/completed jobs on page refresh
