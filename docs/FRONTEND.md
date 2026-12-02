# CATCUS frontend

Next.js (App Router, TypeScript strict) reproduction of four Figma frames with
backend-backed auth. Server Actions call FastAPI, which stores accounts in PostgreSQL.

| View | Figma frame | Route |
|---|---|---|
| Homepage | `4:2` | `/` (public, no session) |
| Create Account | `25:47` | `/signup` |
| Login | `27:284` | `/login` |
| Login error state | `33:70` | `/login` after a failed sign-in (or `/login?state=error` in development) |
| Dashboard | `33:186` | `/dashboard` (session required) |

## Run it

```bash
cd frontend
npm install
cp .env.example .env.local      # then put the same 32+ char JWT_SECRET as backend/.env
npm run up                      # PostgreSQL + FastAPI + Next.js
```

`BACKEND_URL` points at the FastAPI service (`http://127.0.0.1:8000` by default)
and is read only on the server. FastAPI issues the session JWT (HS256) and Next.js
verifies it with `JWT_SECRET`, `JWT_ISSUER` and `JWT_AUDIENCE`. The secret is
required: the app throws if it is missing or shorter than 32 characters, and it
must be identical in `frontend/.env.local` and `backend/.env`. Generate one with
`openssl rand -base64 32`.

**Seeded account:** `andrewmartin@catcus.com` / `Password@12` (the same strings
that appear as placeholder copy in the design), inserted by `npm run up`. New
accounts created via `/signup` are stored in PostgreSQL and survive restarts.

## Layout of the code

All paths below are relative to `frontend/`.

```
src/
  app/
    layout.tsx              fonts (Manrope, DM Sans + opsz, Marcellus, Pinyon, Crimson Text, Plus Jakarta Sans, Cactus Sandwich) and <body>
    globals.css             tokens, the --u scale unit, resets, type utilities
    page.tsx                "/" public homepage
    (auth)/layout.tsx       stage + Left Card + form panel
    (auth)/login/page.tsx   Login (reads ?state=error in dev)
    (auth)/signup/page.tsx  Create Account
    dashboard/page.tsx      protected dashboard
  components/
    homepage/               SiteNav, Hero, TrustedBy, Benefits, Points, SiteFooter
    auth/                   LeftCard, DividerOr, SignupForm, LoginForm
    ui/                     TextField, Checkbox, PrimaryButton, SocialButton
    dashboard/              Sidebar, HeaderBar, WelcomeBanner, AccountCard, LogoutButton
  lib/auth/                 jwt.ts, session.ts, backend.ts, actions.ts, validation.ts, user.ts
  app/api/auth/refresh/     refresh-token Route Handler
  proxy.ts                  route protection (Next 16 proxy, verifies the JWT)
scripts/                    visual / geometry / functional checks
public/assets/              the eight SVGs, copied unchanged from design-assets/
```

## Tokens and assets

Every colour lives in `src/app/globals.css` as a CSS custom property
(`--page`, `--brand`, `--ink`, `--muted`, `--placeholder`, `--border`, `--field`,
`--cream`, `--gold`, `--lime`, `--error`, `--banner`, `--header-bg`,
`--card-tint`, …) and components never hard-code a hex value. Type line heights
are the ratios measured from Figma (`--lh-manrope: 1.366`, `--lh-dm: 1.302`,
`--lh-marcellus: 1.2539`, `--lh-pinyon: 1.2476`).

Assets are served straight from `frontend/public/assets/` (plain `<img>`);
`frontend/design-assets/` still holds the originals. **Never run SVGO on them** — the logo contains the
grain filter and the ellipses contain blur filters, and both break when
optimised.

## The `--u` scale unit

The frames are 2880×1800 = 1440×900 CSS px at 2×, so **CSS px = Figma px ÷ 2**.

```css
:root {
  /* One CSS px of the 1440x900 frame, fitted to BOTH axes. */
  --u: max(0.35px, min(calc(100vw / 1440), calc(100vh / 900), 2px));
  /* Figma's 1px black strokes, never thinner than one device pixel. */
  --hairline: max(1px, calc(0.5 * var(--u)));
}
```

Every dimension is written as `calc(<cssPx> * var(--u))`, so the whole design
scales proportionally with the window. Because the unit is the **smaller** of the
two fits, the 16:10 content always fits both axes.

The auth stage is not a centred 1440-wide box: it spans the full window width and
is 900 × `--u` tall. Figma splits the frame down the middle, so the card owns
`calc(50% - 20 * var(--u))` and the form panel `calc(50%) … right: 20 * var(--u)`;
the 20 px frame inset is therefore identical on the left, right, top and bottom
on any window wider than 16:10, and surplus width becomes space between the two
halves. Only a narrower-than-16:10 window letterboxes vertically. The dashboard
stage is still the centred 1440 × `--u` frame.

| Window | `--u` | Auth stage |
|---|---|---|
| 1440×900 | 1px | 1440×900, pixel-exact |
| 1366×768 | 0.853px | 1366×768 |
| 1920×1080 | 1.2px | 1920×1080 |
| 1024×768 | 0.711px | 1024×640, centred vertically |

