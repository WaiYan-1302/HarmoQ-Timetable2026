# Public Website — User Flow

## Primary user stories
- In seconds see who is **confirmed currently performing** in 教室 and ストライ independently.
- Quickly switch between `10/31` and `11/1` without a calendar picker.
- Find a band by band or member name and compare Classroom/Street start and end times in the aligned grid.
- While searching, show matching performances consecutively in a compact result grid without chronological empty cells; retain each result's venue and time for identification. A trailing `×` clears the search immediately.
- Distinguish original planned times from operational estimates, and understand if a venue is paused, between acts, or status is unconfirmed.
- No visitor login is required.

## Pages / navigation
Current app uses hash route `#/` for public and `#/admin` for staff. Keep public navigation compact. Optional `/display`-equivalent route is a future feature; don't claim it already exists.

The public header brand is `HarmoQ Kyudai Festival`. The beige 「綾」 woven hero contains an eight-card Main Stage display. Its heading follows the public language setting: `メインステージ` in Japanese and `MAIN STAGE` in English. A bordered ivory date panel shows `2日目　11月1日` in Japanese or `DAY 02 · NOV 01` in English, with `09:30–11:00` as the larger high-contrast line so it remains distinct from the animated background. It is fixed to Day 2, `2026-11-01`, with the final running order: TMYS OF CHICKEN 09:31–09:41; 猫も杓子も 09:42–09:52; 煌 09:53–10:03; 絶唱のアポロン 10:04–10:14; MujaQue 10:15–10:25; Safari300 10:26–10:36; ジェニー・ザ・ジギー 10:37–10:47; Veldiva 10:48–10:58. The stage program is framed as 09:30–11:00, including opening, one-minute changeovers, and closing. This display is separate from and does not modify or replace the classroom/street timetable data. On mobile, the centered Main Stage card grid is 70% of its desktop-scale width. Tapping or keyboard-activating any whole Main Stage card opens the matching imported member list; no separate member button is rendered on the card.

## NOW/NEXT behavior
Before festival Day 1, replace venue status with one shared countdown to the earliest scheduled start across both timetables. From the start of Day 1 onward, render one Classroom Live status card. Street Live has no top status card, next marker, manual control, or live claim, but its timetable row may receive the automatic `予定時刻 / Scheduled now` schedule marker. The countdown is pre-festival schedule information only. Classroom `playing` means a staff-confirmed band; `between` means no performance is currently confirmed; `paused` means interruption; `idle` means not started / unconfirmed. Include last-confirmed update time and a clearly visible stale/connection warning once implemented.

The compact current-performance cards omit the original-time and numeric-offset detail; their next-band row also omits the time. Visitors can read times in the aligned timetable, while operators retain both original and adjusted values in live control.

For an idle Classroom Live venue, `次の出演 / UP NEXT` is the first future adjusted Classroom start, never the first event of the day. Street runtime cannot influence it.

For display QA on 2026-10-29, 17:10 JST maps to Classroom Day 1 09:05 and advances in real minutes until 23:00. The Classroom card shows the mapped interval and an explicit `表示テスト / DISPLAY TEST` label. Clock mapping alone may produce only scheduled presentation; a staff-confirmed current band overrides it and may display `LIVE`.

When the current JST minute falls inside a published performance interval, the matching Classroom and Street timetable rows receive a yellow `予定時刻 / Scheduled now` marker automatically. Classroom also mirrors it in the top status card while its runtime is idle. This is schedule-based information and must not say a band is actually performing. A staff-confirmed Classroom band suppresses only the Classroom clock marker and is named `LIVE` in the otherwise neutral top status card. Street remains automatic and has no manual control. Main Stage keeps its independent time-based indicator.

## Timetable presentation

Human approval of the imported classroom/street timetable was recorded on 2026-10-30 JST. Neither the former full-width notice nor a `仮 / DRAFT` badge is shown.

When an operator has manually confirmed a current Classroom band, all earlier Classroom performances and explicit breaks on that day remain visible. Selecting an earlier current band must not remove, reorder, or retime completed rows. Its displayed time and all following rows are projected continuously while earlier rows retain their PDF times, but the timetable card itself receives no colored current/next badge or highlight. Street Live retains its normal past-row collapsing behavior.

While a Classroom band is manually confirmed as performing, the public page shows a compact fixed “出演中へ / Current band” button. Activating it clears any search filter, switches to the current band's festival day if needed, and smooth-scrolls the confirmed card to the center of the viewport. It is hidden when no band is manually confirmed as playing and respects reduced-motion preferences.
- Classroom and Street share a displayed-time row grid. Classroom may move according to its adjustment; Street always remains at published times. If only one venue has an entry at a time, the other column keeps an empty slot until the displayed schedules match again.
- By default, collapse earlier past entries and retain only the two most recent past performances. A compact control above the timetable reveals or hides the complete past schedule; search results are not collapsed.
- Green PDF rows imported with `type: "break"` are shown as `休憩` in a muted green card with their complete start/end duration. Consecutive break cells are merged. Ordinary empty or `なし` periods remain `予定なし / No performance scheduled` and are never inferred to be breaks.
- Past and future timetable entries use neutral white surfaces without completion or next badges. At most one row per venue may use the yellow `予定時刻 / Scheduled now` schedule marker. Classroom manual runtime suppresses its marker; Street is always schedule-driven.
- `次の出演` remains informational text inside the Classroom top status card. Confirmed `LIVE` text there continues to require an operator; manual confirmation suppresses the separate scheduled-time marker.
- Day tabs remain prominent above the always-visible Classroom/Street comparison grid.
- The Classroom Live column header shows `センター2号館 · 2304教室` in Japanese and `Center 2, Classroom No.2304` in English.
- Merge consecutive source PDF cells belonging to the same performance. The two venue columns share true 5-minute grid tracks, and each performance spans the number of tracks implied by its original start/end time (for example, a 10-minute performance occupies two tracks).
- Render explicit scheduled breaks as fixed timetable intervals, never as bands or live-control choices.
- On mobile, member names are hidden from dense timetable cards. A visible `メンバーを見る / View members` control opens a small accessible dialog for that band's member list; it can be closed with its close button, backdrop, or Escape key.
- When adjustments apply, label times as estimated and preserve original published source times; NEVER overwrite master times simply to simulate delay.
- The current offset UI shifts displayed estimates while retaining original times; refine estimate policies only with timetable-team approval.

## Privacy considerations
Member-name search exists because the imported source includes names. Before festival operations, confirm authorization and desired visibility; hide members or remove member search if permission is not secured.

## Public acceptance criteria
Functional on mobile; no horizontal overflow, all schedule entries searchable, no false live claims, clear distinction between venues, resilient when Firebase is unavailable, Japanese-first with complete English essentials.
