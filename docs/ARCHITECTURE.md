# System Architecture

**Status:** The target architecture for the CATCUS v1 Django/DRF application is agreed and recorded in §2–§4. The Django session-authentication port is implemented and verified in production; §2.5, §2.7 and §2.8 record the deployed behaviour. §1 is the historical baseline of the removed Next.js + FastAPI prototype; it is not the target design.

## 1. Existing CATCUS prototype (historical baseline)

The FastAPI backend and its JWT/token tables described in this section were removed in the Django port. The section is kept as history only.

### 1.1 Technology

| Layer | Technology | Prototype responsibility |
|---|---|---|
| Frontend | Next.js App Router, React, TypeScript | Public homepage, signup/login UI, protected dashboard, Server Actions, Route Handlers and route proxy. |
| Backend | Python FastAPI | Registration, login, refresh, current-user, logout and health endpoints. |
| ORM / migrations | SQLAlchemy 2.x / Alembic | Models, sessions, migrations and transaction handling. |
| Database driver | psycopg 3 | PostgreSQL connectivity. |
| Database | PostgreSQL | `users`, `refresh_tokens`, `revoked_tokens`. |
| Local orchestration | Docker Compose + npm scripts | Starts PostgreSQL, FastAPI and Next.js for development. |
| Deployment configuration | Vercel Services + Neon PostgreSQL | `vercel.json` defines a public Next.js `web` service and a private FastAPI `api` service connected through a service binding. |

### 1.2 Existing logical request flow

```mermaid
flowchart TD
    B[Browser]
    F[Next.js application / BFF]
    A[FastAPI authentication API]
    DB[(PostgreSQL)]
    B <-->|Pages, forms, HttpOnly cookies| F
    F <-->|Server-side JSON requests| A
    A <-->|SQLAlchemy ORM and transactions| DB
```

The browser does not call FastAPI directly. Next.js Server Actions call the backend, store the backend-issued access and refresh credentials in separate HttpOnly cookies, and use the access token for protected backend requests.

### 1.3 Existing frontend routes

- `/` — public static homepage.
- `/signup` — signup form; first/last name, email and password.
- `/login` — login form with Remember Me.
- `/dashboard` — protected dashboard; user identity is live, while metrics/projects/activity are static demo content.
- `/api/auth/refresh` — Next.js Route Handler that calls FastAPI to rotate tokens and update cookies.
- `/api/auth/clear-session` — clears local auth cookies when the backend rejects the session.

### 1.4 Existing backend endpoints

- `GET /health`
- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/refresh`
- `GET /auth/me`
- `POST /auth/logout`

### 1.5 Existing authentication boundary

- Signup and login are submitted through Next.js Server Actions.
- The Next.js server calls FastAPI using a server-only backend client.
- FastAPI issues a signed access JWT and a random opaque refresh token.
- The refresh token's SHA-256 hash is stored in PostgreSQL; the raw refresh token is returned to the BFF.
- Next.js stores the raw tokens in `catcus_session` and `catcus_refresh` HttpOnly cookies.
- Next.js verifies the access JWT with `jose`; FastAPI verifies it independently and checks revocation/user state for protected API requests.
- The route proxy performs local token checks and redirects to the refresh handler when the token is expired or within its configured refresh window.

### 1.6 Known prototype gaps and verification caveats

- No Project, ProjectMembership, Task or activity persistence models/APIs exist.
- Dashboard project rows, metrics and activity entries are hard-coded demo content; related buttons/navigation are inert.
- Google/GitHub login buttons are no-ops; no OAuth, email verification, password reset or MFA.
- Rate limiting, lockout/backoff and a full CSRF design are not implemented.
- The backend outage fallback can render the dashboard using locally verified token claims without confirming current revocation/user state through `/auth/me`.
- The repo's `docs/LIMITATIONS.md` says the Vercel configuration has not been deployed, while the root README describes a live deployment. The user has manually requested `https://catcus.vercel.app/dashboard` with session cookies and received dashboard HTML. This verifies that the public Next.js route responded in that test, but due to the fallback above it does not independently confirm that FastAPI's internal `/auth/me` call succeeded. Reconcile repository deployment notes with current Vercel logs and service configuration.
- The README includes seeded demo credentials. Treat the deployed demo account as public knowledge; disable/remove it before using the deployment with any sensitive or real user data.

## 2. Target architecture

### 2.1 Agreed stack

