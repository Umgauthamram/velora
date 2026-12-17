# Velora

**Imagine in motion.** Create images and videos, refine every detail, and keep your ideas together in one creative workspace.

## Prerequisites

- **Node.js** `22.20+` (22.22+ recommended for deployment)
- **pnpm** `10+`
- **Git**

## Local Setup

1. Install dependencies:
   ```bash
   pnpm install
   ```
2. Copy the environment template and fill in your private credentials in `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
   Never commit `.env.local` or any real secrets.
3. Run the development server:
   ```bash
   pnpm dev
   ```
4. Verify lint, type-check, and production build:
   ```bash
   pnpm lint
   pnpm typecheck
   pnpm build
   ```

## Project Memory

Architectural constraints, current state, decisions, and tasks are tracked in `docs/memory/` via Veeshree.
