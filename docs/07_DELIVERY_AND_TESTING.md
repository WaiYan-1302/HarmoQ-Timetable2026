# Codex Delivery Plan & Definition of Done

Hosting sends `no-cache, no-store, must-revalidate` for HTML, JavaScript, CSS, JSON, SVG, and the unused logo asset. `mapleRed.png`, `mapleYellow.png`, `blueSky.png`, and `backgorundBeige.png` receive a one-week immutable browser cache; the bundled schedule fetch also explicitly uses `cache: 'no-store'`.

The public site and Classroom runtime calculations use real current time in JST. Festival Day 1 is `2026-10-31` and Day 2 is `2026-11-01`. A narrowly scoped Main Stage visual-QA mapping is active only on `2026-10-29 16:00–23:00 JST`: the highlight starts at the first card and advances every 10 seconds. A Classroom visual-QA mapping is active only on `2026-10-29 17:10–23:00 JST`: 17:10 maps to Day 1 09:05 and advances one virtual minute per real minute. Both are display-only, write no data, and expire automatically at 23:00.

## Current release snapshot — 2026-10-31 JST
- Firebase Hosting deployment is verified at <https://harmoq2026kyudaisai.web.app>.
- JavaScript syntax checks pass for `src/app.js`.
- Main Stage final order, full intervals, long-name handling, and clean card redesign were visually checked at desktop and mobile viewport sizes.
- The live response was checked after deployment for the current cache-bust version and redesigned CSS markers.
- Bundled data count is verified mechanically: 214 performances plus 33 merged breaks.
- Classroom Live was regenerated from `src/教室本タイスケ1031.pdf`; Street Live was regenerated from `src/ストライ本タイスケ1031.pdf`. The regenerated output exactly matches `data/schedule.json`, has 247 unique IDs, preserves all prior performance IDs, and has no interval overlap.
- The Classroom Live header location and the Main Stage whole-card member dialog were syntax-checked and source-verified; a browser surface was unavailable for a fresh desktop/mobile visual pass in this session.
- Human approval of the final classroom/street timetable was recorded on 2026-10-31 JST; provisional labeling remains removed.
- Production multi-operator, rule-emulator, network-loss, and end-to-end suites are still outstanding.

## Phase 0 — Preserve the working deployment
- Read README and source and capture current behavior before editing.
- Add lint/unit tests and a small test harness without breaking static hosting.
- Preserve the approval record and re-review any later source-data import before publishing it as approved.

## Phase 1 — Data quality, public experience
- Curate PDF-derived entries and ensure complete Day 1/2, classroom/street representation and break modeling.
- Maintain the accurate shared venue/time grid with a compact two-column mobile treatment.
- Add stale/offline state, explicit planned vs estimate labels, and day rollover policy.
- Verify Japanese-first language copy and English translation of all meaningful controls/errors.
- Confirm member-name publication approval (otherwise suppress names publicly).

## Phase 2 — Harden live operations
- Establish and test role model: operator, editor, owner.
- Move privileged state mutations behind server-validated action endpoints; use atomic version checks.
- Persistent correct audit history, robust undo guarded by revisions, server timestamps.
- Add schedule publish preview/diff, rollback path, and reference validation.
- Multi-user simultaneous controls, offline/reconnect, two venues independent.

## Phase 3 — Operational polish
- Staff usability testing on real iPhone/Android-sized screens.
- Optional fullscreen live display for venue monitor, fallback state for network outage.
- Operational documentation: how to start, end, pause, correct accidental advance, fix delays, emergency recovery.

## Test matrix
- 2 days × 2 venues; verify 214 performance rows and 33 merged break rows, their times, band names, day switching, and search.
- Start/end/paused/between/idle state; daylight/day rollover and finish of final set.
- Concurrent edits: two Classroom admins at the same revision (one accepted, stale one rejected). Street live edits are not exposed in the admin UI.
- Search: member/band matches are consecutive with no timetable gaps; clear button restores the ordinary timetable.
- Classroom reset: confirmation required; existing runtime fields return to idle/null/zero; published schedule is unchanged; stale revision is rejected.
- Classroom resequencing: selecting C while the clock would otherwise show E leaves A/B at their PDF times, makes C current, and projects D/E/F consecutively from C. Verify original order and durations, including explicit `休憩`, and verify no ordinary `予定なし` gap is inserted after C inside the projected sequence.
- Classroom completed-row visibility: while any Classroom band is manually current, selecting an earlier band must keep every earlier Classroom performance and break visible in the original order. No completed Classroom row may disappear because the current pointer moved backward.
- Current-band jump button: it appears only for a manually confirmed playing Classroom band, clears search and selects the correct day when needed, then scrolls the exact current card into view. Verify keyboard focus, accessible label, reduced-motion behavior, and mobile safe-area placement.
- Automatic schedule markers: the current JST interval may display one yellow `予定時刻 / Scheduled now` row in each venue. Both must advance automatically, never say confirmed `LIVE`, and disappear during gaps. Manual Classroom runtime suppresses only the Classroom marker; Street stays schedule-driven with no admin controls. Main Stage indicator styling and progress behavior remain unchanged.
- Minute-precision projection: after ±1 or ±3 minute adjustment, every projected Classroom row remains visible and aligned on the shared timeline; Street rows retain their published times.
- Invalid IDs, wrong venue/day, missing/invalid offset, client bypass of UI restrictions.
- Firebase unauthenticated visitor reads public paths only; unauthorized user denied writes; editor/operator separation.
- Lost network, intermittent connection, long idle browser tab, stale public client.
- Keyboard focus, 320px mobile width, long band/member names, Japanese/English text, contrast.
- Verify no Firebase keys beyond public web config or personal data leaked into repository.
- Reorder warning gate, keyboard-operable up/down controls, save confirmation, and mobile layout.
- Reorder invariants: all performance IDs remain unique, all break IDs remain fixed and excluded from the reorder list, non-selected scopes stay unchanged, and first-original times are retained.
- Backup permissions: public/unauthorized reads denied; admin create allowed; existing backup overwrite denied.
- Concurrent schedule editors: stale transaction rejected without changing `/schedule`; a pre-attempt snapshot may still exist for audit/recovery.
- Original restore: backup created first, then bundled approved schedule restored exactly.

## Release gates
1. All timetable records checked and approved by timetable team; definitive labeling only after approval.
2. Two staff accounts successfully tested together with real backend.
3. Security rules and callable backend tested against unauthorized edits.
4. Public site handles stale connectivity without claiming certainty.
5. Backup/rollback and operator runbook available.
6. Correct Hosting URL confirmed after deployment. **Completed:** <https://harmoq2026kyudaisai.web.app>.

## Codex reporting template
Every change report should state: changed files, behavior added, how tested (commands and results), potential risks, setup/deployment steps, and remaining blockers. Do not claim full production readiness from local-demo testing alone.
