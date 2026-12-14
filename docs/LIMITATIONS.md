# Current limitations

CATCUS currently implements the Figma homepage and the authentication surface: signup, login, session-backed dashboard entry and logout work end to end against PostgreSQL and are deployed on Vercel Services + Neon. Project, membership, Task Request, task and checkpoint features are implemented in the backend but are not yet surfaced in the frontend. This document records what the system does not do yet.

## Authentication and security

- No rate limiting, lockout or backoff on registration or login. Credentials can be brute-forced.
- Password policy is only the 8–128 character bound. No common-password or breached-password screening.
- No MFA, email verification or password reset.
- No OAuth. The Google and GitHub buttons are intentional no-ops.
- No session inventory, per-device listing, logout-all or global invalidation.
- No security-header policy (CSP, HSTS, frame protection) beyond framework defaults.
- `DJANGO_SECRET_KEY` is a single shared secret. Rotation invalidates every session; there is no key ID or overlap window.
- CSRF is implemented between Next.js and Django and on Server Actions, but a future cookie-authenticated Route Handler that mutates data must add its own origin check.

## Sessions

- Session lifetime is fixed at login: 7 days by default, 30 days with Remember Me. Active use does not extend it.
- Expired `django_session` rows are removed only by Django's `clearsessions` command. No scheduled cleanup job exists.
- There is no refresh token, so a session cannot be extended without signing in again.
- Inactive accounts are rejected on the next `/api/auth/me` call; there is no push invalidation.

## Operations and deployment

- Production uses Vercel Services with Neon and is verified. Preview deployments build with an in-memory SQLite fallback and cannot authenticate, because they receive no Production-scoped credentials.
- Secrets live in Vercel environment variables. There is no dedicated secret manager, rotation procedure or expiry.
- The build hook migrates the database before a deployment serves traffic, but a rollback reverts code only. An older deployment can run against a newer schema, so migrations must stay additive.
- No backups, retention policy or restore rehearsal. Neon's free plan offers a single manual snapshot.
- No structured logging, metrics, tracing or alerting. Secrets and session identifiers are not logged, but auth events are not captured either. Vercel Hobby retains one hour of runtime logs.
- `/api/health` checks PostgreSQL, so liveness and readiness are not separated. It is not reachable from the browser because the Django service has no public route.
- Local development stays HTTP on loopback. TLS terminates at Vercel, and cookies are `Secure` only when `DJANGO_DEBUG=0`.
- PostgreSQL is pinned to 15.12 in local Compose because pulling 17 failed in this environment.
- `DB_CONN_MAX_AGE` stays at zero for serverless; no connection-pool tuning has been measured under load.

## Resilience and error handling

- A PostgreSQL outage makes `/api/health` return 503, but auth routes do not map database failures to a designed 503 response.
- A Django outage shows the designed form-level login/signup failure; other backend failures surface as generic form errors.
- Functional checks require PostgreSQL and Django. The frontend alone (`cd frontend && npm run dev`) is not enough.

## Product scope

- Projects, project membership, Task Requests, tasks, comments and checkpoints are implemented in the backend. The frontend still renders the dashboard's demo data instead of this persisted data; its target behaviour is in [`SRS.md`](SRS.md).
- No account settings, profile editing or account deletion.
- No admin or user-management UI.
- The Terms & Conditions link is `href="#"`; there is no destination.
- **Nothing on the dashboard has a destination, deliberately, so the demo can be clicked through without dead ends.** The five sidebar rows (Overview, Projects, Access keys, Activity, Settings), "New project", "Review access", "View all projects" and "View all activity" are drawn and styled but inert. There are no `/projects`, `/access-keys`, `/activity` or `/settings` routes behind them.
- **Every figure on the dashboard is the frame's own demo content**, not data. The 06 / 12 / 00 metrics, the three projects, the three activity entries and their timestamps are constants in the frontend, because the backend has no project, access-key or activity endpoints. The only live values are the signed-in user's name, email and initials.
- Access keys, activity feed, real-time collaboration, chat, attachments, billing, notifications, invitations, due dates and priorities are out of v1 scope.

## Verification limits

- Backend coverage is the Django test suite. There are no frontend unit or component tests; frontend confidence comes from ESLint, TypeScript, `next build` and the Playwright scripts.
- Geometry, responsive and visual checks depend on their reference assets and viewport setup; they are regression checks, not a guarantee across browsers.
- The 31-check functional script exercises the deployed authentication flow; a passing run does not cover project or task behaviour, which the frontend does not surface yet.

## Before exposing this to real users

At minimum: rate limiting, a stronger password policy, secret management and rotation, backups with a restore rehearsal, session and log retention, and structured auth logging with alerts.