# HarmoQ Kyudai Festival

A deployed Japanese-first / English-secondary timetable and manually confirmed live-status site for Kyudai Sai 2026.

The public timetable is mainly for performing band members to check when and where their bands are scheduled across Classroom and Street Live. Other festival visitors can use it too.

- Festival dates: 2026-10-31 and 2026-11-01, Japan time.
- Public site: <https://harmoq2026kyudaisai.web.app>
- Beginner-friendly handover guide for the next student team: [docs/11_JUNIOR_HANDOVER.md](docs/11_JUNIOR_HANDOVER.md).
- Classroom Live uses manually confirmed live control; Street Live has a schedule-only automatic indicator with no manual control or delay adjustment.
- Separate Main Stage display: Day 2, 09:30–11:00.

## Current public experience

- Two fixed festival-day tabs; no calendar UI.
- Shared two-column Classroom/Street timetable; Classroom uses adjusted five-minute tracks while Street keeps its published times.
- Compact search mode removes timetable gaps and places every matching band/member result consecutively; the search field includes a one-tap clear control.
- 214 imported performances and 33 merged `休憩` intervals.
- Band/member search, Japanese/English switch, automatic past-row collapsing, and mobile member dialogs.
- Manual live status and delay controls remain Classroom-only. The current JST schedule window automatically receives a yellow `予定時刻 / Scheduled now` marker in both Classroom and Street timetable columns. This is scheduled information, not proof of actual performance. A manual Classroom band overrides its automatic marker; Street has no manual control. Main Stage retains its own time-based card indicator.
- Before Day 1, one shared countdown points to the earliest upcoming scheduled performance. During and after festival dates, separate venue cards remain visible.
- Sparse animated Aya-inspired thread field over warm paper styling, with reduced-motion support.

The classroom/street timetable imported from the final `1031` PDFs was human-approved on 2026-10-31 JST and is presented without a provisional label.

## Main Stage

The hero contains a separate final Main Stage program for 2026-11-01:

| No. | Band | Time |
| ---: | --- | --- |
| 01 | TMYS OF CHICKEN | 09:31–09:41 |
| 02 | 猫も杓子も | 09:42–09:52 |
| 03 | 煌 | 09:53–10:03 |
| 04 | 絶唱のアポロン | 10:04–10:14 |
| 05 | MujaQue | 10:15–10:25 |
| 06 | Safari300 | 10:26–10:36 |
| 07 | ジェニー・ザ・ジギー | 10:37–10:47 |
| 08 | Veldiva | 10:48–10:58 |

The high-contrast header date panel shows `2日目　11月1日` in Japanese or `DAY 02 · NOV 01` in English, with `09:30–11:00` prominently separated from the moving background. The interval includes opening, one-minute changeovers, and closing. These cards are independent of `data/schedule.json` and the Classroom/Street live-control system.

The current card design uses warm ivory editorial surfaces, fine borders, subtle corner linework, and A-H WebP artwork softly masked into the lower edge. Desktop uses four columns; mobile uses a centered two-column grid. Each whole card is an accessible dialog trigger for the matching imported member list; there is no separate visible member button on Main Stage cards. The scheduled Main Stage card receives a gold/vermillion highlight, progress line, and an explicitly scheduled (not confirmed-live) label.

For visual QA only, `2026-10-29 16:00–23:00 JST` maps the first Main Stage card to 16:00 and advances the highlighted card every 10 seconds. This is display-only, does not write Firebase or alter the published program, and expires automatically at 23:00 JST.

A second Classroom QA mapping ran `2026-10-29 17:10–23:00 JST`: 17:10 mapped to Day 1 09:05 and the virtual Classroom clock then advanced normally. It affected test calculations but no longer creates a public timetable-row indicator. Starting a band during that test calculated its offset from the mapped clock. The mapping expired automatically at 23:00.

## Staff operations

The `#/admin` route provides:

- Firebase Email/Password login for configured deployments.
- Classroom-only live operations; Street Live has no live-operation selector or time-adjustment controls.
- A confirmed Classroom reset action returns runtime to `idle`, clears the current band/actual start, and sets the offset to zero without changing published source rows or order.
- Current and next band display.
- Select a band, then explicitly confirm it as current.
- Change to the next band.
- Pause, resume, or end the venue state.
- ±1, ±3, and ±5 minute adjustments plus an exact -60 to +180 minute offset.
- Nearest-five-minute estimate recalculation when a selected band is started.
- Confirmation before writes, one-operation undo, last operator, and action history.
- Venue-level optimistic concurrency using Realtime Database transactions and revisions.

