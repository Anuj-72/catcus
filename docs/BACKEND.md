# CATCUS backend

The backend is a private Django/DRF service backed by PostgreSQL. Next.js Server Actions are the browser-facing BFF: they call this API server-to-server and store the session and CSRF cookies as their own HttpOnly cookies. There is no JWT and no public API route.

## Run it

First time only:

```bash
cd frontend
npm install
cp ../backend/.env.example ../backend/.env   # set DJANGO_SECRET_KEY
npm run backend:setup                        # creates backend/.venv and installs dependencies
```

Start the database, migrate, seed and run both servers:

```bash
cd frontend && npm run up
```

`npm run up` starts PostgreSQL through Docker Compose, runs Django migrations and `seed_demo`, then runs `next dev` on `127.0.0.1:3000` and `manage.py runserver` on `127.0.0.1:8000` under `concurrently`. Ctrl+C stops both servers; PostgreSQL keeps running.

| Script | Effect |
|---|---|
| `npm run up` | Database + migrations + seed + frontend + backend |
| `npm run db:up` | Start PostgreSQL only |
| `npm run db:down` | Stop PostgreSQL, keep the data volume |
| `npm run db:reset` | Delete the volume and start an empty PostgreSQL |
| `npm run backend:setup` | Create the venv and install the backend |
| `npm run backend:migrate` | Run Django migrations and `seed_demo` |
| `npm run backend:dev` | Django only |
| `npm run backend:test` | Django test suite |

Manual backend run:

```bash
cd backend
.venv/bin/python manage.py migrate
.venv/bin/python manage.py seed_demo
.venv/bin/python manage.py runserver 127.0.0.1:8000
```

`BACKEND_URL` selects the API base URL for the BFF (`http://127.0.0.1:8000` by default).

## API

| Method | Path | Result |
|---|---|---|
| `GET` | `/api/health` | `200 {"status":"ok"}`, or `503 {"status":"unavailable"}` when PostgreSQL is unreachable |
| `GET` | `/api/auth/csrf` | `200 {"csrf_token":"..."}` and the CSRF cookie |
| `POST` | `/api/auth/register` | `201 User`; `409 {"detail":"email_taken"}` |
| `POST` | `/api/auth/login` | `200 User`; `401 {"detail":"invalid_credentials"}` |
| `GET` | `/api/auth/me` | `200 User`; `401 {"detail":"invalid_token"}` |
| `POST` | `/api/auth/logout` | `204`; `401` without a session |

Registration accepts `full_name`, `email` and `password` (8–128 characters), stores the email lower-case and hashes the password with Argon2id. Login rejects inactive accounts with the same `invalid_credentials` response. The `User` response is `{id, email, full_name, created_at}`.

Project and membership endpoints live under `/api/projects`, Task Request endpoints under `/api/projects/{id}/task-requests` and `/api/task-requests`, task endpoints under `/api/projects/{id}/tasks`, `/api/tasks` and `/api/checkpoints`; the full contract is in [`API_SPECIFICATION.md`](API_SPECIFICATION.md) §4.1–§4.4.

## Sessions and CSRF

- Django database-backed sessions (`django.contrib.sessions.backends.db`).
- `sessionid` and `csrftoken` are `HttpOnly`, `SameSite=Lax`, and `Secure` when `DJANGO_DEBUG=0`.
- Expiry is fixed at login: 7 days by default, 30 days with `remember: true`. No sliding expiry.
- Login rotates the CSRF token; the BFF stores the rotated value.
- Unsafe requests require `X-CSRFToken` and `Origin`. The BFF sets `Origin` to the API origin because Django requires it on HTTPS behind Vercel's TLS termination.
- `SECURE_PROXY_SSL_HEADER` makes Django treat the forwarded request as HTTPS.
- Unauthenticated API requests return `401` through `SessionAuthentication401`, not DRF's default `403`.

## Database

- PostgreSQL 15 in Docker; the local database is `catcus_django`.
- Django migrations are the only schema authority. The application never creates tables outside them.
- `DATABASE_URL` points at the pooled Neon endpoint in production; `DATABASE_URL_UNPOOLED` is used for migrations.
- Implemented tables: `users` (UUID primary key, lower-case unique email), `projects`, `project_memberships`, `tasks` (with the unique `source_tr_id` link), `task_comments`, `task_requests`, `task_request_comments`, `checkpoints`, `django_session`, and Django's auth/permission tables.
- The prototype `catcus` database and its token tables are untouched and unused.

`DB_CONN_MAX_AGE` (default `0`) controls connection reuse. It stays at zero because serverless instances are short-lived; set it higher only for a long-running process.

## Settings

Loaded from the process environment; `backend/.env` is read when present.

| Variable | Default | Purpose |
|---|---|---|
| `DJANGO_SECRET_KEY` | none | Required; Django refuses to start without it |
| `DJANGO_DEBUG` | `1` | `0` in production; enables `Secure` cookies |
| `DJANGO_ALLOWED_HOSTS` | `127.0.0.1,localhost` | Comma-separated hosts |
| `DATABASE_URL` | none | Required unless an unconfigured Vercel preview |
| `DATABASE_URL_UNPOOLED` | none | Direct endpoint for the deploy migration runner |
| `SESSION_COOKIE_AGE` | `604800` | Default session lifetime in seconds |
| `REMEMBER_SESSION_AGE` | `2592000` | Remember Me lifetime in seconds |
| `SEED_DEMO` | unset | Seeds the demo account during deploy when truthy |
| `DB_CONN_MAX_AGE` | `0` | Connection reuse in seconds |

On Vercel, `ALLOWED_HOSTS` also accepts `VERCEL_URL` and `.services.vercel-infra.com`, and CSRF trusted origins are built from `VERCEL_PROJECT_PRODUCTION_URL`, `VERCEL_URL`, `VERCEL_BRANCH_URL` and `CSRF_TRUSTED_ORIGINS`.

## Deployment

The backend is the private `api` service in Vercel Services, entrypoint `config.wsgi:application`. Its build hook runs `python -m scripts.deploy_setup`, which:

1. Uses `DATABASE_URL_UNPOOLED`.
2. Takes a PostgreSQL advisory lock so concurrent builds cannot migrate at once.
3. Runs `migrate`.
4. Runs `seed_demo` only when `SEED_DEMO` is set.

Unconfigured preview deployments skip database setup and build the UI with an in-memory SQLite fallback; preview authentication is unavailable until Preview-scoped credentials are added. See [`DEPLOYMENT.md`](DEPLOYMENT.md).

## Tests

```bash
cd backend
.venv/bin/python manage.py test --noinput
```

Tests create the schema from migrations and cover registration, email normalisation and duplicate rejection, password hashing, validation, inactive users, login success and failure, CSRF, `/api/auth/me`, logout, unauthenticated `401` behaviour, project and membership permissions, Task Request permissions and transitions, threaded TR comments, resubmission, atomic TR acceptance, task transitions, checkpoint limits and permissions, task comments, member removal and cascade deletion.

## Demo account

`manage.py seed_demo` inserts `andrewmartin@catcus.com` / `Password@12` if missing. It is idempotent and never re-hashes an existing account. Production must not set `SEED_DEMO`.