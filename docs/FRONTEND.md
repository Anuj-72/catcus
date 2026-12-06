# CATCUS frontend

Next.js (App Router, TypeScript strict) reproduction of four Figma frames with
backend-backed auth. Server Actions call FastAPI, which stores accounts in PostgreSQL.

| View | Figma frame | Route |
|---|---|---|
| Homepage | `4:2` | `/` (public, no session) |
| Create Account | `82:673` | `/signup` |
| Login | `45:234` | `/login` |
| Dashboard | `144:125` | `/dashboard` (session required) |

The login, create account and dashboard frames are all 1440×1024 at 1×, so their Figma px are
CSS px as written. The homepage is a 1440-wide scrolling page at 1× with its own scale unit.
There is no error-state frame in the current design; the red border and message are covered in
`DEVIATIONS.md`.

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
    layout.tsx              fonts (DM Sans + opsz, Marcellus, Pinyon, Crimson Text, Plus Jakarta Sans, Cactus Sandwich) and <body>
    globals.css             tokens, the --u scale unit, resets, type utilities
    page.tsx                "/" public homepage
    (auth)/layout.tsx       Auth stage + shared AuthPanel + 690x986 form box
    (auth)/login/page.tsx   Login (reads ?state=error in dev)
    (auth)/signup/page.tsx  Create Account
    dashboard/page.tsx      protected dashboard
  components/
    homepage/               SiteNav, Hero, TrustedBy, Benefits, Points, SiteFooter
    auth/                   AuthPanel, AuthHeader, DividerOr, SignupForm, LoginForm
    ui/                     TextField, Checkbox, PrimaryButton, SocialButton
    dashboard/              Sidebar, AccountBar, WelcomeHeader, StatCard, ProjectTable,
                            ActivityList, SecurityReminder, ActionButton, SectionHeading, LogoutButton
  lib/auth/                 jwt.ts, session.ts, backend.ts, actions.ts, validation.ts, user.ts
  lib/dashboard/data.ts     the dashboard frame's prototype content (see LIMITATIONS.md)
  app/api/auth/refresh/     refresh-token Route Handler
  proxy.ts                  route protection (Next 16 proxy, verifies the JWT)
scripts/                    visual / geometry / functional / responsive checks
public/assets/              homepage/, auth/ and dashboard/ assets, copied from Figma
```

## Tokens and assets

Every colour lives in `src/app/globals.css` as a CSS custom property and
components never hard-code a hex value. There are three groups:

- **App**: `--page` and `--brand` (the cream background and the green the focus
  outline uses), `--ink`, `--field`, `--error`.
- **Framed screens**: `--auth-bg`, `--auth-line`, `--auth-ink`, `--auth-text`,
  `--auth-placeholder`, `--auth-on-ink`. The login, create account and dashboard
  frames share this palette, so the dashboard reuses the auth set rather than
  duplicating it.
- **Dashboard only**: `--dash-cream`, `--dash-muted`, `--dash-head`,
  `--dash-badge`, `--dash-line`, `--dash-avatar-ink`.

The one type ratio left is `--lh-dm: 1.302`, the DM Sans auto line height; the
dashboard's two identity lines use it because the frame leaves them at
`line-height: normal`. Every other line height in the build is an explicit frame
value in px.

The browser tab icon is `src/app/icon.svg` — the Catcus logo. Next's file
convention serves it at a content-hashed URL (`/icon.svg?<hash>`), so replacing
the file gives the browser a new URL and it cannot keep a stale icon. Page titles
come from the root `"%s | Catcus"` template, with `Catcus` on `/`.

Assets are served straight from `frontend/public/assets/` (plain `<img>`, or a
CSS `background` where the frame uses an image fill). **Never run SVGO on them** —
the mascot contains a grain filter that breaks when optimised.
`public/assets/auth/` holds the auth screens' wordmark, "Welcome", logo, mascot,
tagline, provider icons, eye and tick; the mascot's filter is retuned so Chromium
renders it (see `DEVIATIONS.md`). `public/assets/dashboard/` holds one asset, the
250×72 sidebar wordmark: the dashboard's textured panels — the sidebar and the
"Security reminder" — are drawn from the same contour crops the homepage and auth
panels use, and its "New project" button is a flat `var(--auth-ink)`. The
dashboard therefore ships no bitmap at all. `frontend/design/dashboard/README.md`
§5 lists the three slots and the file each one takes.

## The `--u` scale unit

**Every framed screen is 1440×1024 at 1×**, so its Figma px are CSS px as
written: the login (`45:234`), create account (`82:673`) and dashboard
(`144:125`) frames.

```css
:root {
  /* One CSS px of a 1440x1024 design frame, fitted to BOTH axes. */
  --u: max(0.35px, min(calc(100vw / 1440), calc(100vh / 1024), 2px));
}
```

Every dimension is written as `calc(<framePx> * var(--u))`, so the whole design
scales proportionally with the window. Because the unit is the **smaller** of the
two fits, the frame always fits both axes.

The auth subtree and the dashboard each override `--u` with the same fit on their
own stage:

```css
.stage {
  --u: max(0.35px, min(calc(100vw / 1440), calc(100vh / 1024), 2px));
  position: fixed;
  inset: 0;
  background: var(--auth-bg);
}
```

The stage is `position: fixed; inset: 0`, so it always covers the window and any
letterboxing is the frame's own `#F2F2F7`, not the cream app background. Inside
it the 1440×1024 frame is centred, so every value is a plain frame coordinate:
the auth frames hold the shared 690×986 left panel at (24,19) and the 690×986
form box at (720,19), and the dashboard holds its 300×1004 sidebar at (10,10) and
1114×1004 main box at (316,10).

