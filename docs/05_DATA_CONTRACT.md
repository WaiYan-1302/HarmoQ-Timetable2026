# Timetable Data, Imports & State Contracts

## Inputs
`src/教室本タイスケ1031.pdf` and `src/ストライ本タイスケ1031.pdf` (both supplied and approved 2026-10-31); color-aware import through `import_official_schedule.py` into `data/schedule.json`. The superseded PDFs under `data/` remain only for comparison. Source material repeats ten-minute performances across adjacent five-minute cells and has some formatting irregularities. The importer merges repeated cells, detects the source's green break fill, preserves existing IDs by band or exact slot, and applies documented approved name/extraction corrections.

## Current JSON event shape
```json
{
  "id": "classroom-d1-000",
  "day": 1,
  "venue": "classroom",
  "start": "09:05",
  "end": "09:10",
  "band": "Ønipote",
  "members": ["内 晶矢"]
}
```
`day` ∈ {1,2}; `venue` ∈ {`classroom`,`street`}; HH:mm local `Asia/Tokyo`. Stable unique IDs are essential: runtime points at event IDs. Sample name/member contents here illustrate structure, not a verified correction to PDFs.

Explicit green break rows use the same base fields plus `"type": "break"`, `"band": "休憩"`, and an empty `members` array. Break IDs begin with `break-`. Breaks are public timetable records but are excluded from live confirmation, next-band calculation, countdown selection, and manual band reordering.

## Current imported counts
247 total records: 214 performances and 33 merged breaks. Performance counts are Day 1 classroom 75, Day 2 classroom 50, Day 1 street 50, and Day 2 street 39. Break counts are 9, 7, 10, and 7 respectively. These counts were regenerated from and checked against the final approved 2026-10-31 source PDFs.

## Current RTDB paths
- `/schedule`: published schedule entries (current seed upload creates array-like structure).
- `/scheduleBackups/<push-id>`: immutable admin-only snapshots written before each manual reorder or original-schedule restore. Each record contains `createdAt`, `createdBy`, `label`, and the complete prior `rows` array.
- `/runtime/classroom`: active UI runtime with status, currentId, offset, revision, lastAction, updatedAt, updatedBy, history; may also have actualStart.
- `/runtime/street`: retained as a legacy-compatible record/listener, but ignored by current public status/timing calculations and unavailable from the admin live-control UI. Do not treat it as active Street state.
- `/admins/<auth UID> = true`: authenticated staff membership.

## Runtime invariants
- Venue-specific `currentId` must refer to an event for the **correct venue and day** (the current client validates against venue event IDs only; this is a gap when moving across days).
- `revision` grows by 1 per accepted action.
- `offset` is the minute difference between the confirmed current Classroom row's original start and its projected start. It is not actual confirmed performance time. While a current row is selected, the public client uses that anchor to rebuild that row and the following Classroom display sequence continuously, preserving row order and each following performance/break duration while removing ordinary source gaps after the anchor. Rows before the selected current row retain their published PDF times. This projection is display-derived state; source `start` and `end` stay intact.
- A `start` action writes `currentId`, `actualStart`, and the recalculated integer `offset` atomically. The client derives the offset from current JST rounded to five minutes; this remains prototype client logic and is not an authoritative server timestamp.
- A `reset` action revision-checks and atomically returns Classroom runtime to `status: idle`, `currentId: null`, `actualStart: null`, and `offset: 0`; schedule rows are not written.
- Keep original times intact; record actual starts/ends separately when extending data model.
- The continuous projection applies only to the selected current row's Classroom day. It must never shift or repack Street rows or the other festival day.
- Manual slot reordering keeps the set of public time slots fixed while assigning band records to different slots. Each moved record carries `originalStart` and `originalEnd`; the bundled `data/schedule.json` remains the immutable original source.
- Admin date selection / rollover should be explicit in production so prior day's `currentId` never appears live on the next day.
- Never treat client machine time as authoritative for audit logs in production.

## Import validation checklist
- Check every source band, member, day, time and venue against PDFs.
- Detect duplicate/overlapping slots and erroneous time ranges (e.g. rollover, zero/negative durations).
- Merge repeated 5-minute rows into one correctly bounded performance where appropriate.
- Capture only green source rows as explicit breaks; keep ordinary empty/`なし` rows as generic gaps.
- Validate cross-venue shared-member collisions and ≥5-minute transfer advice from legacy timetable-team handover; report warnings instead of silently changing official schedule.
- Final human approval of the 2026-10-31 source PDFs was recorded on 2026-10-31 JST.
- Approval also confirmed removal of the temporary-name suffix from `ミセス（仮）` and both `KICK BACK(仮)` appearances; the published names are `ミセス` and `KICK BACK`.
- Publishing must not leave runtime pointing to deleted IDs; use staged previews/atomic publishing strategy.

## Time zone
All event times mean JST (`Asia/Tokyo`). Do not auto-convert a display string with browser local time zone. Dates: day 1 = 2026-10-31, day 2 = 2026-11-01.