| Layer | Technology | Target responsibility |
|---|---|---|
| Frontend | Next.js App Router, React, TypeScript | Pages, layouts, forms, dashboard, reusable components and navigation. |
| Browser boundary | Next.js Server Components and Server Actions; HttpOnly cookies | Server-side reads, mutations, route gating and credential storage for the browser. |
| Backend / API | Python, Django, Django REST Framework | JSON endpoints, serializers, request validation, authentication, permissions and domain rules. |
| ORM / migrations | Django ORM, Django migrations | Models, schema authority and transaction handling. |
| Database | PostgreSQL | Users, projects, memberships, tasks, Task Requests, comments and checkpoints. |
| Session store | Django database-backed sessions | Server-side session records and expiry. |
| Cache / background services | None in v1 | No Redis, queue or background worker is required for the agreed scope. |

### 2.2 Target logical request flow

```mermaid
flowchart TD
    B[Browser]
    F[Next.js application / BFF]
    A[Django + DRF API]
    DB[(PostgreSQL)]
    ADM[Django admin, operator only]
    B <-->|Pages, forms, Server Actions, HttpOnly cookies| F
    F <-->|Server-side JSON over HTTP, private network| A
    A <-->|Django ORM and transactions| DB
    ADM <-->|Developer and operator access| A
```

The browser never connects to Django, the API port or PostgreSQL. Django is the only component that talks to the database. The Django admin is a developer/operator tool, not a product surface.

### 2.3 Trust boundary rules

1. The browser talks only to the Next.js origin. `BACKEND_URL` and the database URL are server-only and must never be exposed to browser code or rendered HTML.
2. Next.js server code is Django's only client. Django binds to a private address; no CORS configuration is required and none should be added for browser access.
3. Django is the sole authority for identity, authentication, permissions, domain rules and persisted data. Next.js route checks are UX gating only and must never be treated as authorization.
4. The Django session key and CSRF token are held as separate HttpOnly cookies on the Next.js origin. Browser JavaScript cannot read them; only server-side Next.js code reads and forwards them.
5. Passwords, password hashes, session keys, CSRF tokens and secrets are never exposed to the browser and never written to logs.
6. The API is JSON over HTTP. The Next.js server client sets `Accept: application/json`, applies a finite timeout and maps unreachable or invalid responses to designed UI states.
7. If Django is unreachable, Next.js must show a designed error state. It must not trust stale cookie claims or render protected content without Django's confirmation.
8. Django admin access is restricted to development/operations and is not part of the product's navigation or public routes.

### 2.4 Next.js to Django communication

- **Reads:** Server Components fetch through a server-only Django client and render the result. The browser receives HTML, not backend credentials.
- **Mutations:** Server Actions submit to Django through the same server-only client. The browser's form submission never carries a Django credential.
- **Route Handlers:** Used only when a feature needs a genuine HTTP endpoint on the Next.js origin (for example, a callback or a non-form interaction). No generic pass-through proxy is built by default.
- The Next.js client centralises request construction, authentication headers, CSRF headers, timeout and error mapping. Feature code does not call `fetch` against Django directly.
- Django responses and permission checks are authoritative. Next.js may shape them for presentation but must not duplicate domain rules.

### 2.5 Authentication, session and CSRF transport

**Mechanism.** The target uses Django's built-in session authentication, with the database-backed session engine. JWTs, refresh tokens, rotation and token-revocation tables are not part of the target design for v1.

**Login and signup flow.**

1. A Server Action obtains a CSRF token from Django through a server-only bootstrap request and sends it with the credential request. Only the rotated token Django returns is stored as a cookie.
2. The action submits credentials and the CSRF token (`X-CSRFToken`) to Django.
3. Django validates CSRF, authenticates the account, creates a server-side session, rotates the CSRF token and returns the session and CSRF cookies.
4. Next.js stores those values as its own HttpOnly cookies on the Next.js origin. The browser never receives or holds Django's own cookies.
5. Subsequent Server Components and Server Actions forward the session cookie to Django. Unsafe methods also send the current CSRF token in `X-CSRFToken`.
6. Django checks the session, CSRF token, user state and permissions on every protected API request.
7. Logout calls Django's logout with the session credentials. Django flushes the server-side session, and Next.js clears its cookies regardless of the backend outcome.

Registration creates a session through the same flow; it is not a separate authentication path.

**Cookie rules.**

- The session cookie and the CSRF cookie are both `HttpOnly`.
- Both are `SameSite=Lax` and `Secure` in production.
- They are scoped to the Next.js origin and read only by server-side Next.js code.
- No token is stored in `localStorage`, `sessionStorage` or a browser-readable cookie.
- Next.js must not pass Django's `Set-Cookie` headers through to the browser; it extracts the values and sets its own cookies.
- The Next.js cookie lifetime is derived from the server-side session expiry.

