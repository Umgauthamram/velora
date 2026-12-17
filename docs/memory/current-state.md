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
- **Current Focus**: Phase 12 complete (Studio workspace `/studio` with collapsible sidebar, top bar, 840 px thread, 800 px composer, 4 starters, and mobile drawer)
- **Status**: Ready for Phase 13 (Reviewer allowance reservation & concurrency lock)

## 3. Recent Progress (Rolling Snapshot - Max 5)
- Phase 09: Added Redis-backed session protection, global logout, and origin checks (`2af20c3`, build fix `6aa3c8e`)
- Phase 10: Configured Geist, Lucide, Sonner, next-themes, dark/light tokens, geometric V favicon (`691825e`)
- Phase 11: Built Landing page (`app/page.tsx`) with product preview, `Create → Refine → Animate` steps, session-aware `Open studio` CTA, and `/privacy` (`01b0649`)
- Phase 12: Built `/studio` (`app/studio/page.tsx`, `components/studio/StudioWorkspace.tsx`) protected by `requireActiveSession()`

## 4. Next Immediate Steps
- [ ] Phase 13: Reviewer allowance reservation (`2` image tickets, `1` video ticket) in a single atomic Neon transaction + single-active-job lock
- [ ] Phase 14: Live progress streaming card (`Preparing` → `Queued` → `Generating` → `Completed`) + interactive questions
- [ ] Phase 15–16: Reference attachment upload to Upstash Blob, thread history persistence, and refresh recovery
