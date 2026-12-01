# CATCUS backend

FastAPI is the private auth backend, backed by PostgreSQL through a pooled SQLAlchemy engine.
Next.js Server Actions are the browser-facing BFF: signup and login call this API, then store the
backend-issued access JWT and opaque refresh token in separate HttpOnly cookies.

## Run it

First time only:

```bash
cd frontend
npm install
cp ../backend/.env.example ../backend/.env  # change POSTGRES_PASSWORD if you want
npm run backend:setup                       # creates backend/.venv and installs Python deps
```

Start the database, migrate, seed and run both servers:

```bash
cd frontend && npm run up
```

`npm run up` (from `frontend/`) runs `docker compose -f ../docker-compose.yml up -d --wait`, `alembic upgrade head`, the idempotent demo seed,
then `next dev` on `127.0.0.1:3000` and `uvicorn` on `127.0.0.1:8000` under `concurrently`.
Ctrl+C stops both servers; PostgreSQL keeps running.

Useful scripts (run from `frontend/`):

| Script | Effect |
|---|---|
| `npm run up` | Database + migrations + seed + frontend + backend |
| `npm run db:up` | Start PostgreSQL only |
| `npm run db:down` | Stop PostgreSQL, keep the data volume |
| `npm run db:reset` | Delete the volume and start an empty PostgreSQL |
| `npm run backend:setup` | Create the venv and install Python dependencies |
| `npm run backend:migrate` | Run Alembic and the demo seed |
| `npm run backend:dev` | FastAPI only, with reload |

Manual backend run (from the repository root):

```bash
cd backend
. .venv/bin/activate
alembic upgrade head
python -m scripts.seed
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

The API listens on loopback only. The browser never calls it: `frontend/src/lib/auth/backend.ts` is a
server-only client used by the Server Actions. `BACKEND_URL` selects the API base URL
(`http://127.0.0.1:8000` by default). FastAPI issues the JWT stored in the HttpOnly
`catcus_session` cookie and opaque `catcus_refresh` cookie. FastAPI validates access tokens on
protected endpoints, stores only refresh-token hashes in PostgreSQL, rotates refresh tokens once
used, and revokes refresh-token families on reuse or logout.

## API

| Method | Path | Result |
|---|---|---|
| `GET` | `/health` | `200 {"status":"ok"}`, or `503` when PostgreSQL is unreachable |
| `POST` | `/auth/register` | `201` auth response; `409 {"detail":"email_taken"}` for a duplicate |
| `POST` | `/auth/login` | `200` auth response; `401 {"detail":"invalid_credentials"}` |
| `POST` | `/auth/refresh` | `200` rotated access/refresh tokens; `401 {"detail":"invalid_token"}` |
| `GET` | `/auth/me` | `200` current user with a bearer token; `401 {"detail":"invalid_token"}` |
| `POST` | `/auth/logout` | `204` revokes the access token and/or refresh-token family; `401` without a valid credential |

Registration accepts `full_name`, `email` and `password` (8–128 characters), stores the email
lower-case and hashes the password with Argon2id through `pwdlib`. Login checks the Argon2id hash and
rejects inactive accounts with the same `invalid_credentials` response. Both endpoints issue
access and refresh tokens and return:

```json
{
  "access_token": "<jwt>",
  "refresh_token": "<opaque random token>",
  "token_type": "bearer",
  "expires_in": 3600,
  "refresh_expires_in": 604800,
  "user": {
    "id": "<uuid>",
    "email": "user@example.com",
    "full_name": "User Name",
    "created_at": "<timestamp>"
  }
}
```

The access JWT always lasts 1 hour. Registration and ordinary login issue a refresh token valid
for 7 days; login accepts `remember: true` for a 30-day refresh lifetime. Refresh tokens are
rotated on use without extending the original session expiry. Only their SHA-256 hashes are stored.
Reusing a rotated token revokes its entire token family. Access JWTs are `HS256`, issuer
`catcus-api`, audience `catcus-web`, with `sub` (user UUID), `email`, `name`, `jti`, `iat` and `exp`
claims. Protected routes reject revoked `jti` values and missing, inactive or deleted users as
`invalid_token`. Logout revokes the access token and refresh-token family.

JWT settings, all overridable from `backend/.env`:

