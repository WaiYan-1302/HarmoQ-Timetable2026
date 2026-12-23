# Codex Instructions — HarmoQ LIVE

Read these before coding:
1. `docs/00_PROJECT_OVERVIEW.md`
2. `docs/01_REPO_AND_CURRENT_STATE.md`
3. `docs/04_ADMIN_WORKFLOW.md`
4. `docs/05_DATA_CONTRACT.md`
5. `docs/06_FIREBASE_SECURITY.md`
6. `docs/07_DELIVERY_AND_TESTING.md`
Read `docs/02_DESIGN_SYSTEM.md` and `docs/03_PUBLIC_EXPERIENCE.md` for UI changes.

## Nonnegotiable constraints
- Japanese-first UI with optional English; two festival days, no calendar UI.
- Two independent venues (`classroom`, `street`) and manual live confirmation.
- Never state that a band is actually performing based on clock-only inference.
- Multiple authorized operators may act; reject stale or conflicting updates.
- Preserve original times; adjustments affect clearly-labeled estimates.
- Never present provisional PDF-imported schedule as confirmed.
- Preserve accessibility, mobile-first design, and safe HTML escaping.
- The existing realtime prototype is **not production-hardened**. Never mistake revision checks implemented in the browser for complete privileged-server validation.
- Before modifying schema, auth, permissions or hosting config, explain migration and test implications.
- Avoid destructive mass schedule publishing without explicit confirmation/backup.

When asked to implement a feature, first inspect corresponding current source and document missing pieces; then implement incrementally and test. Update knowledge docs if behavior changes. Never include private credentials in source, docs, or commits.
