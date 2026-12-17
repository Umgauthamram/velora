<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- veeshree:start -->
## Veeshree Model-Independent Memory Guidelines
This repository utilizes **Veeshree** for persistent context across developer sessions and AI agents.

### When MCP Tools are Available:
1. Always call `get_context()` before proposing changes to inspect active goals and constraints.
2. Check `check_drift()` to verify if any linked code files have drifted from recorded ADRs.
3. Propose new architectural decisions using `propose_decision(...)`.
4. Add or check off tasks using `update_task(name, action)`.

### When Operating Offline or via File Access:
1. **Architectural Constraints**: Strictly follow all rules in `docs/memory/constraints.md`.
2. **Current Milestones**: Read `docs/memory/current-state.md` and `docs/memory/tasks.md` for active tasks and focus.
3. **Decision Records**: Check `docs/memory/decisions/` before making significant structural modifications.
4. **Negative Knowledge**: Never implement or recommend approaches documented in `docs/memory/rejected.md`.
5. **Session Progress**: After finishing tasks, update `docs/memory/current-state.md` and check off items in `docs/memory/tasks.md`.
<!-- veeshree:end -->
