# Technical Architecture

## System summary

HarmoQ is a static, client-rendered single-page application hosted on Firebase Hosting. Firebase Authentication and Realtime Database provide the optional shared staff-control mode. When Firebase configuration is unavailable, the same interface runs in browser-local demo mode using `localStorage`.

Current Hosting URL: <https://harmoq2026kyudaisai.web.app>

```text
Visitor or staff browser
        |
        v
Firebase Hosting (HTML, CSS, JS, assets, bundled JSON)
        |
        +--> Public timetable: bundled schedule fallback + RTDB /schedule listener
        |
        +--> Staff control: Firebase Auth + RTDB runtime listeners/writes
                                      |
                                      v
                         Firebase Realtime Database
                     /schedule  /runtime/{venue}  /scheduleBackups  /admins
```

## Frontend structure

| File | Responsibility |
| --- | --- |
| `index.html` | Minimal application shell, page metadata, CSS and module entry points |
| `src/app.js` | View rendering, language switching, timetable calculations, public status, Main Stage display, dialogs, admin controls, and route handling |
| `src/styles.css` | Responsive layout, visual tokens, card treatment, background threads, animation, and accessibility motion overrides |
| `src/store.js` | Demo persistence, Firebase SDK loading, authentication, RTDB subscriptions, transactions, schedule backups, and runtime state transitions |
| `src/firebase-config.js` | Firebase Web App configuration; contains no server-admin credential |
| `data/schedule.json` | Bundled human-approved source schedule and public fallback |
| `database.rules.json` | Current prototype-level Realtime Database access policy |
| `firebase.json` | Hosting root, ignored source/docs files, cache headers, rewrites, and database rules reference |

## Routes

The application uses hash routes so it remains compatible with static hosting:

| Route | Audience | Purpose |
| --- | --- | --- |
| `#/` | Visitors | Public timetable, Main Stage display, live status, search, member dialog |
| `#/admin` | Staff | Live venue control after authentication when Firebase is configured |
| `#/admin/reorder` | Staff editors | Warning-gated fixed-slot timetable reorder interface |

All unknown Hosting paths rewrite to `index.html`; routing occurs in the browser.

## Data flow

### Schedule loading

1. The browser loads `data/schedule.json` with `cache: 'no-store'`.
2. The bundled JSON becomes the immediate fallback schedule.
3. In configured Firebase mode, the browser subscribes to `/schedule`.
4. If published schedule rows exist, they replace the fallback for rendering; otherwise the bundled approved rows remain visible.

The bundled file remains the immutable original reference for browser-side restore operations. It is not edited by the application at runtime.

### Runtime loading

Runtime is intentionally split by venue:

```text
/runtime/classroom
/runtime/street
```

The compatibility client still listens to each location separately, but the current product applies state, offsets, revisions, and live-control writes only to Classroom Live. Street Live timetable calculations deliberately ignore `/runtime/street` and always use published times.

### Time model

- Festival dates are fixed in Japan time: Day 1 is `2026-10-31`, Day 2 is `2026-11-01`.
- Time strings mean JST and are calculated with `Asia/Tokyo` formatting.
- Source `start` and `end` are preserved.
- A venue offset shifts only estimated upcoming display times.
- An explicit staff start action records an actual-start timestamp and computes an offset so the selected band's estimate aligns to the current JST time rounded to the nearest five minutes.
- Classroom and Street may each render one clock-derived `予定時刻 / Scheduled now` marker for the current JST schedule interval. Classroom's marker is suppressed by manual runtime; Street is always schedule-driven and has no runtime controls. Neither marker is live confirmation. Main Stage retains its separate display-only scheduled indicator.

## Realtime Database model

```text
/schedule
  [event rows]

/scheduleBackups/<push-id>
  createdAt
  createdBy
  label
  rows

/runtime/classroom
/runtime/street
  status: idle | playing | between | paused
  currentId
  offset
  revision
  actualStart
  lastAction
  updatedAt
  updatedBy
  history[]

/admins/<uid> = true
```

Each event uses a stable identifier, festival day, venue, original start/end, band name, and optional member list. Runtime `currentId` references an event ID.

## Write safety currently implemented

### Venue controls

The staff UI reads the current venue revision before proposing an action. `updateRuntime()` uses a Realtime Database transaction that:

1. Rejects a stale expected revision.
2. Applies the requested transition only to the selected venue.
3. Increments the revision by one.
4. Stores an action history entry and prior state for one-step undo.

This prevents two browser clients from both committing the same displayed revision. It does not provide full privileged-server semantic validation.

### Reorder and restore

The reorder flow preserves the fixed public time slots for one selected day and venue. Before it writes a reordered schedule it creates a full snapshot under `/scheduleBackups`, then runs a transaction that compares the published schedule with the editor's original base snapshot. A stale editor is rejected rather than overwriting a more recent editor.

The restore action first backs up the current schedule and then restores the bundled approved source data.

## Authentication and permissions

Configured mode dynamically loads Firebase SDK modules for App, Auth, and Realtime Database. Staff authenticate via Email/Password. Database rules permit public reads of published schedule and venue runtime, while writes require the user's UID to be explicitly marked under `/admins/<uid> = true`.

This is a prototype permission boundary, not a production-grade authority model. Browser code still decides the meaning of actions. A production deployment should move privileged mutations to trusted backend endpoints or callable functions with role checks, server timestamps, schedule/day validation, rate limits, audit logs, and stricter direct-write rules.

## Caching and assets

HTML, JavaScript, CSS, JSON, and SVG receive `no-cache, no-store, must-revalidate` headers. The maple, sky, and beige background PNGs receive a one-week immutable cache header. Main Stage browsers load optimized A-H WebP assets; their URLs include a revision query string so replaced artwork can be fetched under a new asset version.

The Main Stage schedule is intentionally stored in `MAIN_STAGE_ACTS` and rendered by `mainStageStrip()` rather than stored in `data/schedule.json`. `mainStageState()` calculates its display-only scheduled indicator. A temporary test branch is bounded by fixed JST timestamps (`2026-10-29 16:00–23:00`) and advances the card every 10 seconds; after the end timestamp, ordinary schedule-time calculation resumes automatically. It does not participate in Classroom runtime state, Street data, delay offsets, or reorder operations.

`classroomDemoState()` provides a bounded clock from `2026-10-29 17:10–23:00 JST`, mapping its start to Day 1 09:05. Clock-only calculations can create scheduled presentation but never a confirmed-live claim. Existing Classroom runtime remains authoritative: a manually confirmed current band overrides the clock, and `startChange()` calculates its offset from the mapped minute during the window. The mapping itself performs no RTDB write.

`classroomOffset()` includes a narrow test-compatibility correction for a confirmed runtime written during the earlier broken mapping: when the saved offset is exactly the clamp boundary (`±180`), the current action's `actualStart` falls inside the demo window, and a current Classroom ID exists, the displayed offset is re-derived from the mapped start minute. New start and fine-adjustment actions persist correct mapped offsets normally.

`docs/` is deliberately ignored by Firebase Hosting: documentation changes are stored in the project workspace but do not change the public web build.

## Known architecture limits

- No server-validated domain action layer.
- No verified production multi-operator acceptance test.
- No dedicated offline/stale runtime indicator or fullscreen display route.
- Imported source timetable was manually approved on 2026-10-30 JST. Any later re-import requires a new review before that approval status carries forward.
- No role separation between live operator, schedule editor, and owner.
- No supported free-form editor for adding/removing events or editing event times.

