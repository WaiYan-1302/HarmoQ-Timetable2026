# Admin Operations — Multi-Operator Safety

## Access & roles
Any **authorized live operator** may view and operate Classroom Live. Street Live is schedule-only and has no live-operation controls. Suggested future role split: operator (Classroom live status/offset), editor (schedule contents), owner (permissions/rollback). The current deployment only distinguishes authorized admin UIDs and does NOT implement granular roles yet.

## Operator's default view
Always show the Classroom Live band, status, next band, original scheduled time, offset, last updated by/time, and a single obvious primary action. The live-control screen is visibly locked to Classroom Live. Street Live has no live-control or delay-adjustment UI. Avoid giant editable spreadsheets in live control mode.

The live-control band list has explicit Day 1 and Day 2 selectors. It shows PDF-imported published start/end times prominently. When a current band is confirmed, that band and later rows may also show recalculated estimates; earlier rows continue to show their unchanged PDF times.

The compatibility layer still subscribes separately to `/runtime/classroom` and `/runtime/street`, matching the deployed read rules; a parent `/runtime` listener is not permitted. The operator UI uses only `/runtime/classroom`. A list click selects a Classroom candidate without writing. Operators then explicitly choose either `set selected as current` or `change to next band`, both with confirmation. Fine Classroom delay controls provide ±1, ±3, and ±5 minute deltas, plus an exact total offset field from -60 to +180 minutes.

## Supported state vocabulary
`idle` (開始前/未確認), `playing` (出演中), `between` (転換・待機), `paused` (一時中断). Additional completion/closure semantics should be designed and tested before adding to persistent state.

## Main actions
- `start(id)` explicitly confirms actual current band (even early or late).
- `next`: UI convenience that resolves the next valid band, then calls `start`.
- `end`: no band should appear as currently performing.
- `pause`: signal interruption; `resume`: restore appropriate active state (review semantics carefully if status already between).
- `offset(delta)`: adjust venue-specific *upcoming estimates*, not performance duration or source time.
- `start(id, offset)`: starting either the next band or a directly selected band anchors that band's displayed start to the current JST minute rounded to the nearest five minutes. The selected row and all following Classroom rows are projected continuously in source order. Every following performance and explicit `休憩` keeps its source duration, but ordinary source gaps after the selected row are removed. Earlier rows retain their published PDF times and are not recalculated. For example, selecting C leaves A and B unchanged, makes C current, and projects D, E, F immediately after C. Source order remains unchanged, and Street Live is unaffected.
- `undo`: current implementation is one-operation reversal restoring limited previous state fields. It is NOT an unrestricted history rewind.
- `reset`: after confirmation and revision checking, restore Classroom runtime to `idle`, clear `currentId`/`actualStart`, and set `offset` to zero. It does not change published schedule rows, original times, or band order.

## Safety contract
1. Confirm before writing, clearly naming venue and proposed change.
2. Client captures currently displayed venue revision.
3. Compare-and-swap / transaction validates expected revision and atomically commits one action.
4. A second conflicting action must be rejected (not double-applied) and UI refreshed with latest state.
5. Record who did what, venue, before/after, and server-authoritative time in hardened implementation.
6. Reject stale writes; indicate offline/no-sync and do not silently queue potentially dangerous changes.
7. Keep independent venue state and independent revisions.
8. Avoid accidental schedule overwrite; separate publish from live control, preferably require editor rights and preview/diff.

## Public timetable reorder window
The live-control page opens `#/admin/reorder` in a separate browser tab. Direct entry and normal entry both stop at a mandatory high-impact warning before showing login or editor controls.

- Editors choose exactly one festival day and one venue. Classroom and street ordering remain independent.
- The public time slots for that scope stay fixed. Moving a band changes which band occupies a slot and therefore gives it that slot's duration.
- The editor preserves the first known `originalStart` and `originalEnd` values on moved records.
- A second confirmation names the impact before any write.
- Each attempted save first writes a complete immutable snapshot to `/scheduleBackups/<push-id>`, then uses a transaction to compare the currently published schedule with the editor's base snapshot. A stale editor is rejected rather than overwriting another operator.
- “Restore original” backs up the current published schedule and restores the bundled, human-approved `data/schedule.json` across both days and venues.
- The bundled JSON file is never edited by the browser. A successful first reorder publishes the bundled rows plus the requested slot reassignment when `/schedule` was previously empty.

The current admin membership model does not distinguish schedule editors from live operators. This remains a production-hardening gap.

## Critical implementation caveat
Current `src/store.js` runs action logic in browser and `database.rules.json` allows broad authorized-admin writes on `/runtime/$venue` and `/schedule` with only limited field validation. An authenticated malicious or buggy client can write semantically incorrect states. For production, implement server-validated mutations (e.g., callable Firebase Cloud Functions) and deny arbitrary client writes to runtime. Cloud Functions deployment and billing may require Firebase plan changes; verify current terms before committing.

## Fast workflow tests
1. Choose venue → next band → confirm → public status updated.
2. +10 min venue A: venue B unaffected; originals unchanged.
3. Two logged-in admins press Next on same revision: exactly one action succeeds.
4. Cancel confirmation: absolutely no write.
5. Undo latest own/allowed operation: never clobbers intervening staff update.
6. Disconnect network during operation: conspicuous failure and recovery.
7. Enter reorder route: warning must appear before login/editor.
8. Reorder one venue: fixed slot set and all IDs preserved; other day/venue unchanged.
9. Two reorder editors save from the same base: first succeeds, second is rejected as stale.
10. Restore original: current schedule is backed up before bundled original is published.
11. Reset Classroom runtime: status is idle, current band is empty, offset is zero, source schedule is unchanged, and a stale concurrent reset is rejected.
12. Select an earlier Classroom band while the mapped clock is on a later band: the selected band is current; all following performances and explicit breaks are consecutive, retain their durations, and contain no generated `予定なし` gaps.
13. Apply ±1 or ±3 minutes: the minute-precision timetable grid still places every projected row and does not omit a row because its start is off the five-minute lattice.
14. Switch the admin list between Day 1 and Day 2: both lists match the imported Classroom PDF rows and show the PDF start/end range; selecting a Day 2 row starts that exact Day 2 ID.
