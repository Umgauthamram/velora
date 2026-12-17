# Current Project State

## 1. System Overview & Purpose
- **Project Name**: Velora
- **Active Branch**: `main`
- **Target Deadline**: Dec 18, 2026 06:00 IST (GoStudio.ai internship assignment; submission to `careers@email.gostudio.ai`)
- **Primary Purpose**: Creative AI workspace to generate images and videos, refine and compare versions, and organize saved work in private projects.
- **Languages**: TypeScript (`strict: true`)
- **Frameworks / Libraries**: Next.js 16 (App Router), React 19, Tailwind CSS v4, pnpm, Veeshree, `@fal-ai/client`, Drizzle ORM (`@neondatabase/serverless`), Upstash Redis, AWS S3 SDK, Auth.js (`next-auth@beta`)

## 2. Active Feature / Milestone
- **Current Focus**: Phase 07 complete (Auth.js v5 Google OAuth + `/login` & `/signup` + non-merging identity rules)
- **Status**: Ready for Phase 08 (Gmail OTP delivery & `/verify-email`)

## 3. Recent Progress (Rolling Snapshot - Max 5)
- Phase 05: Added Neon Drizzle, Upstash Redis, and Cloudflare R2 modules (`dab75d3`)
- Phase 06: Defined 10-table ownership schema, pushed to Neon, and verified cross-user isolation (`771129d`)
- Phase 07: Installed `next-auth@beta`, built `lib/auth/identity.ts`, `auth.ts`, `/api/auth/[...nextauth]`, `/login`, and `/signup`

## 4. Next Immediate Steps
- [ ] Phase 08: Gmail OTP delivery (`nodemailer`, Upstash keyed digest, 5-min expiry, 5 attempts, 60s resend cooldown, `/verify-email`)
- [ ] Phase 09: Redis-backed session validation, revocation, and global logout
- [ ] Update Upstash REST URL (`[HTTPS]` button in Upstash console) and choose private object storage provider (e.g. Upstash Blob / Cloudinary / Supabase)