**Session lifetime.**

- Expiry is fixed from the login time, not extended by activity.
- Default lifetime is seven days; Remember Me selects thirty days.
- `SESSION_SAVE_EVERY_REQUEST` stays disabled so requests do not slide the expiry.
- The server-side session expiry and the Next.js cookie expiry must represent the same deadline.

**CSRF protection at both boundaries.**

- **Browser to Next.js:** Server Actions rely on Next.js origin validation. Cookies remain `SameSite=Lax`. Any future cookie-authenticated Route Handler that performs mutations must add an explicit CSRF or origin check; Server Action protection does not cover it.
- **Next.js to Django:** Django's CSRF middleware stays enabled. The BFF forwards the CSRF cookie and sends `X-CSRFToken` on unsafe requests, and updates its stored CSRF value whenever Django rotates it. It sends `Origin` set to the API's own origin on every API request because Django requires `Origin` (or `Referer`) for CSRF on HTTPS, and Vercel terminates TLS; Django accepts it because the origin matches the request host. `SECURE_PROXY_SSL_HEADER` makes Django treat the forwarded request as HTTPS.

**Identity and route gating.**

- The Next.js route gate can only check that the session cookie exists. It cannot resolve identity or permissions from the cookie.
- Every protected render resolves the current user through Django. On an unauthenticated or invalid session, Next.js clears its cookies and redirects to login.
- There is no local-claims fallback during a backend outage.

**Passwords and errors.**

- Password hashing uses Django's Argon2 hasher (Argon2id), preserving the prototype's hashing choice.
- Login failures return the same generic message for unknown email and wrong password; account existence is not revealed.
- Registration rejects duplicate emails consistently without exposing account details.

**User model.** The custom `accounts.User` model is implemented so that email is the login identifier; Django's stock model logs in by username. It uses a UUID primary key, email as a lowercased, unique `USERNAME_FIELD`, and the fields `full_name`, `is_active`, `is_staff` and `created_at`.

### 2.6 Django project and app boundaries

One Django project contains the modular-monolith apps. Each app owns its models, migrations, serializers, views, URLs and tests.

| App | Responsibility |
|---|---|
| `accounts` | Custom user model, registration, login, logout, current-user endpoint, session and CSRF integration. |
| `projects` | Project records, project membership, project-scoped roles, add/remove member, project edit and hard delete. |
| `tasks` | Tasks, Task Requests, TR comment history, checkpoints, assignment, status transitions and atomic TR acceptance. |

Add another Django app only when a distinct responsibility genuinely requires one. Do not split these three apps into separate services.

### 2.7 Migration and schema lifecycle

- Django ORM and Django migrations are the single schema authority. No application code creates or alters tables outside migrations.
- The target database was created empty. Existing CATCUS users, tokens and other rows were not migrated.
- The initial migration includes the custom user model.
- Developers apply migrations locally with `manage.py migrate`.
- Production applies migrations as a discrete deployment step **before** new application code serves traffic, through a single runner. Application processes must not run migrations on startup, where several instances could race.
- In the current deployment the runner is `python -m scripts.deploy_setup`, invoked by the Vercel backend build hook. It applies migrations under a PostgreSQL advisory lock against the unpooled Neon endpoint and seeds the demo account only when `SEED_DEMO` is set.
- Migrations should stay additive so a code rollback does not require a schema rollback.
- Test databases are created through migrations, so the schema is reproducible from an empty database.

### 2.8 Deployment and runtime topology

The agreed logical topology is:

- a public Next.js application, reachable by the browser;
- a private Django/DRF API, reachable only from the Next.js service;
- a managed PostgreSQL database, reachable only from Django;
- no public route, CORS policy or browser credential for Django.

Production runs on Vercel Services with Neon PostgreSQL; this topology is verified end to end.

- `web` is the public Next.js service and the only public route. A catch-all rewrite keeps `api` unroutable from the browser.
- `api` is the private Django service with entrypoint `config.wsgi:application`. It is reached only through the service binding that injects `BACKEND_URL` into `web`; it has no public route and no CORS policy.
- Neon supplies the pooled `DATABASE_URL` for runtime connections and the direct `DATABASE_URL_UNPOOLED` for the deploy migration step.

Required production environment variables:

