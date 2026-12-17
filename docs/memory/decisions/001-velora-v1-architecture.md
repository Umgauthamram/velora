# ADR 001: Velora V1 Architecture & Package Management

- **Date**: 2026-12-17
- **Status**: Accepted

## Context
Velora is a Next.js App Router application built under a tight deadline (Dec 18, 2026 06:00 IST) following the 30-phase GoStudio.ai assignment plan.

## Decisions
1. **Package Manager**: Use `pnpm` (`pnpm-lock.yaml`) for deterministic, fast installs, importing the initial `npm` lockfile where `veeshree` is resolved from the npm registry.
2. **Strict TypeScript & Formatting**: Keep `"strict": true` in `tsconfig.json` and enforce formatting with `prettier`.
3. **V1 Scope Protection**: Prioritize the core reviewer flow (Landing/Auth -> Studio -> Create 1 image -> Refine/Compare -> Save to private project -> Optional Animate if funded) and defer incomplete extras to V2.
4. **Isolated AI & Storage Boundaries**: Keep all fal.ai SDK calls, auth/session checks, database queries, Redis state, and R2 signed URLs strictly on the server.
