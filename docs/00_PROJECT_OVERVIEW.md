# HarmoQ LIVE — Project Brief

## Purpose
A Japanese-first bilingual (日本語 / English) public festival timetable and **manual real-time live status board** for HarmoQ performances at Kyudai Sai 2026, **2026-10-31 and 2026-11-01 (Japan time)**. This is **not** a calendar application: there are two days and two timetable venues, 教室ライブ (classroom) and ストリートライブ / ストライ (street). Only Classroom Live has manual live status and delay adjustment; Street Live is intentionally schedule-only.

## Primary audiences
1. Performing band members, who mainly use a phone to find their own band's scheduled appearances across Classroom and Street Live by band or member name, including when and where each appearance is planned. Other festival visitors can use the same public timetable.
2. Authorized volunteer staff who must control real-time stage status safely in as few taps as practical.
3. Editors who verify published schedules and repair errors before the event.

## Principles
- Japanese UI is primary; English is available using the existing switch. Preserve band names as entered.
- The public page must remain useful when real-time status has not been confirmed or connectivity fails.
- Never infer **actually performing** merely from the wall clock. A live operator must confirm.
- Keep source schedule, adjusted estimates, and actual performance status conceptually separate.
- Classroom live operations never affect the Street timetable. Authorized live operators control Classroom only; Street is schedule-only.
- Record timetable approval before removing any provisional labeling. The current final imported timetable was human-approved on 2026-10-31 JST.
- Favor large clear controls, minimal cognitive load, accessibility, and fast mobile rendering.

## Schedule sources
The current classroom/street fallback data is imported with `import_official_schedule.py`. Classroom Live uses `src/教室本タイスケ1031.pdf`; Street Live uses `src/ストライ本タイスケ1031.pdf`, both supplied and approved on 2026-10-31. The import includes explicit green `休憩` rows, and the public timetable does not display a provisional notice.

The Main Stage hero schedule is a separate, manually maintained display and is not part of `data/schedule.json` or the live-control runtime. Its final Day 2 running order and exact performance intervals are documented in `03_PUBLIC_EXPERIENCE.md` and `10_SITE_BEHAVIOR_REFERENCE.md`.

## Current deployment
- Firebase project and Hosting site: `harmoq2026kyudaisai`
- Verified public URL: <https://harmoq2026kyudaisai.web.app>
- Firebase Web App configuration, Authentication, and Realtime Database integration are enabled in the current source.

The deployed prototype is operational but not production-hardened. Browser-side transactions and database rules provide useful conflict protection; they do not replace trusted server-side validation.

## Read next
`01_REPO_AND_CURRENT_STATE.md`, `02_DESIGN_SYSTEM.md`, `03_PUBLIC_EXPERIENCE.md`, `04_ADMIN_WORKFLOW.md`, `05_DATA_CONTRACT.md`, `06_FIREBASE_SECURITY.md`, `07_DELIVERY_AND_TESTING.md`, `08_VISUAL_DESIGN.md`, `09_TECHNICAL_ARCHITECTURE.md`, and `10_SITE_BEHAVIOR_REFERENCE.md`.