| Setting | Default | Notes |
|---|---|---|
| `JWT_SECRET` | none | Required, 32+ characters; must match `frontend/.env.local` |
| `JWT_ALGORITHM` | `HS256` | Fixed |
| `JWT_ISSUER` | `catcus-api` | Validated on decode |
| `JWT_AUDIENCE` | `catcus-web` | Validated on decode |
| `ACCESS_TOKEN_TTL` | `3600` | Seconds |
| `REFRESH_TOKEN_TTL` | `604800` | Seconds (7 days) |
| `REMEMBER_TOKEN_TTL` | `2592000` | Seconds (30 days, refresh lifetime) |

## Database

- PostgreSQL 15 in Docker, data in the named volume `catcus_pgdata`.
- `catcus` is the application database; `catcus_test` is created by
  `backend/docker/initdb/01-test-db.sh`.
- Init scripts run only on an empty volume. For a clean slate:
  `docker compose down -v && docker compose up -d --wait`, then run Alembic and the seed again.
- Alembic owns the schema. The application never calls `create_all()`.
- `users` columns use `text`; length limits live in Pydantic, not `varchar(n)`.
- `revoked_tokens` (migration `0002_revoked_tokens`) stores `jti` (UUID primary key), `user_id`
  (FK to `users`, `ON DELETE CASCADE`), `expires_at` and `revoked_at`, with an index on
  `expires_at` for later pruning.
- `refresh_tokens` (migration `0003_refresh_tokens`) stores only a token hash, family ID, user ID,
  expiry, and consumed/revoked timestamps. Refresh records remain until a cleanup job is added.

## Connection pool

`backend/app/db/session.py` creates one synchronous engine with `postgresql+psycopg://` and these
settings, all overridable from `backend/.env`:

| Setting | Default | Purpose |
|---|---|---|
| `DB_POOL_SIZE` | 2 | Warm connections kept open |
| `DB_MAX_OVERFLOW` | 3 | Burst connections above the base size |
| `DB_POOL_TIMEOUT` | 10 s | Maximum wait when the pool is exhausted |
| `DB_POOL_RECYCLE` | 300 s | Recycle a connection before idle cutoffs |
| `DB_POOL_USE_LIFO` | true | Reuse the hottest connection first |
| `DB_CONNECT_TIMEOUT` | 5 s | Fail fast when PostgreSQL is down |

The ceiling is `pool_size + max_overflow` (5) **per instance**, and it is deliberately small
because a serverless deployment runs one instance per unit of concurrent traffic. The ceiling
multiplies by instance count, so five connections per instance keeps a hundred-instance burst
inside a pooled endpoint's budget; Neon's pooler accepts up to 10,000 client connections. Local
development with a single uvicorn process stays far below that.

`pool_pre_ping=True` checks a connection before use, so a PostgreSQL restart does not poison the
pool. `DB_POOL_RECYCLE=300` retires a connection well inside a pooler's idle timeout, so the pool
does not hand out a connection the pooler has already closed. `DB_POOL_TIMEOUT=10` fails a request
in ten seconds instead of holding a function invocation open until `maxDuration` kills it.

Prepared statements are disabled with `prepare_threshold=None`. A transaction-mode pooler such as
PgBouncer, which fronts Neon's pooled endpoint, can hand a server connection to another client
between statements, so a statement prepared on one connection may not exist on the next. psycopg
prepares automatically after five executions of the same query, which would appear as intermittent
`prepared statement ... does not exist` failures under load. In deployment, `DATABASE_URL` points at
the pooled endpoint and Alembic uses the direct URL.

One session is created per request by `get_db()`, rolled back on an exception and closed in
`finally`; closing returns its connection to the pool. There is no global `Session`.

## Tests

From the repository root:

```bash
cd backend
pytest -q
```

Tests use `TEST_DATABASE_URL` (the `catcus_test` database), run Alembic once, and truncate
`refresh_tokens`, `revoked_tokens` and `users` between tests. They cover registration, token
rotation and replay rejection, case-insensitive duplicates,
Argon2id hashes, login success and failure, inactive users, `/health`, token claims and lifetimes,
`/auth/me`, every invalid-token case (missing, malformed, tampered, expired, wrong issuer,
wrong audience, missing claim, inactive or deleted user) and logout revocation. The pool test opens
40 concurrent sessions and asserts that every connection returns to the pool and that PostgreSQL
never sees more than the configured ceiling (5) of `catcus-api` connections.

## Demo account

`python -m scripts.seed` inserts `andrewmartin@catcus.com` / `Password@12` if it is missing. The
script is idempotent and does not re-hash an existing account.