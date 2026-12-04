# Peak Signal Agent Roster
*Living list of agents on the team. Update as the roster grows.*

## Master Team (your account)
- **Chief of Staff** — orchestrates, reviews handoffs, owns the client relationship. Status: built.
- **Peak inbound voice agent** — answers the Peak Signal number, collects name, business, what they need, and a best number or email, then says the team will get back shortly. If the caller asks to book, it confirms an email and says the team will email a link; it never books on the call and never emails the caller a copy. Live prompts: `voice/ara-prompt.md` (legacy, the default) and `voice/peak/peak-prompt.ts` (agent and forward_then_agent). The greeting is spoken by the server and must stay byte-identical in every mode. Status: built (updated 2026-12-03).
- *(Planned specialists: Data Puller, Assessment/Scorecard refinement, Workflow Drafter, Training Doc Writer, Pilot Builder, Flock Manager, Baseline/Instrumentation Agent.)*

## Shared Copies (client-facing)
Each client gets a share-link copy of the relevant profile/skills/routines. They never get the master, cloud computer, logins, or memory.

## Rules
- Strip all API keys, internal URLs, and secrets before any share link.
- Master stays here; copies live with the client.
- You manage the flock: update routines, add tools, fix drift.
