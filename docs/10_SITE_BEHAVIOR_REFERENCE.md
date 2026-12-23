# Site Behavior Reference

## Purpose and scope

This document describes the currently implemented behavior of the HarmoQ Kyudai Festival timetable site. The imported source schedule received human approval on 2026-10-30 JST; that approval does not mean the client-side control system is production-hardened.

## Visitor experience

### Language

The interface starts in Japanese unless the browser previously selected English. The language button updates the public page immediately and stores the choice in browser storage. Band names and member spellings are not translated.

### Festival days

The public page provides exactly two day tabs:

| Day | Date | Label |
| --- | --- | --- |
| Day 1 | Saturday, 31 October 2026 | `10/31` |
| Day 2 | Sunday, 1 November 2026 | `11/01` |

There is no calendar picker. The initial selected day follows current JST on festival dates; otherwise it defaults to the appropriate available day.

### Before the festival

Before Day 1 begins, venue status is replaced by one shared countdown to the earliest displayed scheduled start across both timetables. Classroom includes its adjustment; Street retains published time. The countdown describes the next scheduled performance only; it never claims that a band is live.

### During and after festival dates

On and after the festival dates, only Classroom Live renders a status card. It can show:

| State | Meaning |
| --- | --- |
| `LIVE` | A staff member explicitly confirmed the current band. |
| Scheduled now | Idle Classroom schedule window containing the current JST minute; labeled as scheduled, never confirmed live. Street does not render it. Main Stage has a separate indicator. |
| Unconfirmed / idle | No band is confirmed as playing. |
| Between | Changeover or waiting state. |
| Paused | Staff marked an interruption. |

Classroom Live finds its next band using only the Classroom adjusted schedule and runtime offset. Street Live has an automatic scheduled-now row marker but no top current/next status, no manual runtime, and no runtime offsets.

### Timetable behavior

- Search matches band and member text for the selected day.
- Non-empty search uses a compact result grid with no timeline gaps. Results keep venue and time labels, and the trailing `×` clears the query and restores the normal aligned timetable.
- The timetable aligns Classroom adjusted entries and Street published entries on shared five-minute displayed-time tracks.
- Performances spanning multiple five-minute source tracks occupy matching vertical space.
- Explicit imported `type: "break"` rows render as muted-green `休憩` cards with their full duration and are excluded from live control, next-band calculation, countdown selection, and reordering. Ordinary gaps remain labeled as no performance scheduled.
- The two most recent past entries remain visible by default; a control reveals more past entries.
- At most one row per venue receives the clock-derived yellow `予定時刻 / Scheduled now` marker. Manual Classroom status suppresses its automatic marker. Street's marker remains schedule-only and cannot claim `LIVE`. Confirmed Classroom status remains available in the neutral top status card and jump button.
- Desktop member names appear in timetable metadata when present. On mobile, visitors use the visible member control to open a small dialog; Escape, backdrop, and close button all close it.
- The Classroom Live timetable header displays `センター2号館 · 2304教室` in Japanese and `Center 2, Classroom No.2304` in English.

## Main Stage display

The Main Stage display is a visual feature in the hero, not a row set in `data/schedule.json` and not part of staff runtime controls.

| Position | Band | Performance interval |
| ---: | --- | --- |
| 01 | TMYS OF CHICKEN | 09:31–09:41 |
| 02 | 猫も杓子も | 09:42–09:52 |
| 03 | 煌 | 09:53–10:03 |
| 04 | 絶唱のアポロン | 10:04–10:14 |
| 05 | MujaQue | 10:15–10:25 |
| 06 | Safari300 | 10:26–10:36 |
| 07 | ジェニー・ザ・ジギー | 10:37–10:47 |
| 08 | Veldiva | 10:48–10:58 |

