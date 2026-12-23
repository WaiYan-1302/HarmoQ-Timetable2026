# Visual Design Description

## Design intent

HarmoQ Kyudai Festival is a Japanese-first live music timetable with the atmosphere of autumn paper, woven cloth, and festival posters. The design should feel calm enough to read quickly in a crowded venue while still carrying a distinctive Kyudai Sai identity.

The site uses a layered visual hierarchy:

1. Timetable and confirmed live information are the primary reading layer.
2. Venue, time, and band name are the primary data within each card.
3. Paper texture, woven threads, concentric linework, and card artwork are decorative layers only.

Decorative artwork must never hide, reduce contrast for, or be mistaken for live status.

## Palette

| Role | Colour | Use |
| --- | --- | --- |
| Paper | `#FBF7F0` / warm beige texture | Public-page and hero ground |
| Indigo | `#244963` | Woven ribbon, Main Stage accent, dark contrast |
| Terracotta | `#C15E46` | Woven ribbon, maple-like accent |
| Muted gold | `#CAA46D` | Fine thread lines, dividers, warm schedule accent |
| Ink | `#202832` | Primary readable text |
| Scheduled indicators | yellow/gold family | Classroom and Street `予定時刻 / Scheduled now` rows plus the independent Main Stage indicator |

The two venues must always be named in text. Colour is supplementary, not the only way to distinguish them.

## Public-page composition

### Navigation

The top bar presents the `HarmoQ Kyudai Festival` brand, a Japanese/English switch, and the staff entrance. Japanese is the default display language; the language control re-renders the public content in the selected language.

### Hero and Main Stage display

The hero uses `assets/backgorundBeige.png` as a warm paper texture. A decorative SVG weave places indigo and terracotta ribbons with fine gold filament strands behind the hero content. It contains no diamond-grid pattern.

The Main Stage display sits above the weave and consists of eight numbered editorial cards. Its heading is `メインステージ` in Japanese mode and `MAIN STAGE` in English mode. The date and program hours sit in a bordered, nearly opaque ivory panel so the animated threads cannot interfere with legibility. Japanese uses `2日目　11月1日`; English uses `DAY 02 · NOV 01`; `09:30–11:00` is the largest line in the panel. Each complete card is a keyboard-focusable member-dialog trigger, with no separate visible member button. The display is fixed to Day 2 (`2026-11-01`) and uses the supplied final running order:

1. TMYS OF CHICKEN — 09:31–09:41
2. 猫も杓子も — 09:42–09:52
3. 煌 — 09:53–10:03
4. 絶唱のアポロン — 10:04–10:14
5. MujaQue — 10:15–10:25
6. Safari300 — 10:26–10:36
7. ジェニー・ザ・ジギー — 10:37–10:47
8. Veldiva — 10:48–10:58

The header frames the full stage program as 09:30–11:00, including opening, one-minute changeovers, and closing. The scheduled card receives a refined gold/vermillion outline and shadow, compact dot badge, and bottom progress line. It is labeled as scheduled progress rather than confirmed live. During the temporary 2026-10-29 visual test, the badge explicitly says `表示テスト / DISPLAY TEST`. This display does not alter the classroom or street source timetable and is not controlled from the live-operation panel.

The card treatment follows a clean Japanese editorial-poster direction:

- Warm ivory surfaces with fine neutral borders and restrained shadows.
- Slightly taller `1.48:1` landscape proportions for more breathing room.
- Small order numbers and rules in alternating terracotta, indigo, and muted-gold accents.
- Subtle concentric linework in the upper corner.
- Each card maps to its corresponding A-H artwork in `assets/stageBandCards/`, but the optimized WebP is softly masked and cropped into the lower edge rather than covering the entire card.
- The band name stays centered, with the smaller full performance interval beneath it.
- Japanese-script names use the Japanese UI font at weight 800. Approximate-width classes and per-card CSS variables reduce long names safely without clipping.

On desktop, cards appear in four columns. On narrow screens, they form two columns in a centered grid set to 70% width so the hero retains open space while all names and time ranges remain visible.

### Full timetable background

Below the hero, the public area uses a solid warm beige background. `assets/scheduleThreads.svg` supplies a sparse full-page Aya-inspired thread field behind the timetable content. It contains a small number of indigo, terracotta, and gold thread bundles, rather than a dense repeating mesh. The vector field scales over the full page height, which keeps it visually continuous during a long scroll.

The thread field drifts very slowly (42 seconds per direction) and has lower opacity on mobile. Schedule cards, tabs, controls, and text are layered above it on opaque or readable surfaces. The animation is disabled for `prefers-reduced-motion` users.

### Live status and timetable

The two venue status cards are the high-priority operational area during festival dates. Confirmed current performers use an explicit `LIVE` label. If staff have not confirmed a band, the UI says that status is unconfirmed; it does not infer a live performance from the clock.

The timetable uses a two-column shared time grid:

- Classroom Live and Street Live occupy independent timetable columns. Only Classroom rows can receive runtime live/scheduled/next treatment; Street rows stay visually static apart from ordinary past-row handling.
- Search replaces the aligned grid with compact two-column results on desktop and one column on mobile, eliminating artificial time gaps while retaining venue and scheduled time labels. A circular `×` sits at the trailing edge of the search field when text is present.
- The Classroom Live header carries a compact bilingual location line: `センター2号館 · 2304教室` or `Center 2, Classroom No.2304`.
- Identical adjusted start times align on the same horizontal track.
- A missing performance in one column is rendered as a neutral `No performance scheduled` gap, not silently assumed to be an official break.
- Earlier entries are normally collapsed to the two most recent past performances; visitors can reveal more.
- Mobile hides dense member lists and exposes a member-dialog control instead.

## Typography and readability

The interface favours readable Japanese sans-serif text. Main Stage Latin names use an editorial serif treatment to echo a printed event poster; Japanese-script names use the bold Japanese UI face. Numeric time uses tabular figures for stable alignment. Long Main Stage names use safe wrapping plus controlled responsive size classes; dense timetable names use safe wrapping. Text is never silently truncated.

Text, badges, focus outlines, and state labels retain sufficient contrast over textured surfaces. The decorative SVGs are marked non-interactive and do not become a keyboard stop.

## Motion rules

- Hero weave: subtle SVG path motion; paused when the hero is out of view, the document is hidden, or reduced motion is requested.
- Schedule weave: sparse background drift only; disabled for reduced motion.
- Motion must not encode a schedule state, a venue state, or a live confirmation.

