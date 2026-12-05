# Prototype limitations

CATCUS is a functional prototype of the Figma homepage and auth screens. The
signup, login, session, dashboard and logout flows work end to end against PostgreSQL,
and it is deployable to Vercel as described in [`DEPLOYMENT.md`](DEPLOYMENT.md),
but it is not hardened for production. The gaps below are deliberate Phase 4 and
Future work.

## Authentication and security

- No rate limiting, lockout or backoff on `/auth/login`, `/auth/register` or
  repeated token failures. Credentials can be brute-forced.
- Password policy is only the 8–128 character bound. No common-password or
  breached-password screening.
- `JWT_SECRET` is a shared HS256 secret in both services. Rotation invalidates
  every session, and there is no key ID or overlap window for rotation.
- No CSRF token. The cookie is `SameSite=Lax` and auth mutations go through
  Server Actions; this is not a full CSRF design.
- No MFA, email verification or password reset.
- No OAuth. The Google and GitHub buttons are intentional no-ops.
- No session inventory, per-device listing, logout-all or global invalidation.
- No security-header policy (CSP, HSTS, frame protection) beyond Next defaults.

## Token lifecycle

- `revoked_tokens` and consumed/expired `refresh_tokens` rows are never pruned.
  They grow until a cleanup job is added.
- Refresh rotation has a fixed absolute lifetime: 7 days by default or 30 days
  with Remember Me. Active use does not extend that lifetime.
- The route proxy verifies signature, issuer, audience and expiry only.
  Access-token revocation is enforced by the dashboard's `/auth/me` call and by
  every protected API request, not by the proxy.
- If FastAPI is unreachable, the dashboard falls back to the locally verified
  unexpired token because revocation cannot be checked. Deactivation is also
  not visible until the API returns.

## Operations and deployment

- The Vercel configuration in `vercel.json` has not been deployed, so the
  deployment path is unverified. Everything below describes it as designed.
- Secrets live in Vercel environment variables. There is no dedicated secret
  manager, no rotation procedure and no expiry.
- `JWT_SECRET` rotation signs every user out, because the two services share one
  HS256 secret with no key ID or overlap window.
- The build hook migrates the database before each deployment serves traffic, but
  a rollback reverts code only. An older deployment can run against a newer
  schema, so migrations must stay additive.
- No backups, retention policy or restore rehearsal. Neon's free plan offers a
  single manual snapshot.
- The pool ceiling is 5 connections per instance, chosen for the deployment
  rather than measured under load. The pooled endpoint is not exercised locally;
  local development talks to PostgreSQL directly.
- No structured logging, metrics, tracing or alerting. Secrets and tokens are
  not logged, but auth events are not captured either. Vercel Hobby retains one
  hour of runtime logs.
- `/health` checks PostgreSQL, so liveness and readiness are not separated. It is
  also not reachable from outside, because FastAPI has no public route.
- Local development stays HTTP on loopback. TLS terminates at Vercel, and the
  session cookie is `Secure` only when `NODE_ENV=production`.
- PostgreSQL is pinned to 15.12 because pulling 17 failed in this environment.
- Python 3.14 needs plain `uvicorn`; `uvicorn[standard]` pulls `uvloop`, which
  has no matching wheel here.

## Resilience and error handling

- A PostgreSQL outage makes `/health` return 503, but auth routes do not map
  database failures to a designed 503 response.
- A FastAPI outage shows the designed form-level login/signup failure; other
  backend failures surface as generic form errors.
- Functional checks require PostgreSQL and FastAPI. The frontend alone
  (`cd frontend && npm run dev`) is not enough.

## Product scope

- No account settings, profile editing or account deletion.
- No admin or user-management UI.
- The Terms & Conditions link is `href="#"`; there is no destination.
- **Nothing on the dashboard has a destination, deliberately, so the demo can be
  clicked through without dead ends.** The five sidebar rows (Overview, Projects,
  Access keys, Activity, Settings), "New project", "Review access", "View all projects"
  and "View all activity" are drawn and styled but inert: the nav rows are `<span>`s with
  `aria-current="page"` on Overview, and the four controls are `type="button"` no-ops, as
  the OAuth buttons already are. There are no `/projects`, `/access-keys`, `/activity` or
  `/settings` routes behind them.
- **Every figure on the dashboard is the frame's own demo content**, not data. The 06 / 12
  / 00 metrics, the three projects, the three activity entries and their timestamps are
  constants in `frontend/src/lib/dashboard/data.ts`, because the backend has no project,
  access-key or activity endpoints. The only live values are the signed-in user's name,
  address and initials in the sidebar.
- All three 1× frames (login `45:234`, create account `82:673`, dashboard `144:125`) now
  have 2880×2048 Figma exports in `frontend/visual-checks/reference/`, so all three are in
  the automated visual table.

## Verification limits

- Backend coverage is pytest. There are no frontend unit or component tests;
  frontend confidence comes from ESLint, TypeScript, `next build` and the
  Playwright scripts.
- Geometry, responsive and visual checks depend on their reference assets and
  viewport setup; they are regression checks, not a guarantee across browsers.

## Before exposing this to real users

At minimum: rate limiting, a stronger password policy, TLS and secret
management, a deployment and migration process, backups with a restore
rehearsal, revoked-token pruning, and structured auth logging and alerts.