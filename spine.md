# Peak Signal Spine (board)
Last updated: 2026-12-31 ~4:06 PM MT by Chief of Staff. Stale if > 7 days (drift checker flags).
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
- 2026-12-31 ~4:14 PM MT: Referee soft-ping — prior CoS log (4:06) noted; Current State and Board unchanged.
- 2026-12-31 ~4:06 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-31 ~3:14 PM MT: Referee soft-ping — prior CoS log (3:05) noted; Current State and Board unchanged.
- 2026-12-31 ~3:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-31 ~3:00 PM MT: Referee soft-ping — prior CoS log (2:04) noted; Current State and Board unchanged.
- 2026-12-31 ~2:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-31 ~2:00 PM MT: Referee soft-ping — prior CoS log (1:04) noted; Current State and Board unchanged.
- 2026-12-31 ~1:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-31 ~12:12 PM MT: Referee soft-ping — prior CoS log (12:04) noted; Current State and Board unchanged.
- 2026-12-31 ~12:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-31 ~11:13 AM MT: Referee soft-ping — prior CoS log (11:03) noted; Current State and Board unchanged.
- 2026-12-31 ~11:03 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-31 ~11:00 AM MT: Referee soft-ping — prior CoS log (10:07) noted; Current State and Board unchanged.
- 2026-12-31 ~10:07 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-31 ~10:00 AM MT: Referee soft-ping — prior CoS log (9:05) noted; Current State and Board unchanged.
- 2026-12-31 ~9:05 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-30 ~5:16 PM MT: Referee soft-ping — prior CoS log (5:06) noted; Current State and Board unchanged.
- 2026-12-30 ~5:06 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-30 ~4:14 PM MT: Referee soft-ping — prior CoS log (4:05) noted; Current State and Board unchanged.
- 2026-12-30 ~4:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-30 ~4:00 PM MT: Referee soft-ping — prior CoS log (3:04) noted; Current State and Board unchanged.
- 2026-12-30 ~3:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-30 ~2:05 PM MT: Referee soft-ping — prior CoS log (2:04) noted; Current State and Board unchanged.
- 2026-12-30 ~2:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-30 ~1:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-30 ~1:00 PM MT: Referee soft-ping — prior CoS log (12:04) noted; Current State and Board unchanged.
- 2026-12-30 ~12:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-30 ~11:04 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-30 ~10:17 AM MT: Referee soft-ping — prior CoS log (10:06) noted; Current State and Board unchanged.
- 2026-12-30 ~10:06 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-30 ~10:00 AM MT: Referee soft-ping — prior CoS log (9:09) noted; Current State and Board unchanged.
- 2026-12-30 ~9:09 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-29 ~7:00 PM MT: Referee soft-ping — prior CoS log (5:06) noted; Current State and Board unchanged.
- 2026-12-29 ~5:06 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-29 ~5:00 PM MT: Referee soft-ping — prior CoS log (4:05) noted; Current State and Board unchanged.
- 2026-12-29 ~4:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-29 ~2:10 PM MT: Referee soft-ping — prior CoS log (2:04) noted; Current State and Board unchanged.
- 2026-12-29 ~1:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-29 ~1:00 PM MT: Referee soft-ping — prior CoS log (12:04) noted; Current State and Board unchanged.
- 2026-12-29 ~12:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-29 ~11:04 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-29 ~10:17 AM MT: Referee soft-ping — prior CoS log (10:06) noted; Current State and Board unchanged.
- 2026-12-29 ~10:06 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-29 ~10:00 AM MT: Referee soft-ping — prior CoS log (9:07) noted; Current State and Board unchanged.
- 2026-12-29 ~9:07 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-28 ~7:00 PM MT: Referee soft-ping — prior CoS log (5:06) noted; Current State and Board unchanged.
- 2026-12-28 ~5:06 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-28 ~5:00 PM MT: Referee soft-ping — prior CoS log (4:04) noted; Current State and Board unchanged.
- 2026-12-28 ~4:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-28 ~4:00 PM MT: Referee soft-ping — prior CoS log (3:06) noted; Current State and Board unchanged.
- 2026-12-28 ~3:06 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-28 ~3:00 PM MT: Referee soft-ping — prior CoS log (2:04) noted; Current State and Board unchanged.
- 2026-12-28 ~2:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-28 ~1:15 PM MT: Referee soft-ping — prior CoS log (1:05) noted; Current State and Board unchanged.
- 2026-12-28 ~1:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-28 ~12:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-28 ~11:05 AM MT: Referee soft-ping — prior CoS log (11:04) noted; Current State and Board unchanged.
- 2026-12-28 ~11:04 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-28 ~10:13 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-28 ~9:21 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-25 ~6:00 PM MT: Referee soft-ping — prior CoS log (2026-12-25 ~5:06 PM) noted; Current State and Board unchanged.
- 2026-12-25 ~5:06 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-25 ~5:00 PM MT: Referee soft-ping — prior CoS log (2026-12-25 ~4:05 PM) noted; Current State and Board unchanged.
- 2026-12-25 ~4:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-25 ~4:00 PM MT: Referee soft-ping — prior CoS log (2026-12-25 ~3:05 PM) noted; Current State and Board unchanged.
- 2026-12-25 ~3:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-25 ~3:00 PM MT: Referee soft-ping — prior CoS log (2026-12-25 ~2:04 PM) noted; Current State and Board unchanged.
- 2026-12-25 ~2:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-25 ~2:00 PM MT: Referee soft-ping — prior CoS log (2026-12-25 ~1:04 PM) noted; Current State and Board unchanged.
- 2026-12-25 ~1:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-25 ~1:00 PM MT: Referee soft-ping — prior CoS log (2026-12-25 ~12:04 PM) noted; Current State and Board unchanged.
- 2026-12-25 ~12:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-25 ~12:00 PM MT: Referee soft-ping — prior CoS log (2026-12-25 ~11:04 AM) noted; Current State and Board unchanged.
- 2026-12-25 ~11:04 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-25 ~11:00 AM MT: Referee soft-ping — prior CoS log (2026-12-25 ~10:06 AM) noted; Current State and Board unchanged.
- 2026-12-25 ~10:06 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-25 ~10:00 PM MT: Referee soft-ping — prior CoS log (2026-12-25 ~9:06 AM) noted; Current State and Board unchanged.
- 2026-12-25 ~9:06 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-24 ~8:00 PM MT: Referee soft-ping — prior CoS log (2026-12-24 ~5:06 PM) noted; Current State and Board unchanged.
- 2026-12-24 ~5:06 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-24 ~4:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-24 ~4:00 PM MT: Referee soft-ping — prior CoS log (2026-12-24 ~3:05 PM) noted; Current State and Board unchanged.
- 2026-12-24 ~3:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-24 ~1:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-24 ~12:12 PM MT: Referee soft-ping — prior CoS log (2026-12-24 ~12:05 PM) noted; Current State and Board unchanged.
- 2026-12-24 ~12:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-24 ~12:00 PM MT: Referee soft-ping — prior CoS log (2026-12-24 ~11:04 AM) noted; Current State and Board unchanged.
- 2026-12-24 ~11:04 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-24 ~11:00 AM MT: Referee soft-ping — prior CoS log (2026-12-24 ~10:06 AM) noted; Current State and Board unchanged.
- 2026-12-24 ~10:06 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-24 ~10:00 PM MT: Referee soft-ping — prior CoS log (2026-12-24 ~9:07 AM) noted; Current State and Board unchanged.
- 2026-12-24 ~9:07 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-24 ~8:17 AM MT: Referee soft-ping — prior CoS log (2026-12-24 ~7:24 AM) noted; Current State and Board unchanged.
- 2026-12-24 ~7:24 AM MT: Referee soft-ping — prior CoS log (2026-12-23 ~6:00 PM) noted; Current State and Board unchanged.
- 2026-12-23 ~6:00 PM MT: Referee soft-ping — prior CoS log (5:06) noted; Current State and Board unchanged.
- 2026-12-23 ~5:06 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-23 ~5:00 PM MT: Referee soft-ping — prior CoS log (4:04) noted; Current State and Board unchanged.
- 2026-12-23 ~4:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-23 ~4:00 PM MT: Referee soft-ping — prior CoS log (3:05) noted; Current State and Board unchanged.
- 2026-12-23 ~3:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-23 ~2:05 PM MT: Referee soft-ping — prior CoS log (2:04) noted; Current State and Board unchanged.
- 2026-12-23 ~2:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-23 ~1:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-23 ~1:00 PM MT: Referee soft-ping — prior CoS log (12:05) noted; Current State and Board unchanged.
- 2026-12-23 ~12:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-23 ~11:05 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-23 ~11:00 AM MT: Referee soft-ping — prior CoS log (10:05) noted; Current State and Board unchanged.
- 2026-12-23 ~10:05 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-23 ~10:00 PM MT: Referee soft-ping — prior CoS log (9:07) noted; Current State and Board unchanged.
- 2026-12-23 ~9:07 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-22 ~6:00 PM MT: Referee soft-ping — prior CoS log (5:07) noted; Current State and Board unchanged.
- 2026-12-22 ~5:07 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-22 ~5:00 PM MT: Referee soft-ping — prior CoS log (4:06) noted; Current State and Board unchanged.
- 2026-12-22 ~4:06 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-22 ~3:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-22 ~2:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-22 ~1:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-22 ~1:00 PM MT: Referee soft-ping — prior CoS logs (12:04, 11:04) noted; Current State and Board unchanged.
- 2026-12-22 ~12:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-22 ~11:04 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-22 ~10:18 AM MT: Referee soft-ping — prior CoS log (10:06) noted; Current State and Board unchanged.
- 2026-12-22 ~10:06 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-22 ~9:06 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-22 ~2:10 AM MT: Referee soft-ping — prior CoS log (5:06) noted; Current State and Board unchanged.
- 2026-12-21 ~6:01 PM MT: Referee soft-ping — prior CoS log (5:06) noted; Current State and Board unchanged.
- 2026-12-21 ~5:06 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-21 ~5:01 PM MT: Referee soft-ping — prior CoS log (4:05) noted; Current State and Board unchanged.
- 2026-12-21 ~4:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-21 ~4:00 PM MT: Referee soft-ping — prior CoS log (3:05) noted; Current State and Board unchanged.
- 2026-12-21 ~3:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-21 ~3:01 PM MT: Referee soft-ping — prior CoS log (2:04) noted; Current State and Board unchanged.
- 2026-12-21 ~2:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-21 ~2:00 PM MT: Referee soft-ping — prior CoS log (1:05) noted; Current State and Board unchanged.
- 2026-12-21 ~1:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-21 ~12:05 PM MT: Referee soft-ping — prior CoS log (12:04) noted; Current State and Board unchanged.
- 2026-12-21 ~12:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-21 ~11:05 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-21 ~11:00 AM MT: Referee soft-ping — prior CoS log (10:07) noted; Current State and Board unchanged.
- 2026-12-21 ~10:07 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-21 ~9:15 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-18 ~6:00 PM MT: Referee soft-ping — prior CoS log (5:06) noted; Current State and Board unchanged.
- 2026-12-18 ~5:06 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-18 ~4:06 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-18 ~4:00 PM MT: Referee soft-ping — prior CoS log (3:04) noted; Current State and Board unchanged.
- 2026-12-18 ~3:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-18 ~1:12 PM MT: Referee soft-ping — prior CoS log (1:04) noted; Current State and Board unchanged.
- 2026-12-18 ~1:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-18 ~1:00 PM MT: Referee soft-ping — prior CoS log (12:04) noted; Current State and Board unchanged.
- 2026-12-18 ~12:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-18 ~12:00 PM MT: Referee soft-ping — prior CoS log (11:04) noted; Current State and Board unchanged.
- 2026-12-18 ~11:04 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-18 ~11:00 AM MT: Referee soft-ping — prior CoS log (10:06) noted; Current State and Board unchanged.
- 2026-12-18 ~10:06 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-18 ~10:01 AM MT: Referee soft-ping — prior CoS log (9:06) noted; Current State and Board unchanged.
- 2026-12-18 ~9:06 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-17 ~6:01 PM MT: Referee soft-ping — prior CoS log (5:06) noted; Current State and Board unchanged.
- 2026-12-17 ~5:06 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-17 ~5:01 PM MT: Referee soft-ping — prior CoS log (4:06) noted; Current State and Board unchanged.
- 2026-12-17 ~4:06 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-17 ~4:00 PM MT: Referee soft-ping — prior CoS log (3:05) noted; Current State and Board unchanged.
- 2026-12-17 ~3:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-17 ~3:00 PM MT: Referee soft-ping — prior CoS log (2:05) noted; Current State and Board unchanged.
- 2026-12-17 ~2:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-17 ~2:00 PM MT: Referee soft-ping — prior CoS logs (12:05, 1:04) noted; Current State and Board unchanged.
- 2026-12-17 ~1:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-17 ~12:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-17 ~12:00 PM MT: Referee soft-ping — prior CoS log (11:05) noted; Current State and Board unchanged.
- 2026-12-17 ~11:05 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-17 ~11:00 AM MT: Referee soft-ping — prior CoS logs (10:05, 9:05) noted; Current State and Board unchanged.
- 2026-12-17 ~10:05 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-17 ~9:05 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-16 ~6:07 PM MT: Referee soft-ping — prior CoS log (5:07) noted; Current State and Board unchanged.
- 2026-12-16 ~5:07 PM MT: Test run complete — spine coherent, no drift detected.