| Window | Auth and dashboard `--u` | Frame |
|---|---|---|
| 1440×1024 | 1px | 1440×1024, pixel-exact |
| 1366×768 | 0.75px | 1080×768, centred horizontally |
| 1920×1080 | 1.055px | 1518×1080, centred horizontally |
| 1024×768 | 0.711px | 1024×728, centred vertically |

A width-only unit (`100vw / 1440`) overflowed vertically as soon as the window
was shorter than the frame, and that vertical scrollbar then made `100vw` wider
than the client area, adding a horizontal one too. Nothing overflows now, so no
scrollbars appear at any size; `npm run check:responsive` asserts that on the
three auth views and the dashboard across six viewports.

Every 1× frame draws its 1px strokes as one CSS px, so borders are
`calc(1 * var(--u))` throughout. The homepage is a scrolling page and is the one
place that uses a different unit (`--hu`, below).

## Homepage

`/` serves the public homepage from `src/components/homepage/`. It is static and requires no
session; the old redirect to `/login` or `/dashboard` is gone, so the deployment root is now the
homepage. The header CTA links to `/login`; of the other nav items, only "Benefits" (`#benefits`)
and "Contact Us" (`#contact`) point anywhere. Measuring and composition come from
`design/homepage/README.md` (the Figma frame is 1440 px wide at 1×).

The nav pill keeps a CSS approximation of Figma's Glass effect (see `DEVIATIONS.md`). The bar sits
in normal flow and scrolls with the page; nothing on the homepage is `position: fixed`.

Every large illustration on the page is now a vector export: the hero is two of them (the contour
panel, and the desert scene card, which carries its own 15 px stroke and its 51.29 px top radius
and is exported uncropped at 1030×639), and the footer's panel texture and cactus are two more. The
trusted-by DiracAI logo is the only remaining bitmap, because Figma still embeds two rasters in it
rather than drawing it as paths.

The page is a 2970 px scrolling document, so it uses a width-only scale unit instead of the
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

