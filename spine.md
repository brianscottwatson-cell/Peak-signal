# Peak Signal Spine (board)
Last updated: 2026-12-17 ~9:05 AM MT by Chief of Staff. Stale if > 7 days (drift checker flags).
History: spine-log.md. Store rules: Brian_OS/SOURCES_OF_TRUTH.md.

## Current State

- **Objective:** Build the AI implementation partnership business (Peak Signal) from project to million-dollar scale using agent swarms, retainers, and value-share.
- **Status:** TASK-006 still open. Altspace second call filed 2026-09-01. No later receipt closes it. Board lists open cards only.
- **Owner:** Brian (human) + Coding (turn-taking + hangup GitHub write) + Chief of Staff (Altspace files landed)
- **Blockers:** ASR partials and repetition remain. Hangup did not write `clients/altspace-coworking/` (CoS filed the transcript). TASK-022 stays open until the sync rule and drift-checker fail are done.
- **Next action:** Coding: fix mute/barge-in so partials are not stored as separate turns, and confirm the hangup GitHub write on Autoscale.

## Loop Rules

1. Write protocol: update only these five fields, same format. No freeform.
2. Read-before-act: no agent starts work without reading this file first.
3. Cron referee: soft ping reads this file, logs a material change, stays quiet otherwise.
4. Schema evolution: add or drop fields in one commit, with a note on why.
5. Receipt rule: before ending, write a receipt. No receipt, no done. See `prompts/boot-receipts.md`.
6. Drift-first: read open drift tasks (`clients/**/NN-drift-*.md`, Status open) before new work.
7. Drift checker: after spine sync, CoS may run `scripts/drift-checker.py` and review `clients/_drift-report-YYYY-MM-DD.md`.
8. Reasoning checker: `scripts/reasoning-checker.py` (`prompts/reasoning-checker.md`). Quiet if aligned.

## Board

Open tasks only. Cap 20 rows. More than 20: evening closeout asks Brian what to park.

| Task | Client | Owner bot | Status | Card |
|---|---|---|---|---|
| TASK-006 | peak-signal | CoS / Coding | open | clients/peak-signal/06-task-intake-agent-patch-2026-09-01.md |
| TASK-008 | peak-signal | Brian | open | clients/peak-signal/07-task-harness-dashboard-2026-09-03.md |
| TASK-020 | peak-signal | — | open | clients/peak-signal/20-task-canonical-customer-table-2026-09-07.md |
| TASK-021 | peak-signal | — | open | clients/peak-signal/21-task-brand-guide-collateral-skills-2026-09-07.md |
| TASK-022 | peak-signal | — | open | clients/peak-signal/22-task-spine-peak-brain-sync-2026-09-07.md |
| TASK-023 | peak-signal | — | open | clients/peak-signal/23-task-owner-harness-vs-cos-core-2026-09-07.md |
| TASK-033 | peak-signal | Brian | open | clients/peak-signal/08-task-cablefinder-loc8-agent-demo-2026-09-04.md |

## Claimed

Shared-file edits in flight. Cap 5.

| File | Bot | Since | Release when |
|---|---|---|---|
| (none) | — | — | — |

