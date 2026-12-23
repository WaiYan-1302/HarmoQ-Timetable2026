# Design System — Maple Sky × Music Festival

## Visual direction
The public hero uses the warm paper texture in `assets/backgorundBeige.png` and an SVG 「綾」-inspired woven composition. It uses closely spaced filament bundles around broad indigo and terracotta ribbons, with fine gold bundles layered across them. The bundles move slowly over the plain paper texture; no crossing diamond grid is rendered. The public timetable continues this visual language with a sparse, low-opacity SVG thread field behind the solid beige page background. It is one full-page field, not a repeated foreground layer, and drifts slowly; the white timetable surfaces remain above it. The Main Stage display fills the hero with a typographic heading and eight numbered editorial schedule cards. Cards use warm ivory surfaces, fine borders, restrained shadows, and subtle concentric corner linework. Their corresponding `A.png` through `H.png` source patterns from `assets/stageBandCards/` are cropped and softly masked into the lower edge instead of filling the entire surface; optimized WebP derivatives are served to browsers. Centered band names are followed by a smaller full performance interval below, while thread movement remains behind the timetable content.

Main Stage names are automatically classified as normal, long, or extra-long by their approximate display width. Global size tokens and the clearly marked per-card manual overrides are in `src/styles.css` under `--mainstage-name-size*` and `MANUAL MAIN-STAGE NAME SIZES`.

## Concept palette (design targets, not proof of existing CSS tokens)
- sky `#A9D9EB`
- warm cream `#FFF8E9`
- maple orange `#E7784A`
- plum `#59436F`
- dark ink `#262D37`
Avoid using color as the only signal for state. Venue colors should be distinguishable and consistently labeled with text.

Hero weave palette: warm ivory `#FBF7F0`, indigo `#244963`, terracotta `#C15E46`, muted gold `#CAA46D`, charcoal `#202832`.

## Typography
- Primary interface: readable Japanese sans (e.g. Noto Sans JP / Zen Kaku Gothic New).
- Dates and English display headlines may be bolder/more expressive, but Japanese labels remain legible.
- Ensure long Japanese band names and names in Latin/Thai/etc. wrap or truncate safely; never silently transliterate names.
- 24-hour time and clear explicit `予定`, `予想`, `実績` distinctions.

## Responsive behavior
- Phone first (staff will likely use phones at a noisy crowded festival).
- Visitor view: day switch + two compact venue status cards + search + aligned two-column timetable. Before Day 1, the status area becomes one shared schedule countdown.
- Desktop: two-venue comparison allowed, but don't replicate unfiltered spreadsheet columns.
- Admin: main action controls remain above the fold on narrow screens; never require horizontal scrolling for critical controls.
- Buttons should have generous tap targets and distinct destructive/scheduling actions.

## Internationalization
- Primary `ja`, optional `en`; persist user preference locally.
- Translate actionable copy, states, alerts, errors, venue labels, date formatting. Retain band names and performer spelling from source.
- Japanese first in visual priority; avoid rendering every full label in both languages simultaneously except small informative microcopy where needed.
- Ensure source strings don't appear unescaped in HTML; reuse current escaping helpers.

## Content hierarchy
1. Current/next confirmed status (or explicit unconfirmed status)
2. Time and venue
3. Band name
4. Member details and secondary metadata on demand

## Accessibility
Semantic controls, visible keyboard focus, text contrast, screen-reader labels, no motion-only state communication; respect reduced motion. Avoid live-region announcements on every timestamp tick.

The woven SVG is decorative and non-interactive. Its SMIL path animation is paused for `prefers-reduced-motion`, while the hero is outside the viewport, and while the document is hidden. The initial SVG paths form the complete static fallback.