- `DJANGO_SECRET_KEY` — required; the backend refuses to start without it.
- `DATABASE_URL` — pooled Neon endpoint.
- `DATABASE_URL_UNPOOLED` — direct Neon endpoint used by the deploy migration runner.
- `DJANGO_DEBUG=0` — disables debug mode and makes session and CSRF cookies `Secure`.
- No `SEED_DEMO` — the demo account must not be seeded in production.

`ALLOWED_HOSTS` must include `*.services.vercel-infra.com`, the host of the internal service binding, which the backend appends automatically when `VERCEL` is set. `CSRF_TRUSTED_ORIGINS` is built from `VERCEL_PROJECT_PRODUCTION_URL`, `VERCEL_URL` and `VERCEL_BRANCH_URL`; additional origins can be supplied through the `CSRF_TRUSTED_ORIGINS` variable.

Secrets are supplied through server-side environment variables. Database credentials, `DJANGO_SECRET_KEY` and session keys never enter browser bundles. Django admin is served only on the private `api` service, not on a public route.

Preview deployments build the UI with a SQLite fallback and cannot authenticate, because they receive no Production-scoped credentials. Preview authentication requires Preview-scoped `DATABASE_URL`, `DATABASE_URL_UNPOOLED` and `DJANGO_SECRET_KEY` pointing at a non-production database.

No Redis, session cache service, queue or background worker is introduced for v1. The database-backed session engine and PostgreSQL are sufficient for the agreed scope and volumes.

### 2.9 Responsibilities

**Frontend (Next.js).**

- Organise pages around authentication, dashboard, projects, tasks and account settings.
- Keep reusable UI components separate from page-level composition.
- Centralise Django request handling, credential forwarding, CSRF headers, timeouts and error mapping.
- Represent loading, empty, success, validation-error and server-error states.
- Treat Django responses as the source of truth for permissions and persisted data.
- Gate routes for user experience only; never enforce authorization in the UI alone.

**Backend (Django/DRF).**

- Validate input through DRF serializers.
- Apply domain rules and state transitions in backend code.
- Enforce authentication and object-level, project-scoped permissions on every protected operation.
- Use Django ORM models and migrations for persistence and transaction handling.
- Return consistent JSON responses and appropriate HTTP status codes.
- Keep authentication, permissions and data integrity independent of frontend behavior.

### 2.10 Architecture principles

1. One Django application backend as a modular monolith; no microservices and no second backend service.
2. Business rules, authentication and permissions live on the backend.
3. The browser talks only to Next.js; the BFF holds credentials and forwards them server-side.
4. Prefer simple request/response flows; no real-time, caching or background infrastructure without a concrete requirement.
5. Django migrations are the only schema authority, and the schema starts fresh.
6. Add an app, service or dependency only when a distinct responsibility requires it.

## 3. Recorded decisions

| Decision | Choice |
|---|---|
| Repository direction | Repurpose CATCUS; port the prototype's behavior into the target stack. |
| Backend structure | One Django project, modular monolith with `accounts`, `projects` and `tasks` apps. |
| Database | Fresh PostgreSQL; no prototype data migration. |
| Browser boundary | Browser to Next.js only; Next.js server to private Django/DRF. |
| Communication pattern | Server Components for reads, Server Actions for mutations; no generic proxy by default. |
| Authentication | Django session authentication, database-backed sessions. |
| Credential transport | Django session key and CSRF token held in HttpOnly cookies on the Next.js origin, forwarded only by server code. |
| CSRF | Django CSRF enabled for the BFF-to-Django hop; separate browser-to-Next.js protection via Server Actions and `SameSite`. |
| Session lifetime | Fixed from login: 7 days default, 30 days with Remember Me; no sliding expiry. |
| Not carried forward | Access/refresh JWTs, token rotation, revocation tables and local token verification. |
| Migrations | Django migrations as sole schema authority; applied as a deployment step, not on process startup. |
| Deployment | Vercel Services: public Next.js `web`, private Django `api` through a service binding, Neon PostgreSQL. Verified in production. |
| Cache / sessions infrastructure | No Redis or cache service in v1; database-backed sessions. |
| Identity and authorization | Always resolved by Django on the server; Next.js route checks are UX-only. |

## 4. Open decisions

These do not reopen the agreed boundary or stack:

1. **API contract implementation** — routes, schemas, error envelope, pagination and permissions are specified in `API_SPECIFICATION.md`; adjust only where implementation reveals a constraint.
2. **Operational details** — backups, retention, logging configuration and performance targets.
3. **Task fields beyond the agreed workflow** — due dates and priorities remain deferred.