The display frames the complete program as 09:30–11:00 on Day 2, including opening, one-minute changeovers, and closing. A high-contrast ivory panel displays `2日目　11月1日` in Japanese or `DAY 02 · NOV 01` in English, with `09:30–11:00` on a larger separate line. The clean cards use subtle A-H lower-edge artwork, small order labels, centered names, and smaller full time intervals. Desktop uses four columns; mobile uses a centered two-column grid. The scheduled card uses a gold/vermillion highlight, compact badge, and progress line without claiming confirmed live performance. Activating any whole card opens the member dialog using the matching band entry in the imported classroom/street schedule; no visible `View members` button appears on Main Stage cards.

From 2026-10-29 16:00 until 23:00 JST, a display-only QA mode maps 16:00 to card 1 and advances the highlighted card every 10 seconds. The badge reads `表示テスト / DISPLAY TEST`. At 23:00 it automatically returns to the untouched original schedule state; no Firebase or schedule write occurs.

From 2026-10-29 17:10 until 23:00 JST, a separate Classroom display test maps 17:10 to Day 1 09:05 and advances one virtual minute per real minute. The Classroom card shows the mapped interval and a display-test label. The mapped clock produces scheduled indication only when runtime is idle; a manually confirmed current band overrides it and displays as `LIVE`. Admin starts use the mapped minute for offset recalculation. At 23:00 ordinary clock behavior resumes without an automatic data write.

An already-saved test start that was incorrectly clamped to `±180` by the previous build is displayed using an offset re-derived from its recorded `actualStart` and the mapped clock. This compatibility correction applies only inside the bounded demo window and does not rewrite source schedule times.

## Staff-control workflow

### Login and venue selection

In configured mode, staff sign in with Firebase Email/Password credentials. Authorized users see Classroom Live controls only. Street Live does not appear as a live-control choice and has no delay-adjustment action. Timetable reorder remains a separate high-impact workflow and can still target either published timetable.

The Classroom reset button opens the standard confirmation modal. On acceptance it uses the current revision and existing transaction path to set idle status, clear the current band and actual start, and restore zero offset. It never rewrites source schedule times or order.

In unconfigured demo mode, controls are browser-local and do not synchronize to other users or devices.

### Start a current band

1. Select a band in the Classroom Live list.
2. Confirm the proposed action.
3. The selected band becomes the confirmed `playing` band for that venue.
4. The estimated start is rounded to the nearest five-minute JST interval.
5. Future estimates in that venue shift by the calculated offset; source times stay intact.

The same sequence is used for the convenience action that begins the next band.

### Other live actions

| Action | Result |
| --- | --- |
| Pause | Marks the selected venue paused. |
| Resume | Returns to playing when a current ID exists; otherwise idle. |
| End | Marks the venue between acts; no current band is claimed. |
| Offset adjustment | Adjusts estimated venue times within the permitted -60 to +180 minute range. |
| Undo | Restores the limited previous state recorded by the latest action. It is not a universal history rewind. |

Every action is proposed first, then confirmed. A conflicting staff update causes the older screen's transaction to fail and prompts the operator to refresh/review the latest state.

## Schedule reorder workflow

The separate `#/admin/reorder` route is intentionally warning-gated because it changes the published order.

1. Staff see a high-impact warning before the editor or login control.
2. They select one day and one venue.
3. They move bands up or down through fixed public time slots.
4. The system maintains the slot set and retains each moved band's first known original times.
5. The final confirmation saves a complete schedule backup before attempting the transaction.
6. If another editor has changed the schedule, the old editor's save is rejected.

`Restore original` follows the same backup-first rule and republishes the bundled approved schedule across all venues/days.

## Operational cautions

- Do not use an automatic schedule window as proof that a performance has started.
- Do not call the imported schedule confirmed until the timetable team has checked it against the source PDFs.
- Do not publish member names without the appropriate permission.
- Do not rely on browser transactions and database rules alone for a high-assurance live event; implement trusted server-side action validation first.
- Test two staff accounts, one account per venue, stale updates, loss of network, and restore/reorder recovery before event use.