The separate `#/admin/reorder` route is warning-gated. It can move bands between existing slots for one day and venue, backs up the full current schedule before saving, and rejects a stale editor. It cannot add/remove events or freely edit times and band metadata.

## Important security status

This is a deployed operational prototype, not a production-hardened privileged system.

- Authorized client writes require Firebase Authentication and `/admins/<UID> = true`.
- Browser transactions reject stale revisions, but action meaning is still decided by client code.
- There is no trusted server-side action layer, granular operator/editor/owner role separation, or complete production audit system.
- Do not place service-account keys, private keys, passwords, or admin tokens in this repository.
- The Firebase Web App values in `src/firebase-config.js` are public client identifiers; access control comes from Authentication and database rules.

Before festival operations, complete two-operator testing, unauthorized-write tests, network-loss testing, schedule review, and member-name publication approval.

## Run locally

From the repository root:

```powershell
python -m http.server 8080
```

Open:

- Public: <http://localhost:8080/>
- Staff: <http://localhost:8080/#/admin>
- Reorder: <http://localhost:8080/#/admin/reorder>

Do not open `index.html` directly as a file URL because the app fetches JSON and ES modules.

## Firebase setup and deployment

The configured project is `harmoq2026kyudaisai`.

1. Enable Firebase Authentication Email/Password.
2. Create staff accounts in Firebase Authentication.
3. Add authorized UIDs at `/admins/<UID> = true` using an appropriate owner/admin context.
4. Review `database.rules.json`.
5. Deploy rules when intended:

   ```powershell
   firebase deploy --only database --project harmoq2026kyudaisai
   ```

6. Deploy Hosting:

   ```powershell
   firebase deploy --only hosting --project harmoq2026kyudaisai
   ```

7. Verify <https://harmoq2026kyudaisai.web.app> and test from at least two staff sessions.

Hosting sends no-store/revalidation headers for HTML, JavaScript, CSS, JSON, and SVG. The large maple, sky, and beige decorative PNGs use a seven-day immutable cache. Main Stage WebP URLs carry asset revision query strings.

## Schedule data

`data/schedule.json` is generated from:

- `src/教室本タイスケ1031.pdf` — final approved Classroom Live source supplied on 2026-10-31
- `src/ストライ本タイスケ1031.pdf` — final approved Street Live source supplied on 2026-10-31

`data/教室本タイスケ.pdf` is the superseded classroom source and is retained only for comparison.

The importer is `import_official_schedule.py`. Each performance row includes `id`, `day`, `venue`, `start`, `end`, `band`, and `members`. Break rows add `"type": "break"`, use `休憩`, and have no members.

The legacy admin publish action replaces `/schedule` and does not reset runtime. Review referential consistency before using it. The fixed-slot reorder/restore path creates a backup first, but it still relies on client-side semantic validation.

## Project structure

- `index.html` — static application shell and asset versions
- `src/app.js` — public views, Main Stage, timetable logic, dialogs, routes, and admin UI
- `src/styles.css` — responsive visual system and animation
- `src/store.js` — Firebase/demo state, listeners, transactions, backups, and runtime transitions
- `src/firebase-config.js` — Firebase Web App client configuration
- `data/schedule.json` — bundled, human-approved fallback schedule
- `src/教室本タイスケ1031.pdf` — final approved Classroom Live source PDF
- `src/ストライ本タイスケ1031.pdf` — final approved Street Live source PDF
- `data/ストライ本タイスケ.pdf` — superseded Street Live source retained for comparison
- `data/教室本タイスケ.pdf` — superseded classroom source retained for comparison
- `assets/stageBandCards/` — A-H PNG sources and optimized WebP derivatives
- `database.rules.json` — Realtime Database access rules
- `firebase.json`, `.firebaserc` — deployment configuration
- `docs/` — project, design, architecture, security, workflow, and behavior references

## Remaining priorities

1. Preserve the recorded approval of the final 2026-10-31 classroom/street schedule and re-review any later import.
2. Confirm permission to expose member names.
3. Run and document two-account, stale-write, unauthorized-write, and network-failure tests.
4. Move privileged runtime/schedule actions behind trusted server-side validation.
5. Add robust offline/stale-state reporting and an operator runbook.
6. Add automated unit, integration, accessibility, and end-to-end tests.
