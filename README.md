# CATCUS

Public homepage plus the login / create-account / dashboard flow, built from the
Figma designs captured in [`STYLE.md`](STYLE.md) and
[`frontend/design/homepage/README.md`](frontend/design/homepage/README.md), with
backend-backed auth. The Next.js app lives in [`frontend/`](frontend/); FastAPI
and PostgreSQL live in [`backend/`](backend/).

```bash
cd frontend
npm install
cp .env.example .env.local     # set JWT_SECRET, same value as backend/.env
npm run up                     # PostgreSQL + FastAPI + Next.js
```

Then open `/` for the homepage, or `/signup`, `/login` or `/dashboard` at
`http://127.0.0.1:3000`. `npm run dev` starts the frontend alone and needs an
already-running backend. First-time backend setup is in
[`docs/BACKEND.md`](docs/BACKEND.md).

**Seeded login:** `andrewmartin@catcus.com` / `Password@12`

- App code and conventions: [`docs/FRONTEND.md`](docs/FRONTEND.md)
- Backend and PostgreSQL setup: [`docs/BACKEND.md`](docs/BACKEND.md)
- Vercel deployment: [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md)
- Prototype limitations: [`docs/LIMITATIONS.md`](docs/LIMITATIONS.md)
- Where the build differs from Figma: [`DEVIATIONS.md`](DEVIATIONS.md)
- Verification results: [`frontend/visual-checks/RESULTS.md`](frontend/visual-checks/RESULTS.md)

Checks (from `frontend/`, with `npm run up` running):

```bash
npm run check:geometry     # layout assertions from STYLE.md
npm run check:functional   # auth, routing and cookie behaviour
npm run check:visual       # 2880x1800 screenshots + pixelmatch diff
npm run check:responsive   # no scrollbars across six viewports
```

Signup and login run through Next.js Server Actions to FastAPI; accounts live in
PostgreSQL. FastAPI issues short-lived access JWTs and rotating refresh tokens;
Next.js stores them in separate HttpOnly cookies, and logout revokes the session.
The browser never calls the API directly. Vercel runs both services in one project with
FastAPI on a private binding and Neon for the database; see
[`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md). This is still a prototype, and the
known gaps are listed in [`docs/LIMITATIONS.md`](docs/LIMITATIONS.md). The
Google / GitHub buttons
are no-ops. Do not optimise the SVGs in `frontend/design-assets/` or
`frontend/public/assets/` — their grain and blur filters break.
`frontend/public/assets/grain.svg` is generated, not exported: its alpha curve is
tuned to Figma's NOISE effect, so changing the filter values changes the diff.
