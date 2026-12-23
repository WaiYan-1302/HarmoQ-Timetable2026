# Firebase Hosting, Authentication and Security

## Project context
The active Firebase project and Hosting site are `harmoq2026kyudaisai`. The verified public URL is <https://harmoq2026kyudaisai.web.app>. `src/firebase-config.js` contains the current Firebase Web App client configuration, including the regional Realtime Database URL. These browser identifiers are not service-account secrets.

## Current platform
Firebase Hosting + Auth Email/Password + Firebase Realtime Database; static frontend using browser Firebase SDK. A local browser-only demo mode is available when Firebase config is blank.

## Current rules limitations
`database.rules.json` permits public schedule and runtime reads; authorized UIDs can write schedule and venue runtime. Minimal runtime field/revision checks exist, but there is NOT full server-side authorization of the *meaning* of each change. Treat these as prototype rules, not hardened production permission boundaries.

## Recommended secure architecture
- Firebase Auth for sign-in, with explicitly provisioned operator/editor/owner roles maintained by trusted admin tools.
- Clients can read published timetable and current live states.
- All critical changes go through trusted backend endpoints/callable functions with role checks, strict action schemas, event-ID checks, day checks, revision checks, transaction-based commits, server timestamps, audit logging, and limits on offsets.
- When backend is in place, change rules to block direct browser modifications of privileged paths.
- Define owner-controlled emergency rollback, with immutable or append-only audit log where feasible.
- Never embed service-account credentials, private keys, passwords, user UID secrets, or privileged admin SDK tokens in browser code.
- Rate limit, validate input, and escape untrusted band/member names before placing into HTML.

## Admin bootstrap
README describes `/admins/<UID> = true` setup using appropriate owner/admin context. Never temporarily open all writes for convenience on a public deployment. Test unauthorized read/write paths with emulator tests before festival operations.

## Deployment
Read `README.md`. Typical CLI commands from root are `firebase login`, `firebase use harmoq2026kyudaisai`, then `firebase deploy --only database` and `firebase deploy --only hosting`. Hosting has been deployed successfully, but database-rule deployment and its exact production test status must be confirmed separately before event use.

## Resilience
Public site should show bundled/stale schedule as fallback **with truthful last-sync information**. Admin must never show success until write completion. Show disconnected state and reject/control reconnection carefully. Public status must not call stale data “LIVE NOW” without appropriate freshness acknowledgment.
