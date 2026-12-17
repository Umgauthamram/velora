# Project Discoveries

## Phase 02 / Phase 04 — fal.ai API Key & Free Allowance Check (2026-12-17)
- **Observed**: `@fal-ai/client` (`1.11.0`) successfully authenticates with `FAL_KEY` from `.env.local` against `fal-ai/flux/dev`.
- **Result**: Returned HTTP `403 Forbidden` with `detail: "User is locked. Reason: Exhausted balance. Top up your balance at fal.ai/dashboard/billing."`
- **Conclusion**: The fal.ai web dashboard's free allowance does not cover API/SDK requests on this account. Live fal generation remains **unverified** until billing credits are added (or a simulated/mock provider is used for isolated UI & integration testing).
