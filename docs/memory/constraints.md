# Architectural & Security Constraints

## Hard Constraints (Never Violate)
- **Zero Opaque Lock-in**: Project memory must reside in human-readable Markdown inside `docs/memory/`.
- **Token Budget Discipline**: Injected context payloads must strictly adhere to token allocations.
- **Pure JavaScript / Zero Native C++**: CLI dependencies must run across Node.js without native build toolchains.
- **Server-Only Secrets & AI Calls**: Never expose `FAL_KEY`, `FAL_BILLING_KEY`, database URLs, Redis tokens, R2 keys, or `SMTP_APP_PASSWORD` to the browser or `NEXT_PUBLIC_*` variables. All fal.ai SDK calls and media access checks run on the server.
- **No Unverified Spend**: Never trigger paid fal.ai generations without an explicit approved budget (`AI_DAILY_BUDGET_USD`) and a valid database reservation transaction.
- **Ownership & Session Enforcement**: Every chat, message, job, asset, and project is owned by a verified user. Never return another user's private records or files; verify session validity against Redis on protected actions.
- **No Secrets in Memory or Repo**: `docs/memory/` and `.env.example` must never contain credentials, user emails, private prompts, screenshots, or session data.

## Soft Guidelines (Best Practices)
- Prefer explicit architectural decision records (ADRs) in `docs/memory/decisions/` before implementing major changes.
- Keep all fal.ai SDK interactions isolated in a single server module so version changes are contained.
- Keep V1 focused on the core reviewer journey (Create → Refine/Compare → Save → Optional Animate) and move incomplete extras to V2.