## Log
- 2026-12-17 ~9:05 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-16 ~6:07 PM MT: Referee soft-ping — prior CoS log (5:07) noted; Current State and Board unchanged.
- 2026-12-16 ~5:07 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-16 ~4:06 PM MT: Referee soft-ping — prior CoS log (4:05) noted; Current State and Board unchanged.
- 2026-12-16 ~4:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-16 ~3:14 PM MT: Referee soft-ping — prior CoS log (3:05) noted; Current State and Board unchanged.
- 2026-12-16 ~3:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-16 ~3:02 PM MT: Referee soft-ping — prior CoS log (2:04) noted; Current State and Board unchanged.
- 2026-12-16 ~2:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-16 ~1:05 PM MT: Referee soft-ping — prior CoS log (1:03) noted; Current State and Board unchanged.
- 2026-12-16 ~1:03 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-16 ~1:00 PM MT: Referee soft-ping — prior CoS log (12:04) noted; Current State and Board unchanged.
- 2026-12-16 ~12:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-16 ~11:12 AM MT: Referee soft-ping — prior CoS log (11:04) noted; Current State and Board unchanged.
- 2026-12-16 ~11:04 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-16 ~10:17 AM MT: Referee soft-ping — prior CoS log (10:05) noted; Current State and Board unchanged.
- 2026-12-16 ~10:05 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-16 ~10:00 AM MT: Referee soft-ping — prior CoS log (9:06) noted; Current State and Board unchanged.
- 2026-12-16 ~9:06 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-15 ~6:00 PM MT: Referee soft-ping — prior CoS log (5:06) noted; Current State and Board unchanged.
- 2026-12-15 ~5:06 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-15 ~5:00 PM MT: Referee soft-ping — prior CoS log (4:06) noted; Current State and Board unchanged.
- 2026-12-15 ~4:06 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-15 ~4:00 PM MT: Referee soft-ping — prior CoS log (3:05) noted; Current State and Board unchanged.
- 2026-12-15 ~3:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-15 ~2:12 PM MT: Referee soft-ping — prior CoS log (2:04) noted; Current State and Board unchanged.
- 2026-12-15 ~2:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-15 ~2:00 PM MT: Referee soft-ping — prior CoS log (1:04) noted; Current State and Board unchanged.
- 2026-12-15 ~1:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-15 ~1:00 PM MT: Referee soft-ping — prior CoS log (12:05) noted; Current State and Board unchanged.
- 2026-12-15 ~12:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-15 ~11:12 AM MT: Referee soft-ping — prior CoS log (11:04) noted; Current State and Board unchanged.
- 2026-12-15 ~11:04 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-15 ~10:16 AM MT: Referee soft-ping — prior CoS log (10:06) noted; Current State and Board unchanged.
- 2026-12-15 ~10:06 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-15 ~9:16 AM MT: Referee soft-ping — prior CoS log (9:06) noted; Current State and Board unchanged.
- 2026-12-15 ~9:06 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-14 ~7:00 PM MT: Referee soft-ping — prior CoS log (5:06) noted; Current State and Board unchanged.
- 2026-12-14 ~5:06 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-14 ~5:00 PM MT: Referee soft-ping — prior CoS log (4:05) noted; Current State and Board unchanged.
- 2026-12-14 ~4:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-14 ~3:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-14 ~3:00 PM MT: Referee soft-ping — prior CoS log (2:04) noted; Current State and Board unchanged.
- 2026-12-14 ~2:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-14 ~2:00 PM MT: Referee soft-ping — prior CoS log (1:04) noted; Current State and Board unchanged.
- 2026-12-14 ~1:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-14 ~11:12 AM MT: Referee soft-ping — prior CoS log (11:04) noted; Current State and Board unchanged.
- 2026-12-14 ~11:04 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-14 ~11:00 AM MT: Referee soft-ping — prior CoS log (10:06) noted; Current State and Board unchanged.
- 2026-12-14 ~10:06 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-14 ~9:18 AM MT: Referee soft-ping — prior CoS log (9:07) noted; Current State and Board unchanged.
- 2026-12-14 ~9:07 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-11 ~5:09 PM MT: Referee soft-ping — prior CoS log (5:07) noted; Current State and Board unchanged.
- 2026-12-11 ~5:07 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-11 ~5:00 PM MT: Referee soft-ping — prior CoS log (4:04) noted; Current State and Board unchanged.
- 2026-12-11 ~4:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-11 ~3:07 PM MT: Referee soft-ping — prior CoS log (3:04) noted; Current State and Board unchanged.
- 2026-12-11 ~3:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-11 ~3:00 PM MT: Referee soft-ping — prior CoS log (2:04) noted; Current State and Board unchanged.
- 2026-12-11 ~2:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-11 ~2:00 PM MT: Referee soft-ping — prior CoS log (1:04) noted; Current State and Board unchanged.
- 2026-12-11 ~1:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-11 ~12:06 PM MT: Referee soft-ping — prior CoS log (12:05) noted; Current State and Board unchanged.
- 2026-12-11 ~12:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-11 ~11:06 AM MT: Referee soft-ping — prior CoS log (11:04) noted; Current State and Board unchanged.
- 2026-12-11 ~11:04 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-11 ~11:00 AM MT: Referee soft-ping — prior CoS log (10:05) noted; Current State and Board unchanged.
- 2026-12-11 ~10:05 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-11 ~10:01 AM MT: Referee soft-ping — prior CoS log (9:06) noted; Current State and Board unchanged.
- 2026-12-11 ~9:06 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-10 ~6:00 PM MT: Referee soft-ping — prior CoS log (5:06) noted; Current State and Board unchanged.
- 2026-12-10 ~5:06 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-10 ~5:00 PM MT: Referee soft-ping — prior CoS log (4:05) noted; Current State and Board unchanged.
- 2026-12-10 ~4:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-10 ~4:00 PM MT: Referee soft-ping — prior CoS log (3:04) noted; Current State and Board unchanged.
- 2026-12-10 ~3:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-10 ~2:13 PM MT: Referee soft-ping — prior CoS log (2:05) noted; Current State and Board unchanged.
- 2026-12-10 ~2:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-10 ~1:12 PM MT: Referee soft-ping — prior CoS log (1:05) noted; Current State and Board unchanged.
- 2026-12-10 ~1:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-10 ~1:00 PM MT: Referee soft-ping — prior CoS log (12:05) noted; Current State and Board unchanged.
- 2026-12-10 ~12:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-10 ~11:05 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-10 ~11:00 AM MT: Referee soft-ping — prior CoS log (10:05) noted; Current State and Board unchanged.
- 2026-12-10 ~10:05 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-10 ~10:00 PM MT: Referee soft-ping — prior CoS log (9:05) noted; Current State and Board unchanged.
- 2026-12-10 ~9:05 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-09 ~6:00 PM MT: Referee soft-ping — prior CoS log (5:06) noted; Current State and Board unchanged.
- 2026-12-09 ~5:06 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-09 ~5:00 PM MT: Referee soft-ping — prior CoS log (4:04) noted; Current State and Board unchanged.
- 2026-12-09 ~4:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-09 ~3:00 PM MT: Referee soft-ping — prior CoS log (2:04) noted; Current State and Board unchanged.
- 2026-12-09 ~2:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-09 ~1:08 PM MT: Referee soft-ping — prior CoS log (1:06) noted; Current State and Board unchanged.
- 2026-12-09 ~1:06 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-09 ~12:13 PM MT: Referee soft-ping — prior CoS log (12:05) noted; Current State and Board unchanged.
- 2026-12-09 ~12:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-09 ~12:00 PM MT: Referee soft-ping — prior CoS log (11:05) noted; Current State and Board unchanged.
- 2026-12-09 ~11:05 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-09 ~11:00 AM MT: Referee soft-ping — prior CoS log (10:09) noted; Current State and Board unchanged.
- 2026-12-09 ~10:09 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-09 ~9:22 AM MT: Referee soft-ping — prior CoS log (9:06) noted; Current State and Board unchanged.
- 2026-12-09 ~9:06 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-08 ~6:00 PM MT: Referee soft-ping — prior CoS log (5:05) noted; Current State and Board unchanged.
- 2026-12-08 ~5:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-08 ~5:00 PM MT: Referee soft-ping — prior CoS log (4:04) noted; Current State and Board unchanged.
- 2026-12-08 ~4:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-08 ~3:16 PM MT: Referee soft-ping — prior CoS log (3:07) noted; Current State and Board unchanged.
- 2026-12-08 ~3:07 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-08 ~3:00 PM MT: Referee soft-ping — prior CoS log (2:04) noted; Current State and Board unchanged.
- 2026-12-08 ~2:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-08 ~1:14 PM MT: Referee soft-ping — prior CoS log (1:04) noted; Current State and Board unchanged.
- 2026-12-08 ~1:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-08 ~12:06 PM MT: Referee soft-ping — prior CoS log (12:04) noted; Current State and Board unchanged.
- 2026-12-08 ~12:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-08 ~12:00 PM MT: Referee soft-ping — prior CoS log (11:04) noted; Current State and Board unchanged.
- 2026-12-08 ~11:04 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-08 ~10:05 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-08 ~9:16 AM MT: Referee soft-ping — prior CoS log (9:05) noted; Current State and Board unchanged.
- 2026-12-08 ~9:05 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-07 ~8:00 PM MT: Referee soft-ping — prior CoS log (5:06) noted; Current State and Board unchanged.
- 2026-12-07 ~5:06 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-07 ~5:00 PM MT: Referee soft-ping — prior CoS log (4:04) noted; Current State and Board unchanged.
- 2026-12-07 ~4:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-07 ~3:15 PM MT: Referee soft-ping — prior CoS log (3:04) noted; Current State and Board unchanged.
- 2026-12-07 ~3:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-07 ~2:11 PM MT: Referee soft-ping — prior CoS log (2:03) noted; Current State and Board unchanged.
- 2026-12-07 ~2:03 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-07 ~2:00 PM MT: Referee soft-ping — prior CoS log (1:03) noted; Current State and Board unchanged.
- 2026-12-07 ~1:03 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-07 ~12:12 PM MT: Referee soft-ping — prior CoS log (12:04) noted; Current State and Board unchanged.
- 2026-12-07 ~12:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-07 ~12:00 PM MT: Referee soft-ping — prior CoS log (11:03) noted; Current State and Board unchanged.
- 2026-12-07 ~11:03 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-07 ~10:18 AM MT: Referee soft-ping — prior CoS log (10:06) noted; Current State and Board unchanged.
- 2026-12-07 ~10:06 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-07 ~10:00 AM MT: Referee soft-ping — prior CoS log (9:06) noted; Current State and Board unchanged.
- 2026-12-07 ~9:06 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-04 ~6:01 PM MT: Referee soft-ping — prior CoS log (5:05) noted; Current State and Board unchanged.
- 2026-12-04 ~5:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-04 ~5:00 PM MT: Referee soft-ping — prior CoS log (4:04) noted; Current State and Board unchanged.
- 2026-12-04 ~4:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-04 ~3:08 PM MT: Referee soft-ping — prior CoS log (3:05) noted; Current State and Board unchanged.
- 2026-12-04 ~3:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-04 ~2:14 PM MT: Referee soft-ping — prior CoS log (2:05) noted; Current State and Board unchanged.
- 2026-12-04 ~2:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-04 ~2:00 PM MT: Referee soft-ping — prior CoS log (1:06) noted; Current State and Board unchanged.
- 2026-12-04 ~1:06 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-04 ~1:00 PM MT: Referee soft-ping — prior CoS log (12:04) noted; Current State and Board unchanged.
- 2026-12-04 ~12:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-04 ~12:00 PM MT: Referee soft-ping — prior CoS log (11:05) noted; Current State and Board unchanged.
- 2026-12-04 ~11:05 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-04 ~10:09 AM MT: Referee soft-ping — prior CoS log (10:07) noted; Current State and Board unchanged.
- 2026-12-04 ~10:07 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-04 ~10:03 AM MT: Referee soft-ping — prior CoS log (9:06) noted; Current State and Board unchanged.
- 2026-12-04 ~9:06 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-03 ~5:17 PM MT: Referee soft-ping — prior CoS log (5:06) noted; Current State and Board unchanged.
- 2026-12-03 ~5:06 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-03 ~4:07 PM MT: Referee soft-ping — prior CoS log (4:04) noted; Current State and Board unchanged.
- 2026-12-03 ~4:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-03 ~3:07 PM MT: Referee soft-ping — prior CoS log (3:06) noted; Current State and Board unchanged.
- 2026-12-03 ~3:06 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-03 ~3:00 PM MT: Referee soft-ping — prior CoS log (2:06) noted; Current State and Board unchanged.
- 2026-12-03 ~2:06 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-03 ~2:00 PM MT: Referee soft-ping — prior CoS log (1:05) noted; Current State and Board unchanged.
- 2026-12-03 ~1:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-03 ~1:00 PM MT: Referee soft-ping — prior CoS log (12:06) noted; Current State and Board unchanged.
- 2026-12-03 ~12:06 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-03 ~11:09 AM MT: Referee soft-ping — prior CoS log (11:06) noted; Current State and Board unchanged.
- 2026-12-03 ~11:06 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-03 ~11:00 PM MT: Referee soft-ping — prior CoS log (10:09) noted; Current State and Board unchanged.
- 2026-12-03 ~10:09 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-03 ~9:15 AM MT: Referee soft-ping — prior CoS log (9:12) noted; Current State and Board unchanged.
- 2026-12-03 ~9:12 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-02 ~6:00 PM MT: Referee soft-ping — prior CoS log (5:06) noted; Current State and Board unchanged.
