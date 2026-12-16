# Deployment

How CATCUS runs on Vercel: one project, two services, one managed PostgreSQL
database. Local development is unchanged; nothing in this document is needed for
`cd frontend && npm run up`.

## Topology

```text
Browser
  |
  |  HTTPS  ->  https://<project>.vercel.app
  v
Vercel project
  |
  |  service "web"   Next.js BFF, the only public route
  |                  rewrites: /(.*) -> web
  |
  |  server-side fetch -> BACKEND_URL (service binding, no public route)
  v
  |  service "api"   Django/DRF, private, no rewrite of its own
  |
  |  DATABASE_URL (pooled endpoint)
  v
Neon PostgreSQL
```

The trust boundary is the same as local development. The browser never reaches
Django: `api` has no rewrite, so Vercel never routes public traffic to it, and
`web` reaches it only through a service binding that injects the internal URL as
`BACKEND_URL`. Bindings are runtime-only and deployment-aware, so a preview
deployment's `web` service calls that same preview's `api` service.

`vercel.json` at the repository root declares both services. The Next.js app is
in `frontend/`; the Django project is in `backend/`, with entrypoint
`config.wsgi:application` declared in `backend/pyproject.toml`.

## Prerequisites

- A Vercel account. Hobby is enough; it is restricted to personal and
  non-commercial use by the Terms of Service, section 4.
- The GitHub repository connected to that account.
- Vercel CLI: `npm i -g vercel`
- `openssl` for generating the Django secret.

## Quick start: deploying the prototype

The condensed runbook. Sections 1–7 explain each step; this is the order to run
them in. Every command runs from the repository root. Nothing here touches local
development, and nothing here is required for `cd frontend && npm run up`.

```bash
cd /mnt/LocalDisk/Project_1

# 1. Authenticate and create the project
vercel login
vercel project create catcus
vercel link --yes --scope next-next2 --project catcus

# 2. Framework preset must be "services", not "nextjs"
vercel project update --framework services

# 3. Connect the GitHub repo so pushes to main deploy production
vercel git connect

# 4. Provision PostgreSQL (Neon, from the Marketplace)
vercel integration add neon --name catcus-db --meta auth=false -e production

# 5. Backend settings
openssl rand -base64 32
vercel env add DJANGO_SECRET_KEY -e production   # paste the generated value
vercel env add DJANGO_DEBUG -e production --value 0

# 6. Confirm the variables landed (counts only, values are never printed)
vercel env ls

# 7. Deploy
vercel deploy --prod
```

`BACKEND_URL` is not set by hand; the service binding in `vercel.json` injects
it into the `web` service at runtime.

Success looks like this:

- The build log for `api` contains `Database setup complete.`
- `vercel ls` shows the deployment as **Ready** and targeting Production.
- `https://catcus.vercel.app/signup` renders the signup frame.
- Signing up lands on the dashboard with the name you typed.
- Signing out and reopening `/dashboard` redirects to `/login`.
- In devtools, `sessionid` and `csrftoken` are `HttpOnly` and `Secure`.

If any of that fails, see §9 Troubleshooting. Two things that are normal rather
than broken: the first request after a quiet period is slow (the function and
the Neon compute both cold-start), and a preview deployment without
Preview-scoped credentials builds with an in-memory SQLite fallback and cannot
authenticate.

Do not set `SEED_DEMO` in production. The demo account is a local convenience;
create the first production account through `/signup`.

## 1. Create the project

Root Directory must be the repository root, not `backend/` or `frontend/`,
because `vercel.json` declares both services relative to it. Inside that root,
`web` builds from `frontend/` and `api` from `backend/`.

```bash
cd /mnt/LocalDisk/Project_1
vercel login
vercel project create catcus                          # or link an existing one
vercel link --yes --scope next-next2 --project catcus
vercel project update --framework services
```

The framework preset **must** be `services`. With the Next.js preset, Vercel
builds only the frontend and ignores the `services` block, so `BACKEND_URL` is
never injected.

In the dashboard, confirm **Settings → General → Root Directory** is empty
(repository root) and **Build and Deployment → Framework Preset** is `Services`.

## 2. Add the database

Vercel no longer sells its own Postgres; Neon comes from the Marketplace and
sets the connection variables for you.

```bash
vercel integration add neon --name catcus-db --meta auth=false -e production
```

