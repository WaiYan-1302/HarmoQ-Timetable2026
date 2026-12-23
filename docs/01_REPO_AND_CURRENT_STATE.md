# Repository Guide & Implementation Status

## Current repository structure
- `index.html`: HTML shell.
- `src/app.js`: public rendering, final Main Stage display, timetable calculations, hash routes, translations, search, member dialogs, live controls, and fixed-slot reorder UI.
- `src/styles.css`: responsive visual system.
- `src/store.js`: demo localStorage state and Firebase Auth/Realtime Database integration.
- `src/firebase-config.js`: active Firebase Web App configuration. This is public client configuration, not a service-account credential.
- `data/schedule.json`: imported and human-approved timetable fallback.
- `src/教室本タイスケ1031.pdf`: final approved Classroom Live source PDF supplied on 2026-10-31.
- `src/ストライ本タイスケ1031.pdf`: final approved Street Live source PDF supplied on 2026-10-31.
- `data/ストライ本タイスケ.pdf`: superseded Street Live source retained for comparison.
- `data/教室本タイスケ.pdf`: superseded classroom source retained for comparison; it is no longer used by the importer.
- `assets/stageBandCards/A-H.png` and `.webp`: Main Stage card artwork sources and optimized browser assets.
- `database.rules.json`: Realtime Database rules requiring membership at `/admins/<UID> = true` for privileged writes.
- `firebase.json` and `.firebaserc`: Hosting and database rules settings.
- `README.md`: setup, deployment, operations, and current limitations.
- `import_official_schedule.py`, `extract.py`, `enrich_members.py`: schedule-import and reference-processing scripts.

## Implemented and deployed
- Public: exactly two day tabs; shared two-venue minute-precision time grid; compact gap-free band/member search with clear button; Japanese/English toggle; explicit break cards; past-row collapsing; mobile member dialogs; Classroom-only live card; pre-festival countdown; and bilingual Classroom Live location. The current JST schedule window receives a yellow `予定時刻 / Scheduled now` marker automatically in each timetable column; it never claims confirmed performance. A manually selected current Classroom band suppresses only the Classroom automatic marker and anchors a continuous projection without changing earlier source times or Street Live. Street has no manual runtime. Main Stage retains its independent time-based indicator.
- Main Stage: Day 2 final running order with exact intervals, eight clean editorial cards, A-H artwork softly masked along card edges, animated Aya-inspired threads, automatic long-name sizing, responsive four-column/two-column layouts, whole-card member dialogs, and a scheduled-card indicator with progress treatment.
- Admin: email/password login in configured mode, Classroom-only live control, select then confirm any current band, advance to next, end, pause/resume, ±1/±3/±5 and exact-minute adjustment, confirmed runtime reset, one-operation undo, last operator and history. A separate warning-gated reorder tab can assign bands to existing public timetable slots by day and venue; it confirms again before save, snapshots the prior full schedule, and rejects stale schedule writes.
- Firebase: Auth sign-in; existing separate RTDB listeners for `/runtime/classroom` and `/runtime/street`; the current UI reads/writes live operations only for `/runtime/classroom`. Venue-level transaction checks provide optimistic concurrency for that prototype flow.
- Without Firebase configuration: **demo actions stay in this browser only**, not multi-user sync.
- Hosting: deployed and verified at <https://harmoq2026kyudaisai.web.app>.

## Current data snapshot
- 247 bundled rows: 214 performances and 33 merged breaks.
- Performance counts: Day 1 classroom 75, Day 2 classroom 50, Day 1 street 50, Day 2 street 39.
- Human approval of the final imported classroom/street timetable was recorded on 2026-10-31 JST. The public page has no provisional warning or `仮 / DRAFT` badge.

## Not implemented or not verified
- No free-form schedule editor for changing slot times, band fields, or adding/removing entries; no drag-and-drop or CSV importer. The reorder tool only reassigns existing bands to existing slots with accessible up/down controls.
- No dedicated fullscreen display route or robust offline/stale-status indicator.
- No production-grade server-side authorization or server-validated action logic. Client controls plus basic database rules are NOT sufficient for strong operational guarantees.
- No recorded two-operator production acceptance test, complete human verification of imported timetable rows, or recorded audience permission to publish all member names.
- No end-to-end automated test suite.
- The public timetable uses one shared displayed-time grid. Classroom rows include its runtime offset; Street rows always retain published times and never display live/current/next runtime markers.
- A display-only Main Stage QA mapping runs on 2026-10-29 from 16:00 to 23:00 JST, advancing one card every 10 seconds. It automatically becomes inactive at 23:00 and never mutates schedule/runtime data.
- A Classroom QA mapping runs on 2026-10-29 from 17:10 to 23:00 JST, mapping that start to Day 1 09:05 and advancing one virtual minute per real minute. Clock-only state is scheduled, but manually confirmed runtime always overrides it. Admin starts calculate offsets against the mapped clock.
- The legacy schedule publish button overwrites `/schedule` and does not reset runtime; must validate referential consistency before production. The reorder/restore path is safer because it writes a backup and checks the complete base snapshot, but authorization and semantic validation still run primarily in the browser.
- Do not call this product production-ready without fulfilling acceptance criteria in `07_DELIVERY_AND_TESTING.md`.

## Run locally
From repository root: `python3 -m http.server 8080` and visit `http://localhost:8080/` or `http://localhost:8080/#/admin`.

## Documentation snapshot
This status was reconciled with the final approved source PDFs on 2026-10-31 JST. Inspect the current source before later modifications and keep these documents synchronized with behavior changes.
