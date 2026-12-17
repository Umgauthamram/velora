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
- **Current Focus**: Phase 17 complete (Image editing with `sourceAssetId` lineage + side-by-side & split-slider comparison modal)
- **Status**: Ready for Phase 18 (Private projects & Save-to-Project)

## 3. Recent Progress (Rolling Snapshot - Max 5)
- Phase 14: Added `lib/generations/runner.ts`, `POST /api/generations`, SSE stream, `respond` route, and `GenerationProgressCard` (`583f5a4`)
- Phase 15: Added magic-byte upload validation, `POST /api/uploads`, and `GET /api/assets/[id]` (`a2330c6`)
- Phase 16: Added `lib/conversations/history.ts`, `GET /api/conversations/[id]`, `/studio?chat=<id>`, and SSE refresh recovery (`1cea941`)
- Phase 17: Added `sourceAssetId` edit lineage in runner/history, `ImageCompareModal.tsx` (side-by-side + split slider), and `Edit` / `Compare` actions in Studio

## 4. Next Immediate Steps
- [ ] Phase 18: Private projects (`/projects`, `POST/GET /api/projects`, Save-to-Project modal from Studio, and remove/delete controls)
- [ ] Phase 19–21: User settings, skills presets, and budget-gated video animation
- [ ] Phase 22–27: Admin panel, grant ledger, provider balance/switching, rate limiting, and error handling