That provisions one database and adds `DATABASE_URL` (pooled) and
`DATABASE_URL_UNPOOLED` (direct) to the project. `DATABASE_URL` is what Django
uses at runtime; the direct URL is what migrations use, because a
transaction-mode pooler cannot hold an advisory lock or run DDL inside a
transaction reliably.

For a prototype, one database for production is enough. Two consequences:

- Preview deployments do not inherit Production variables. They build the UI
  with an in-memory SQLite fallback and cannot authenticate, which keeps preview
  builds green. To authenticate in previews, repeat the command with
  `--environment preview` pointing at a non-production database such as a Neon
  branch.
- Keep schema changes additive and land them with the production deploy, because
  a rollback reverts code only.

Neon's free plan is permanent rather than a trial: 1 GB of storage, 100
compute-hours per month, connection pooling included, and compute that scales to
zero after five minutes idle. The first query after an idle period is slower.

## 3. Set environment variables

The `web` service needs only `BACKEND_URL`; the `api` service needs the Django
and database variables.

```bash
openssl rand -base64 32          # copy the output
vercel env add DJANGO_SECRET_KEY -e production   # paste it; must be 32+ characters
vercel env add DJANGO_DEBUG -e production --value 0
```

`vercel env add` prompts for the value on stdin. To set one non-interactively,
pass `--value`.

| Variable | Service | Value |
|---|---|---|
| `DJANGO_SECRET_KEY` | api | required, 32+ random characters |
| `DJANGO_DEBUG` | api | `0`; enables `Secure` cookies and disables debug pages |
| `DATABASE_URL` | api | set by the Neon integration (pooled) |
| `DATABASE_URL_UNPOOLED` | api | set by the Neon integration (direct) |
| `BACKEND_URL` | web | **do not set** — the service binding generates it |
| `SEED_DEMO` | api | leave unset in production |
| `CSRF_TRUSTED_ORIGINS` | api | optional; extra comma-separated origins |

`ALLOWED_HOSTS` automatically includes `VERCEL_URL` and
`.services.vercel-infra.com` when `VERCEL` is set, so the internal service host
resolves. `CSRF_TRUSTED_ORIGINS` is built from `VERCEL_PROJECT_PRODUCTION_URL`,
`VERCEL_URL` and `VERCEL_BRANCH_URL`; add the custom domain through
`CSRF_TRUSTED_ORIGINS` if one is used.

Session lifetime defaults to 7 days, or 30 days with Remember Me, through
`SESSION_COOKIE_AGE` and `REMEMBER_SESSION_AGE`. Override them only if needed.

Two notes:

- `SEED_DEMO=true` creates an account with a password published in this
  repository. It is convenient for a demo and must not be set in production.
- Nothing in the browser bundle reads these values. The Next.js service can
  technically read project-level variables, but it does not use the database or
  Django secret, and the Django service has no public route.

## 4. Deploy

```bash
vercel deploy           # preview
vercel deploy --prod    # production
```

Each build does two things:

- `web`: `next build` in `frontend/`.
- `api`: installs dependencies from `backend/pyproject.toml`, then runs the
  build command declared in `[tool.vercel.scripts]` — `python -m
  scripts.deploy_setup`. That takes a PostgreSQL advisory lock on the unpooled
  endpoint, runs Django `migrate`, seeds the demo account only when `SEED_DEMO`
  is set, and releases the lock. A failure here fails the build, so a deployment
  never serves traffic against an unmigrated schema.

Confirm the build log contains `Database setup complete.`

`backend/.python-version` pins Python 3.14 to match local development. If the
build cannot install a wheel for some dependency, change that file to `3.13` and
redeploy.

## 5. Verify the deployment

Django has no public route, so `/api/health` is not reachable from outside.
Verify through the boundary instead:

1. Open `https://<project>.vercel.app/signup`, create an account, and confirm the
   dashboard renders the name you typed. That path exercised signup, Argon2id
   hashing, PostgreSQL, Django session issuance and cookie handling.
2. Signing up with the same email again should show the duplicate-email message
   rather than creating a second row.
3. Sign out, then open `/dashboard` directly: it must redirect to `/login`.
4. In browser devtools, confirm `sessionid` and `csrftoken` are `HttpOnly` and
   `Secure`. There are no JWT or refresh cookies.
5. Replace `sessionid` with an invalid value and reload `/dashboard`: it must
   redirect to `/login`.

A dashboard check calls `/api/auth/me` on every render, so a flushed or expired
session cannot keep the page open.

