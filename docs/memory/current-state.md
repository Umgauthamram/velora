# Current Project State

## 1. System Overview & Purpose
- **Project Name**: Velora
- **Active Branch**: `main`
- **Target Deadline**: Dec 18, 2026 06:00 IST (GoStudio.ai internship assignment; submission to `careers@email.gostudio.ai`)
- **Primary Purpose**: Creative AI workspace to generate images and videos, refine and compare versions, and organize saved work in private projects.
- **Languages**: TypeScript (`strict: true`)
- **Frameworks / Libraries**: Next.js 16 (App Router), React 19, Tailwind CSS v4, pnpm, Veeshree, `@fal-ai/client`, Drizzle ORM (`@neondatabase/serverless`), Upstash Redis, AWS S3 SDK (Cloudflare R2)

## 2. Active Feature / Milestone
- **Current Focus**: Phase 06 complete (Neon schema pushed & ownership isolation verified)
- **Status**: Ready for Phase 07 (Google OAuth login)

## 3. Recent Progress (Rolling Snapshot - Max 5)
- Phase 04: Added isolated `lib/fal/client.ts` + `scripts/prove-fal.ts`; live fal generation blocked by `403 Exhausted balance` (`ef01ccf`)
- Phase 05: Added Neon Drizzle, Upstash Redis, and Cloudflare R2 modules (`dab75d3`); Neon live connection verified (`pooledRows: 1, directRows: 1`)
- Phase 06: Defined 10-table ownership schema in `lib/db/schema.ts` + owner-scoped helpers in `lib/db/ownership.ts`, pushed to Neon, and verified cross-user isolation

## 4. Next Immediate Steps
- [ ] Fix `UPSTASH_REDIS_REST_URL` in `.env.local` (use `https://...` REST URL) & add Cloudflare R2 keys when ready
- [ ] Phase 07: Google OAuth sign-in with Auth.js
- [ ] Phase 08–09: Gmail OTP delivery and Redis-backed session revocation
