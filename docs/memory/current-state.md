# Current Project State

## 1. System Overview & Purpose
- **Project Name**: Velora
- **Active Branch**: `main`
- **Target Deadline**: Dec 18, 2026 06:00 IST (GoStudio.ai internship assignment; submission to `careers@email.gostudio.ai`)
- **Primary Purpose**: Creative AI workspace to generate images and videos, refine and compare versions, and organize saved work in private projects.
- **Languages**: TypeScript (`strict: true`)
- **Frameworks / Libraries**: Next.js 16 (App Router), React 19, Tailwind CSS v4, pnpm, Veeshree, `@fal-ai/client`, Drizzle ORM (`@neondatabase/serverless`), Upstash Redis, Upstash Blob, Auth.js (`next-auth@beta`), Nodemailer

## 2. Active Feature / Milestone
- **Current Focus**: Phase 08 complete (Gmail OTP delivery + Upstash Blob storage + `/verify-email`)
- **Status**: Ready for Phase 09 (Redis-backed session protection & revocation)

## 3. Recent Progress (Rolling Snapshot - Max 5)
- Phase 06: Defined 10-table ownership schema, pushed to Neon, and verified cross-user isolation (`771129d`)
- Phase 07: Configured Auth.js v5 Google OAuth, non-merging identity rules, `/login` & `/signup` (`af07839`)
- Phase 08: Switched private storage to `@upstash/blob` (`lib/storage/blob.ts`, `.env.example`), added Gmail OTP (`lib/auth/otp.ts`, `/api/auth/otp/request`, `/verify-email`)

## 4. Next Immediate Steps
- [ ] Phase 09: Redis-backed session validation, revocation, global logout, and fail-safe outage handling
- [ ] Phase 10: Build shared visual language (Geist, Tiffany Blue / Ming / dark & light surfaces, Lucide icons, Sonner, next-themes)
- [ ] Add `UPSTASH_REDIS_REST_URL` (`https://...`) & `UPSTASH_BLOB_TOKEN` in `.env.local` and run `scripts/verify-storage.ts`