## 6. Deployment protection

Leave **Deployment Protection off for Production**. It is useful for Preview,
where it keeps unreleased builds private, but on Production it puts an
authentication wall in front of the site and a visitor cannot open the URL.

Internal calls are unaffected either way: service-to-service calls over a binding
skip the firewall and Deployment Protection. Only public ingress is protected.

## 7. Logs, rollback, and migrations

```bash
vercel logs <deployment-url>     # runtime logs; 1 hour of retention on Hobby
vercel ls                        # recent deployments
vercel rollback                  # revert to the previous production deployment
```

Rolling back reverts code, not schema. The build hook migrates the database
before the new deployment serves traffic, so an older deployment can find itself
running against a newer schema. Keep migrations additive — add nullable columns
or new tables rather than renaming or dropping — and treat a reverse migration as
a manual operation with a backup at hand.

## 8. Hobby plan limits

| Resource | Included |
|---|---|
| Function maximum duration | 300 s |
| Function invocations | 1,000,000 per month |
| Active CPU | 4 hours per month |
| Provisioned memory | 360 GB-hours per month |
| Fast data transfer | 100 GB per month |
| Fast origin transfer | 10 GB per month |
| Service requests | 1,000,000 per month |
| Runtime logs | 1 hour |
| Deployments | 100 per day |

Exceeding a limit in most cases means waiting for the next 30-day period. Set a
spend limit in the dashboard if there is any chance of moving to Pro.

Django opens a connection per request and closes it unless `DB_CONN_MAX_AGE` is
raised. It stays at `0` because serverless instances are short-lived. Neon's
pooler absorbs the connection churn; raise `DB_CONN_MAX_AGE` only for a
long-running process.

## 9. Troubleshooting

| Symptom | Cause and fix |
|---|---|
| Preview build skips database setup | Expected: previews do not inherit Production variables. The UI builds with SQLite and cannot authenticate. Add Preview-scoped `DATABASE_URL`, `DATABASE_URL_UNPOOLED` and `DJANGO_SECRET_KEY` pointing at a non-production database to enable it. |
| Signup and login fail with the unreachable message | The binding is missing. Confirm the framework preset is `Services` and the `api` service exists in `vercel.json`. |
| Build fails in `scripts.deploy_setup` | The database variables are not set for that environment. Add the Neon resource to it. |
| `CSRF Failed: Origin checking failed` | The BFF must send `Origin` matching the API host, and the host must be in `ALLOWED_HOSTS` / `CSRF_TRUSTED_ORIGINS`. See §3. |
| `DisallowedHost` from the service binding | `ALLOWED_HOSTS` must include `.services.vercel-infra.com`; the settings add it automatically when `VERCEL` is set. |
| First request after a quiet period is slow | Expected: the Vercel function and Neon compute both start on demand. |
| Sessions drop immediately after login | `DJANGO_SECRET_KEY` changed, or the cookie is not being forwarded by the BFF. Rotating the key invalidates every session. |
| Database connection errors under load | Neon pooler limits or a cold compute. Check the Neon console and `DB_CONN_MAX_AGE`. |

## 10. Post-deploy verification

Previews cannot authenticate, so verify on the production deployment with two real accounts:

1. Confirm `/api/health` on the private service reports `{"status": "ok"}`.
2. Sign up two users, create a project with each, and add the second user to the first user's project.
3. Submit a Task Request as the Team Member, request changes as the Admin, edit and resubmit, then
   accept it; the created task is assigned to the requester.
4. Complete the checkpoint and move the task to review as the assignee; approve it as the Admin.
5. Remove the member and confirm their task is unassigned and back in `To-Do`, with the request
   history retained; delete the project and confirm the other project is untouched.

The same journeys run locally as `BASE_URL=http://localhost:3000 npm run check:v1`.

## 11. Optional: run the services locally through Vercel

`vercel dev --local` runs both services the way the platform does, including the
generated binding variables. It is optional; `cd frontend && npm run up` remains the normal
local workflow.

## References

- Services: <https://vercel.com/docs/services>
- Service bindings: <https://vercel.com/docs/services/bindings>
- Service configuration: <https://vercel.com/docs/services/config-reference>
- Django on Vercel: <https://vercel.com/docs/frameworks/backend/django>
- Django with Next.js: <https://vercel.com/kb/guide/python-backend-on-vercel>
- Hobby plan limits: <https://vercel.com/docs/plans/hobby>
