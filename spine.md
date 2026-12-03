# Peak Signal Spine (board)
Last updated: 2026-12-03 9:15 AM MT by Referee. Stale if > 7 days (drift checker flags).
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
- 2026-12-03 ~9:15 AM MT: Referee soft-ping — prior CoS log (9:12) noted; Current State and Board unchanged.
- 2026-12-03 ~9:12 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-02 ~6:00 PM MT: Referee soft-ping — prior CoS log (5:06) noted; Current State and Board unchanged.
- 2026-12-02 ~5:06 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-02 ~4:23 PM MT: Referee soft-ping — prior CoS log (4:06) noted; Current State and Board unchanged.
- 2026-12-02 ~4:06 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-02 ~3:21 PM MT: Referee soft-ping — prior CoS log (3:07) noted; Current State and Board unchanged.
- 2026-12-02 ~3:07 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-02 ~3:00 PM MT: Referee soft-ping — prior CoS log (2:04) noted; Current State and Board unchanged.
- 2026-12-02 ~2:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-02 ~1:22 PM MT: Referee soft-ping — prior CoS log (1:08) noted; Current State and Board unchanged.
- 2026-12-02 ~1:08 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-02 ~1:00 PM MT: Referee soft-ping — prior CoS log (12:23) noted; Current State and Board unchanged.
- 2026-12-02 ~12:23 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-02 ~11:16 AM MT: Referee soft-ping — prior CoS log (11:04) noted; Current State and Board unchanged.
- 2026-12-02 ~11:04 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-02 ~11:00 AM MT: Referee soft-ping — prior CoS log (10:09) noted; Current State and Board unchanged.
- 2026-12-02 ~10:09 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-02 ~10:01 AM MT: Referee soft-ping — prior CoS log (9:06) noted; Current State and Board unchanged.
- 2026-12-02 ~9:06 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-01 ~6:00 PM MT: Referee soft-ping — prior CoS log (5:07) noted; Current State and Board unchanged.
- 2026-12-01 ~5:07 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-01 ~5:00 PM MT: Referee soft-ping — prior CoS log (4:05) noted; Current State and Board unchanged.
- 2026-12-01 ~4:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-01 ~4:00 PM MT: Referee soft-ping — prior CoS log (3:05) noted; Current State and Board unchanged.
- 2026-12-01 ~3:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-01 ~3:00 PM MT: Referee soft-ping — prior CoS log (2:05) noted; Current State and Board unchanged.
- 2026-12-01 ~2:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-01 ~2:00 PM MT: Referee soft-ping — prior CoS log (1:05) noted; Current State and Board unchanged.
- 2026-12-01 ~1:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-01 ~12:09 PM MT: Referee soft-ping — prior CoS log (12:06) noted; Current State and Board unchanged.
- 2026-12-01 ~12:06 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-01 ~12:00 PM MT: Referee soft-ping — prior CoS log (11:04) noted; Current State and Board unchanged.
- 2026-12-01 ~11:04 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-01 ~11:00 AM MT: Referee soft-ping — prior CoS log (10:08) noted; Current State and Board unchanged.
- 2026-12-01 ~10:08 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-12-01 ~9:11 AM MT: Referee soft-ping — prior CoS log (9:08) noted; Current State and Board unchanged.
- 2026-12-01 ~9:08 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-30 ~6:00 PM MT: Referee soft-ping — prior CoS log (5:06) noted; Current State and Board unchanged.
- 2026-11-30 ~5:06 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-30 ~5:01 PM MT: Referee soft-ping — prior CoS log (4:06) noted; Current State and Board unchanged.
- 2026-11-30 ~4:06 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-30 ~4:00 PM MT: Referee soft-ping — prior CoS log (3:05) noted; Current State and Board unchanged.
- 2026-11-30 ~3:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-30 ~2:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-30 ~1:06 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-30 ~12:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-30 ~12:00 PM MT: Referee soft-ping — prior CoS log (11:06) noted; Current State and Board unchanged.
- 2026-11-30 ~11:06 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-30 ~10:18 AM MT: Referee soft-ping — prior CoS log (10:06) noted; Current State and Board unchanged.
- 2026-11-30 ~10:06 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-30 ~10:01 AM MT: Referee soft-ping — prior CoS log (9:16) noted; Current State and Board unchanged.
- 2026-11-30 ~9:16 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-27 ~5:19 PM MT: Referee soft-ping — prior CoS log (5:05) noted; Current State and Board unchanged.
- 2026-11-27 ~5:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-27 ~5:00 PM MT: Referee soft-ping — prior CoS log (4:05) noted; Current State and Board unchanged.
- 2026-11-27 ~4:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-27 ~4:00 PM MT: Referee soft-ping — prior CoS log (3:04) noted; Current State and Board unchanged.
- 2026-11-27 ~3:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-27 ~3:00 PM MT: Referee soft-ping — prior CoS log (2:06) noted; Current State and Board unchanged.
- 2026-11-27 ~2:06 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-27 ~2:00 PM MT: Referee soft-ping — prior CoS log (1:05) noted; Current State and Board unchanged.
- 2026-11-27 ~1:07 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-27 ~12:15 PM MT: Referee soft-ping — prior CoS log (12:04) noted; Current State and Board unchanged.
- 2026-11-27 ~12:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-27 ~11:18 AM MT: Referee soft-ping — prior CoS log (11:04) noted; Current State and Board unchanged.
- 2026-11-27 ~11:04 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-27 ~10:25 AM MT: Referee soft-ping — prior CoS log (10:09) noted; Current State and Board unchanged.
- 2026-11-27 ~10:09 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-27 ~9:17 AM MT: Referee soft-ping — prior CoS log (9:09) noted; Current State and Board unchanged.
- 2026-11-27 ~9:09 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-26 ~6:01 PM MT: Referee soft-ping — prior CoS log (5:05) noted; Current State and Board unchanged.
- 2026-11-26 ~5:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-26 ~4:17 PM MT: Referee soft-ping — prior CoS log (4:05) noted; Current State and Board unchanged.
- 2026-11-26 ~4:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-26 ~4:00 PM MT: Referee soft-ping — prior CoS log (3:05) noted; Current State and Board unchanged.
- 2026-11-26 ~3:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-26 ~3:00 PM MT: Referee soft-ping — prior CoS log (2:04) noted; Current State and Board unchanged.
- 2026-11-26 ~2:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-26 ~2:00 PM MT: Referee soft-ping — prior CoS log (1:05) noted; Current State and Board unchanged.
- 2026-11-26 ~1:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-26 ~1:00 PM MT: Referee soft-ping — prior CoS log (12:05) noted; Current State and Board unchanged.
- 2026-11-26 ~12:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-26 ~12:00 PM MT: Referee soft-ping — prior CoS logs (10:10, 11:04) noted; Current State and Board unchanged.
- 2026-11-26 ~11:04 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-26 ~10:10 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-26 ~10:00 AM MT: Referee soft-ping — prior CoS log (9:05) noted; Current State and Board unchanged.
- 2026-11-26 ~9:05 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-25 ~6:00 PM MT: Referee soft-ping — prior CoS log (5:05) noted; Current State and Board unchanged.
- 2026-11-25 ~5:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-25 ~4:16 PM MT: Referee soft-ping — prior CoS log (4:05) noted; Current State and Board unchanged.
- 2026-11-25 ~4:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-25 ~4:00 PM MT: Referee soft-ping — prior CoS log (3:06) noted; Current State and Board unchanged.
- 2026-11-25 ~3:06 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-25 ~2:15 PM MT: Referee soft-ping — prior CoS log (2:05) noted; Current State and Board unchanged.
- 2026-11-25 ~2:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-25 ~2:00 PM MT: Referee soft-ping — prior CoS log (1:04) noted; Current State and Board unchanged.
- 2026-11-25 ~1:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-25 ~1:00 PM MT: Referee soft-ping — prior CoS log (12:04) noted; Current State and Board unchanged.
- 2026-11-25 ~12:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-25 ~11:04 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-25 ~10:18 AM MT: Referee soft-ping — prior CoS log (10:06) noted; Current State and Board unchanged.
- 2026-11-25 ~10:06 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-25 ~9:10 AM MT: Referee soft-ping — prior CoS log (9:07) noted; Current State and Board unchanged.
- 2026-11-25 ~9:07 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-24 ~6:00 PM MT: Referee soft-ping — prior CoS log (5:05) noted; Current State and Board unchanged.
- 2026-11-25 ~5:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-24 ~4:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-24 ~4:00 PM MT: Referee soft-ping — prior CoS log (3:05) noted; Current State and Board unchanged.
- 2026-11-24 ~3:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-24 ~3:00 PM MT: Referee soft-ping — prior CoS log (2:05) noted; Current State and Board unchanged.
- 2026-11-24 ~2:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-24 ~1:14 PM MT: Referee soft-ping — prior CoS log (1:04) noted; Current State and Board unchanged.
- 2026-11-24 ~1:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-24 ~1:00 PM MT: Referee soft-ping — prior CoS log (12:05) noted; Current State and Board unchanged.
- 2026-11-24 ~12:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-24 ~11:04 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-24 ~10:24 AM MT: Referee soft-ping — prior CoS log (10:09) noted; Current State and Board unchanged.
- 2026-11-24 ~10:09 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-24 ~10:01 AM MT: Referee soft-ping — prior CoS log (9:06) noted; Current State and Board unchanged.
- 2026-11-24 ~9:06 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-23 ~6:00 PM MT: Referee soft-ping — prior CoS log (5:05) noted; Current State and Board unchanged.
- 2026-11-23 ~5:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-23 ~5:00 PM MT: Referee soft-ping — prior CoS log (4:04) noted; Current State and Board unchanged.
- 2026-11-23 ~4:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-23 ~4:00 PM MT: Referee soft-ping — prior CoS log (3:04) noted; Current State and Board unchanged.
- 2026-11-23 ~3:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-23 ~2:16 PM MT: Referee soft-ping — prior CoS log (2:04) noted; Current State and Board unchanged.
- 2026-11-23 ~2:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-23 ~1:07 PM MT: Referee soft-ping — prior CoS log (1:04) noted; Current State and Board unchanged.
- 2026-11-23 ~1:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-23 ~1:00 PM MT: Referee soft-ping — prior CoS log (12:06) noted; Current State and Board unchanged.
- 2026-11-23 ~12:06 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-23 ~12:00 PM MT: Referee soft-ping — prior CoS log (11:04) noted; Current State and Board unchanged.
- 2026-11-23 ~11:04 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-23 ~11:00 AM MT: Referee soft-ping — prior CoS log (10:07) noted; Current State and Board unchanged.
- 2026-11-23 ~10:07 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-23 ~9:10 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-20 ~6:00 PM MT: Referee soft-ping — prior CoS log (5:06) noted; Current State and Board unchanged.
- 2026-11-20 ~5:06 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-20 ~5:00 PM MT: Referee soft-ping — prior CoS log (4:10) noted; Current State and Board unchanged.
- 2026-11-20 ~4:10 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-20 ~4:00 PM MT: Referee soft-ping — prior CoS log (3:05) noted; Current State and Board unchanged.
- 2026-11-20 ~3:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-20 ~3:00 PM MT: Referee soft-ping — prior CoS log (2:06) noted; Current State and Board unchanged.
- 2026-11-20 ~2:06 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-20 ~2:00 PM MT: Referee soft-ping — prior CoS log (1:07) noted; Current State and Board unchanged.
- 2026-11-20 ~1:07 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-20 ~12:28 PM MT: Referee soft-ping — prior CoS log (12:04) noted; Current State and Board unchanged.
- 2026-11-20 ~12:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-20 ~12:00 PM MT: Referee soft-ping — prior CoS log (11:05) noted; Current State and Board unchanged.
- 2026-11-20 ~11:05 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-20 ~11:00 AM MT: Referee soft-ping — prior CoS log (10:08) noted; Current State and Board unchanged.
- 2026-11-20 ~10:08 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-20 ~9:31 AM MT: Referee soft-ping — prior CoS log (9:30) noted; Current State and Board unchanged.
- 2026-11-20 ~9:30 AM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-19 ~5:06 PM MT: Referee soft-ping — prior CoS log (5:05) noted; Current State and Board unchanged.
- 2026-11-19 ~5:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-19 ~5:01 PM MT: Referee soft-ping — prior CoS log (4:06) noted; Current State and Board unchanged.
- 2026-11-19 ~4:06 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-19 ~4:00 PM MT: Referee soft-ping — prior CoS log (3:05) noted; Current State and Board unchanged.
- 2026-11-19 ~3:05 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-19 ~2:20 PM MT: Referee soft-ping — prior CoS log (2:06) noted; Current State and Board unchanged.
- 2026-11-19 ~2:06 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-19 ~2:00 PM MT: Referee soft-ping — prior CoS log (1:04) noted; Current State and Board unchanged.
- 2026-11-19 ~1:04 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-19 ~1:00 PM MT: Referee soft-ping — prior CoS log (12:08) noted; Current State and Board unchanged.
- 2026-11-19 ~12:08 PM MT: Test run complete — spine coherent, no drift detected.
- 2026-11-19 ~11:09 AM MT: Referee soft-ping — prior CoS log (11:07) noted; Current State and Board unchanged.
- 2026-11-19 ~11:07 AM MT: Test run complete — spine coherent, no drift detected.