A width-only unit (`100vw / 1440`) overflowed vertically as soon as the window
was shorter than 900px, and that vertical scrollbar then made `100vw` wider than
the client area, adding a horizontal one too. Nothing overflows now, so no
scrollbars appear at any size; `npm run check:responsive` asserts that on four
views across six viewports.

Border widths are the exception: the 1.167 Figma px input border uses
`calc(0.5835 * var(--u))`, and 1px black outlines use the `--hairline` token.

## Homepage

`/` serves the public homepage from `src/components/homepage/`. It is static and requires no
session; the old redirect to `/login` or `/dashboard` is gone, so the deployment root is now the
homepage. The header CTA links to `/login`; of the other nav items, only "Benefits" (`#benefits`)
and "Contact Us" (`#contact`) point anywhere. Measuring and composition come from
`design/homepage/README.md` (the Figma frame is 1440 px wide at 1×).

The page is a ~3,100 px scrolling document, so it uses a width-only scale unit instead of the
auth `--u`:

```css
--hu: min(calc(100vw / 1440), 1px);
```

Tying it to viewport height, as `--u` does, would shrink the whole page on short windows for no
benefit; the 1 px cap stops it growing past native size on wide ones. There is no mobile or
tablet frame, so narrow viewports scale the desktop layout down proportionally — there is no
breakpoint.

Three fonts are added in `layout.tsx`: Crimson Text (display and serif body), Plus Jakarta Sans
(the benefits subline) and the supplied **Cactus Sandwich Plain FM**, self-hosted from
`src/app/fonts/` with `next/font/local` and used for "Our Socials:". Point body copy reuses DM
Sans at `opsz 14`.

Two CSS-only motion touches are disabled under `prefers-reduced-motion: reduce`: the hero
illustration rises 32 px and fades in on load, and the footer wordmark's `t` bobs ±5 px on a 3 s
loop. The wordmark ships as two files — the base and `footer-wordmark-catcus-t.svg` — sharing one
viewBox so the `t` can animate; at rest the two composite pixel-identically. Global CSS hides the
scrollbar while wheel, trackpad, keyboard and touch scrolling keep working. These departures are
recorded in `DEVIATIONS.md`.

## Auth flow

- `lib/auth/actions.ts` — `loginAction`, `signupAction`, `logoutAction` (`"use server"`), used through `useActionState`. Failure returns `{ error, ...values }` so the typed email survives; a wrong password and an unknown email return the same message.
- `lib/auth/backend.ts` — server-only FastAPI client. It calls `/auth/register`, `/auth/login`, `/auth/refresh`, `/auth/me` and `/auth/logout` with a 15-second timeout and maps `409`/`401`/unreachable responses to form messages. The browser never sees the backend URL.
- `lib/auth/jwt.ts` — verifies the backend token with `jose`: HS256 signature, issuer, audience and expiry. There is no frontend signing.
- `lib/auth/session.ts` — stores the access JWT in `catcus_session` and the opaque refresh token in `catcus_refresh`; both are `httpOnly`, `sameSite: lax`, and `secure` in production. Access tokens last 1 hour; refresh tokens last 7 days by default or 30 days with "Remember Me".
- `src/proxy.ts` — redirects unauthenticated `/dashboard/*` to `/login`, sends signed-in users away from `/login` and `/signup`, and routes expired sessions to the refresh handler without doing backend I/O in Proxy.
- `app/api/auth/refresh/route.ts` — rotates refresh tokens through FastAPI, writes replacement HttpOnly cookies, and redirects back to the requested dashboard path. Refresh credentials never enter browser JavaScript or `sessionStorage`.
- The dashboard redirects to `/api/auth/clear-session`, which deletes the cookie and returns to `/login`, when the backend rejects the token. If the backend is unreachable, the dashboard keeps the locally verified session instead of signing everyone out; revocation cannot be checked until the API is back.

## Checks

Start the full stack first (`cd frontend && npm run up`, default port 3000). The scripts
default to `BASE_URL=http://localhost:3100`; override it if your port differs.

```bash
BASE_URL=http://localhost:3000 npm run check:geometry     # 52 box/style assertions, +-0.5 px
BASE_URL=http://localhost:3000 npm run check:functional   # auth/route/cookie/token checks
BASE_URL=http://localhost:3000 npm run check:visual       # 2880x1800 screenshots + pixelmatch
BASE_URL=http://localhost:3000 npm run check:responsive   # no scrollbars at 6 viewport sizes
```

`check:visual` writes `frontend/visual-checks/mine/<view>.png` and, when a reference
exists at `frontend/visual-checks/reference/<view>.png`, a diff at
`frontend/visual-checks/diff/<view>.png` plus the percentage of differing pixels. The
signup, login and login-error frames are in place at 2880×1800. The dashboard
frame could only be obtained at 1600×1000 before the Figma API rate limit, so add
`frontend/visual-checks/reference/dashboard.png` at 2880×1800 when it becomes available.

Expected acceptable differences: font anti-aliasing, grain speckle (phase, not
amplitude) and sub-pixel border snapping.

Results of the last run: `frontend/visual-checks/RESULTS.md`.