The hero follows the prototype: when the page opens, the desert scene card rises 70 px out of the
stationary green base over 1 s, and the card then fills the hero block. Those are the design's own
two states (`223:20641` and `223:20643`, which differ only in the card's y) and the prototype's own
reaction on the instance in `4:2` — `AFTER_TIMEOUT` at ~0 ms, `CHANGE_TO` the second variant, smart
animate, 1 s, ease in and out back. So the frame is a snapshot of the state *before* the animation
runs, not the page's resting state. The card's export is the uncropped 1030×639, taken from the
variant that holds it at the block's top; the block's `overflow: clip` hides its bottom strip before
the animation. The prototype's easing overshoots its target, which would slice the card's top border
off against that clip, so the build drops just that part of the curve and keeps its wind-up.

Both that and the footer wordmark's `t` — which bobs ±5 px on a 3 s loop, a project addition — are
disabled under `prefers-reduced-motion: reduce`. The wordmark ships as two files, the base and
`footer-wordmark-catcus-t.svg`, sharing one viewBox so the `t` can animate; at rest the two
composite pixel-identically. Global CSS hides the scrollbar while wheel, trackpad, keyboard and
touch scrolling keep working. These departures are recorded in `DEVIATIONS.md`.

## Auth screens

`/login` (`45:234`) and `/signup` (`82:673`) share one layout and one left panel:

- `(auth)/layout.tsx` — the fixed stage, the 1440×1024 frame, the shared
  `AuthPanel`, and the 690×986 form box at (720,19) with its green 1px border and
  20px right-hand radii. The Create Account box also carries the frame's 2px 8%
  grey halo (keyed off the signup form with `:has`); the login box does not.
- `components/auth/AuthPanel.tsx` — the 690×986 panel at (24,19): the contour
  texture at this slot's own crop (`auth/panel-texture.svg`), the
  300×86 logo linking to `/`, the 400×400 mascot, and the 548×174 tagline lockup
  assembled from three exported vectors. The panel pads 64/72 and centres its
  548 wide column vertically, so the logo's box sits at (64,93) and the mascot at
  (64,249) panel-relative.
- `components/auth/AuthHeader.tsx` — the 400×115 spiky wordmark, the 175×34
  "Welcome" and the instruction line as the supplied vectors. The instruction is
  a vector rather than live text because the two frames draw it at different
  sizes (350×19 login, 408.435×14.867 signup); the block heights are 221 and
  221.867.
- `components/ui/TextField.tsx` — 514×60 fields (250×60 name variant) with the
  floating label and the working show/hide eye on password fields.
- `components/ui/Checkbox.tsx` (20×20 box, radius 3), `PrimaryButton` (514×59),
  `SocialButton` (250×60, 25px icon) and `auth/DividerOr.tsx` (one 514px rule
  behind the label).

Both boxes centre a 514 wide column; its blocks are 40 apart and the form's rows
30 apart. The footer row is the last child of the form in both frames. Login pads
the box 55px vertically and signup 25px, which together with the extra name row
is the only spacing difference between the two.

## Dashboard

`/dashboard` is session-gated and reproduces the `144:125` frame. `Dashboard.module.css` holds
the fixed stage, the 1440×1024 frame, the 1114×1004 main box and the 1032-wide content column at
x 357; each section is its own component under `components/dashboard/`:

- `Sidebar.tsx` — the 300×1004 textured panel: the 250×72 wordmark, a `<nav>` of five 250×48
  rows (Overview filled cream and current), and the signed-in identity block pinned to the
  bottom edge — the user's name and address, with their initials in a 50×50 disc.
- `AccountBar.tsx` — the 60px top bar: the "Workspace / Overview" breadcrumb, "Personal account"
  and the 102×40 Log out button, which is the real `logoutAction` form.
- `WelcomeHeader.tsx` — the 50px ExtraLight headline, its subline and the "New project" button.
- `StatCard.tsx` — one of three 330×144 summary cards, driven by `METRICS`.
- `ProjectTable.tsx` — the 681×352 bordered list: a `#E9EBED` header row, three 85px project rows
  with a `Secured` badge, and the 45px footnote. Rows carry table roles.
- `ActivityList.tsx` — the 330×352 bordered list of three 102px entries and a 44px footer.
- `SecurityReminder.tsx` — the 1032×115 textured panel and its "Review access" button.
- `ActionButton.tsx` and `SectionHeading.tsx` — the frame's two 46px filled buttons and its two
  41px column headings, each used twice.

All of the copy is the frame's own demo content, kept in `lib/dashboard/data.ts`; the only live
values are the identity block's. Nothing on the page has a destination — see
`docs/LIMITATIONS.md`. `frontend/design/dashboard/README.md` is the measured spec: every node,
box, type size, weight, tracking and colour, plus the one calibrated tracking value.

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
BASE_URL=http://localhost:3000 npm run check:geometry     # 211 box/style assertions, +-0.5 px
BASE_URL=http://localhost:3000 npm run check:functional   # auth/route/cookie/token checks
BASE_URL=http://localhost:3000 npm run check:visual       # frame-size screenshots + pixelmatch
BASE_URL=http://localhost:3000 npm run check:responsive   # no scrollbars at 6 viewport sizes
```

`check:geometry` measures every framed screen at 1440×1024 (its frame size, where `--u` is
exactly 1) and asserts 211 boxes and computed styles, 100 of them the dashboard's.
`check:visual` captures all three views at 1440×1024 with `deviceScaleFactor: 2`, so each
screenshot is 2880×2048 — the same size as its Figma export — and writes
`frontend/visual-checks/mine/<view>.png`; each view also gets a diff at
`frontend/visual-checks/diff/<view>.png` and a percentage of differing pixels.

Expected acceptable differences: font anti-aliasing, grain speckle (phase, not
amplitude) and sub-pixel border snapping.

Results of the last run: `frontend/visual-checks/RESULTS.md`.
