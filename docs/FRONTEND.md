# CATCUS frontend

Next.js (App Router, TypeScript strict) reproduction of four Figma frames with
backend-backed auth. Server Actions call the private Django/DRF service, which
stores accounts in PostgreSQL and owns the session and authorization.

| View | Figma frame | Route |
|---|---|---|
| Homepage | `4:2` | `/` (public, no session) |
| Create Account | `82:673` | `/signup` |
| Login | `45:234` | `/login` |
| Dashboard | none; signed-in shell (old `144:125` frame retired) | `/dashboard` (session required) |
| Projects | none; signed-in shell | `/projects` (session required) |
| Project detail | none; signed-in shell | `/projects/[id]` (session required) |
| Tasks | none; signed-in shell | `/projects/[id]/tasks` (session required) |
| Task detail | none; signed-in shell | `/projects/[id]/tasks/[taskId]` (session required) |
| Task Requests | none; signed-in shell | `/projects/[id]/requests` (session required) |
| Task Request detail | none; signed-in shell | `/projects/[id]/requests/[requestId]` (session required) |

The login and create account frames are 1440×1024 at 1×, so their Figma px are CSS px as
written. The signed-in product replaced its scaled `144:125` frame with a fluid sage-rail shell
(`--u` pinned to 1 px), described under "The `--u` scale unit". The homepage is a 1440-wide
scrolling page at 1× with its own scale unit. There is no error-state frame in the current
design; the red border and message are covered in `DEVIATIONS.md`.

## Run it

```bash
cd frontend
npm install
cp .env.example .env.local      # BACKEND_URL, nothing else
npm run up                      # PostgreSQL + Django + Next.js
```

`BACKEND_URL` points at the private Django service (`http://127.0.0.1:8000` by
default) and is read only on the server. Django issues `sessionid` and
`csrftoken`; the BFF stores both as `HttpOnly` cookies on the Next.js origin and
forwards them on API calls. The session is opaque to Next.js — there is no local
JWT verification and no frontend secret.

**Seeded account:** `andrewmartin@catcus.com` / `Password@12` (the same strings
that appear as placeholder copy in the design), inserted by `npm run up`. New
accounts created via `/signup` are stored in PostgreSQL and survive restarts.

## Layout of the code

All paths below are relative to `frontend/`.

```
src/
  app/
    layout.tsx              fonts (DM Sans + opsz, global) and <body>
    globals.css             tokens, the --u scale unit, resets, type utilities
    page.tsx                "/" public homepage
    (auth)/layout.tsx       Auth stage + shared AuthPanel + 690x986 form box
    (auth)/login/page.tsx   Login (reads ?state=error in dev)
    (auth)/signup/page.tsx  Create Account
    dashboard/page.tsx      protected dashboard
    projects/page.tsx       protected project list and create form
    projects/[id]/page.tsx  protected project detail and members
    projects/[id]/tasks/page.tsx          protected task list, filters and create form
    projects/[id]/tasks/[taskId]/page.tsx protected task detail, checkpoints and comments
    projects/[id]/requests/page.tsx          protected request list, filters and submit form
    projects/[id]/requests/[requestId]/page.tsx protected request thread, edit/resubmit and review
  components/
    homepage/               SiteNav, Hero, TrustedBy, Benefits, Points, SiteFooter
    auth/                   AuthPanel, AuthHeader, DividerOr, SignupForm, LoginForm
    ui/                     TextField, Checkbox, PrimaryButton, SecondaryButton,
                            SocialButton, Badge, BackLink, Arrow, FormError, CactusSpine
    dashboard/              Workspace, Sidebar, ProjectSwitcher, LogoutButton,
                            PipelineStrip, MascotEmpty
    projects/               ProjectForm, AddMemberForm, RemoveMemberForm,
                            DeleteProjectForm
    tasks/                  TaskCreateForm, TaskControls, CheckpointControls,
                            CommentForm
    requests/               RequestCreateForm, RequestControls, RequestCommentForm
  lib/auth/                 session.ts, backend.ts, credentials.ts, actions.ts, validation.ts, user.ts
  lib/dashboard/data.ts     server-loaded projects, tasks and task requests
  lib/projects/             data.ts (project and member reads), actions.ts (Server Actions)
  lib/tasks/                data.ts (task, checkpoint and comment reads), actions.ts
  lib/requests/             data.ts (request and threaded comment reads), actions.ts
  app/api/auth/clear-session/  clears the local cookies and redirects
  proxy.ts                  route protection (Next 16 proxy, checks that a session cookie exists)
scripts/                    visual / geometry / functional / responsive checks
public/assets/              homepage/, auth/ and dashboard/ assets, copied from Figma
```

## Tokens and assets

Every palette colour lives in `src/app/globals.css` as a CSS custom property and
components never hard-code a hex value. There are five groups:

- **App**: `--page` and `--brand` (the cream background and the green the focus
  outline uses), `--ink`, `--field`, `--error`.
- **Framed screens**: `--auth-bg`, `--auth-line`, `--auth-ink`, `--auth-text`,
  `--auth-placeholder`, `--auth-on-ink`. The login, create account and dashboard
  frames share this palette, so the dashboard reuses the auth set rather than
  duplicating it.
- **Dashboard only**: `--dash-cream`, `--dash-muted`, `--dash-head`,
  `--dash-badge`, `--dash-line`, `--dash-avatar-ink`, `--dash-cream-tint`.
- **Homepage** (`design/homepage/README.md` §2.1): `--home-bg`, `--home-ink`,
  `--home-muted` (`#6e6e6e`, section labels), `--home-muted-body` (`#6f6f6f`,
  point body copy — the two greys are distinct in Figma), `--home-accent`,
  `--home-on-accent`, `--home-nav-pill`, `--home-nav-pill-fallback`. The nav
  pill's glass rim gradient and inner glows stay in `SiteNav.module.css` because
  they are one effect's recipe, not reusable palette values.
- **Interaction tints**: `--auth-ink-tint`, `--auth-ink-tint-strong`,
  `--auth-ink-tint-press`, `--error-tint`, `--error-tint-strong`,
  `--error-line-soft`, `--auth-halo`.
- **Management surfaces** (derived from the palette with `color-mix`):
  `--surface-line` and `--surface-line-strong` (warm soft card borders),
  `--surface-shadow` and `--surface-shadow-sm` (subtle card elevation) and
  `--field-ring` (the 3 px green input focus ring).

`:root` also sets `color-scheme: light`, `accent-color` and `caret-color` to
`--auth-ink`, and `::selection` uses `--auth-ink` on `--auth-on-ink`, so native
controls and browser chrome stay on the single light palette instead of the UA
defaults (recorded in `DEVIATIONS.md`).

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
renders it (see `DEVIATIONS.md`). `public/assets/dashboard/` holds two vectors: the 250×72 sidebar wordmark and
`mascot-cat-cactus.svg`, the 290×280 cat-cactus mascot used by empty states. It is
derived from `auth/panel-mascot.svg` — illustration paths and the four paint
gradients only, dropping the auth panel background, the wordmark and the grain
filter, with `viewBox="60 60 290 280"`. The dashboard's textured panels — the
sidebar and the "Security reminder" — are drawn from the same contour crops the
homepage and auth panels use. The signed-in product ships no bitmap of its own.
`frontend/design/dashboard/README.md` §5 lists the three slots and the file each
one takes.

## The `--u` scale unit

**Every framed screen is 1440×1024 at 1×**, so its Figma px are CSS px as
written: the login (`45:234`) and create account (`82:673`) frames. The
signed-in product is fluid and pins `--u` to `1px` in `Workspace.module.css`, so
its design px are plain CSS px too.

```css
:root {
  /* One CSS px of a 1440x1024 design frame, fitted to BOTH axes. */
  --u: max(0.35px, min(calc(100vw / 1440), calc(100vh / 1024), 2px));
}
```

Every dimension is written as `calc(<framePx> * var(--u))`, so the whole design
scales proportionally with the window. Because the unit is the **smaller** of the
two fits, the frame always fits both axes.

The auth subtree overrides `--u` with the same fit on its own stage:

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
form box at (720,19). The signed-in shell is not fixed: `Workspace` fills the viewport
with a 232 px sticky sage rail and a content column capped at 1112 px, and the page scrolls
vertically when the content is taller than the window (the management routes scroll at every
desktop height; the dashboard scrolls below 801 px tall).

| Window | Auth `--u` | Auth frame |
|---|---|---|
| 1440×1024 | 1px | 1440×1024, pixel-exact |
| 1366×768 | 0.75px | 1080×768, centred horizontally |
| 1920×1080 | 1.055px | 1518×1080, centred horizontally |
| 1024×768 | 0.711px | 1024×728, centred vertically |

A width-only unit (`100vw / 1440`) overflowed vertically as soon as the window
was shorter than the frame, and that vertical scrollbar then made `100vw` wider
than the client area, adding a horizontal one too. Above 1024px the auth frames fit
both axes; the signed-in shell and the homepage scroll vertically by design and must show
no horizontal overflow. `npm run check:responsive` asserts that on the three auth views,
the homepage, the dashboard and the project, task and request routes across five desktop
viewports, and the compact rules below at 1024, 768 and 390.

Every auth frame draws its 1px strokes as one CSS px, so borders are
`calc(1 * var(--u))` throughout. The homepage is a scrolling page and is the one
place that uses a different unit (`--hu`, below).

## Compact layout (`max-width: 1024px`)

Below desktop the fixed auth frames reflow instead of scaling down to unreadable
sizes, and the signed-in rail becomes a compact top bar. The auth stage stays a normal
scrolling column with a readable base unit (`1px` in the auth forms). The signed-in
`Workspace` already works in plain pixels: the 232 px rail becomes a static top bar with
two rows (`brand switch`, then `nav identity logout`), and at **560 px and below** it
reflows to three rows (`brand switch`, `nav nav`, `identity logout`) with the identity
divider restored. DOM order matches that visual order in both layouts. The management
screens' main and side columns stack into one 100% column capped at 860 px; the dashboard's project grid drops to one column. Auth hides the
decorative `AuthPanel` and centres the form in a 480 px card with stacked social buttons
and name fields. The homepage switches to a single-column flow: logo and CTA only in the
header (the nav pill is hidden), fluid hero title and aspect-ratio scene, wrapped trusted
logos, stacked point cards and a stacked footer without the decorative cactus. Compact
controls are at least 44 px tall (including the skip link), visible text is at least 13 px,
and the tokens and focus rings are unchanged. Desktop geometry and visuals above 1024 px are
untouched by the compact rules.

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
and is exported uncropped at 1030×639), and the footer's panel texture and cactus are two more
(the cactus is hidden at compact widths). The trusted-by DiracAI logo is the only remaining
bitmap, because Figma still embeds two rasters in it rather than drawing it as paths.

The page is a 2970 px scrolling document, so it uses a width-only scale unit instead of the
auth `--u`:

```css
--hu: min(calc(100vw / 1440), 1px);
```

Tying it to viewport height, as `--u` does, would shrink the whole page on short windows for no
benefit; the 1 px cap stops it growing past native size on wide ones. There is no mobile or
tablet Figma frame, so at 1024px and below the page switches to the single-column compact
layout described above instead of scaling the desktop frame down.

Three homepage-only faces are loaded in `HomePage.tsx` (not the root layout): Crimson Text
(display and serif body), Plus Jakarta Sans (the benefits subline) and the supplied **Cactus
Sandwich Plain FM**, self-hosted from `src/app/fonts/` with `next/font/local` and used for "Our
Socials:". Point body copy reuses DM Sans at `opsz 14`. Scoping the faces to the homepage keeps
the auth and signed-in routes to DM Sans alone. Homepage images use intrinsic `width`/`height`,
`decoding="async"` and `loading="lazy"` below the fold; the hero scene and the auth panel texture
are high priority. Links to the heavy prerendered homepage disable prefetch so the auth pages do
not download homepage images. All other `<img>` tags carry intrinsic dimensions and async
decoding too.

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

`/dashboard` is session-gated and renders the signed-in fluid shell in place of the old
scaled `144:125` frame, keeping the same visual language (DM Sans, cream/sage, bordered
panels) while rendering only the signed-in user's persisted data. `Workspace.module.css` holds
the shell (`--u: 1px`, `min-height: 100vh`), the 232px sage rail and the 1112px-capped content
column. The dashboard follows the "Needs you first" order: the largest element at the top is the
cross-project queue, and below it only the user's project cards.

- `Workspace.tsx` — the shared signed-in shell: a "Skip to main content" link, the sticky
  sage rail and the scrolling content column. The dashboard, project, task and request
  screens render inside it, so the shell lives in `Workspace.module.css` once.
- `Sidebar.tsx` — the 232px textured sage rail: the 148px-wide wordmark (250:72 ratio) inside
  a brand link to `/dashboard` with hover and press rail tints, the `ProjectSwitcher`, a
  `<nav aria-label="Primary">` with two 42px rows (Overview, Projects; the current one filled
  cream), and the identity block plus Log out button pinned to the bottom edge — the 36px
  initials disc, name and address (wrapped before the `@`).
- `ProjectSwitcher.tsx` — a labelled select of the user's projects that navigates to the
  chosen project. The picked project stays shown while the route transition runs, the select
  is disabled and `aria-busy` until it lands, and its `title` names the current project and
  role. Shows an error message and "Try again" (`router.refresh()`) when the project list
  failed to load, and an empty state with a "Create one" link when there are no projects.
- `PipelineStrip.tsx` — four equal segments (To-Do, In-Progress, In-Review, Done), count above
  label, each a link to `/projects/[id]/tasks?status=<status>`; the active segment fills sage
  with cream text and carries `aria-current="page"`. It reflows to a 2×2 grid at 560 px and
  below. Used on the dashboard project cards, the project detail and the task list.
- `MascotEmpty.tsx` — the shared empty state: the cat-cactus mascot, one sentence and one
  role-aware link (`min-height: 44 px` and full-width up to 320 px on compact).
- The queue panel (`Needs you`) lists only items the signed-in user can act on now, across every
  project and merged per project role: for Admin projects, In-Review tasks with all checkpoints
  complete (approvable), open requests, and In-Review tasks with incomplete checkpoints (can be
  sent back, not approved); for Team Member projects, the user's own requests in
  `changes requested` plus their own To-Do and In-Progress tasks. A Member's In-Review task is
  never listed. Order is Admin items first (approve, review, return), then `changes requested`,
  In-Progress and To-Do, oldest `updated_at` first inside each group. Each row names the item,
  its project and the blocker in plain words (`Rosa's task is waiting on your approval`,
  `Rosa's request needs your review`, `An unassigned task was submitted with checkpoints still
  open`, `Your request was sent back for changes`, `Your task is in progress`, `Your task is
  ready to start`) and links to the item ending in Review / Revise / Continue / Start; there is
  no inline approve. An empty queue shows "Nothing needs you right now…" in
  `MascotEmpty` with one role-aware action (`Open your tasks`
  for an Admin, `Submit a request` for a Team Member, `Create a project` for a user with no
  projects).
- The project cards show up to six projects with role badge, description, the `PipelineStrip`
  counts and `Open project` with an arrow; a `View all projects` link with an arrow appears when the user belongs to more
  than six.
- The old summary cards, project table, task request list, column headings, welcome headline
  and inert demo panels (Access keys, Activity, Settings, Review access, Security reminder) are
  removed rather than left dead. The sidebar's Projects row links to `/projects`.
  `frontend/design/dashboard/README.md` remains the measured spec for the boxes, type and
  colour the build keeps, plus the one calibrated tracking value.

The dashboard's project grid is two columns at desktop (fluid, `minmax(0, 1fr)` pairs), so
1280–1366 px desktop windows show no horizontal overflow; the page scrolls vertically instead.
The rail stays sticky, so its identity and Log out remain in view while the content scrolls.

`lib/dashboard/data.ts` runs on the server: `loadDashboard()` calls `GET /api/projects` with the
stored session, pages through the project list, then reads each project's tasks and task
requests across every DRF page (status, assignee, requester and unassigned filters stay
server-side) and derives the per-project `PipelineCounts` and the merged queue. The API is
unchanged; no endpoint was added. A Django rejection or an unavailable API renders the
dashboard's error panel; a rejected session goes through `/api/auth/clear-session`, exactly as
the identity call does.

## Projects

There is no Figma frame for these routes. Both pages render inside `Workspace`, so they keep the
signed-in sage rail, content column, type scale and tokens. All
mutation goes through Server Actions; the browser never calls Django.

- `/projects` lists every project the signed-in user belongs to, each row linking to its detail
  page and carrying the caller's role badge. A 330-wide "New project" panel renders
  `ProjectForm`; creating one redirects to its detail page. With no projects the list shows
  `MascotEmpty` ("You are not a member of any project yet…") with a `Create a project` link to
  the form.
- `/projects/[id]` loads the project and its members server-side. The main column opens with a
  "Task pipeline" panel carrying `PipelineStrip` (real counts across every task, each segment
  linking to the task list filtered to that status). Admin controls are shown only when the
  project payload's `role` is `admin`: an edit form, the members' Remove buttons, the
  add-by-email form and the typed-name delete panel. A Team Member sees the project, its details,
  the pipeline strip and the member list read-only. Django still rejects any mutation the role
  does not permit.
- The delete button stays disabled until the typed name matches the project name; the action
  sends it as `confirm_name`, and Django validates it again.
- `lib/projects/actions.ts` holds `createProjectAction`, `updateProjectAction`,
  `deleteProjectAction`, `addMemberAction` and `removeMemberAction`. Each reads the stored session
  and CSRF token, calls the private API with `sendJson`, and redirects to a fresh server render on
  success; failures return a message for `useActionState`.
- `lib/projects/data.ts` pages through `/api/projects` and `/api/projects/{id}/members` and reads
  the project payload. The member-removal copy states the backend effect: the removed member's
  tasks are unassigned and return to `To-Do` in the same transaction.
- An expired session clears through `/api/auth/clear-session`, as on the dashboard; a `404` from
  the project read renders a "not found or not a member" message.

The projects, tasks and task request screens share one control scale and the
`components/ui` primitives: `PrimaryButton` (compact 40 px CTA, fit-content),
`SecondaryButton` (40 px outline actions), `BackLink` (header parent link), `Badge`
(role and status pills), `FormError` (inline `role="alert"` message) and `TextField`
(60 px field: its floating-label default is used on the auth frames, and its `stacked`
variant puts the label above a soft-bordered input on the signed-in forms). Action-row
selects are 40 px; filter pills are 30 px; form fields and the creation forms' assignee
select are 60 px. The forms reserve 8 px above the first field. Rows, pills and buttons
share hover, active, disabled and pending (`aria-busy`) states with 140–160 ms colour
transitions, and focus comes from the global `:focus-visible` outline; management inputs
add the green `--field-ring` on focus. Titles and list rows wrap anywhere and clamp to two
lines instead of truncating at one. A failed screen read renders the shared full-page
`message` block with a "Try again" link rather than an unstyled `<main>`; form validation
errors carry a matching `id` and are wired to their field with `aria-describedby`.

Management panels and rows sit on `--field` cards over the `--auth-bg` canvas with warm
`--surface-line` borders and `--surface-shadow` / `--surface-shadow-sm` elevation; panels
have a 10 px radius and a ruled header (18 px medium heading, optional count meta). Inputs,
textareas, selects and the delete confirmation field share the stacked label, 1 px
`--auth-line` border, 6 px radius and `--auth-bg` fill; buttons use 6 px radii and 500-weight
labels, while status badges and filter pills are fully rounded. `/projects` adds a list
header with the project count, a monogram tile per project, the role badge and a trailing
arrow. `/projects/[id]` makes Tasks the filled header CTA beside the outline Requests link,
shows the member count in the Members header and gives each member an initials avatar. The
member address wraps before the `@` and anywhere else it does not fit instead of
ellipsising, so the full email and join date stay legible at compact widths; the
Delete project panel keeps the neutral card surface and only reveals the error border on
hover or focus-within; its confirm button stays an outline until enabled and hovered/active.
Back links are 34 px bordered chips.

## Tasks

There is no Figma frame for these routes; they reuse the projects pages' `Workspace` shell,
content column, panels and tokens. The browser never calls Django: reads are Server
Components and every mutation is a Server Action.

- `/projects/[id]/tasks` loads the project, its members and the task list server-side. Rows carry
  the title, assignee or "Unassigned", checkpoint progress, creation date and status, and link to
  the task detail. Filters are plain links or a GET form for `status`, `assignee` and
  `unassigned`, so they work without client JavaScript.
- The Admin sees the 330-wide "New task" panel: title, optional description and an assignee
  select limited to Team Members; creating one redirects to its detail page. Team Members see
  the list without that panel.
- `/projects/[id]/tasks/[taskId]` shows the description, checkpoints and flat comment thread.
  Controls follow the caller's role and Django's rules: only the Admin assigns, reassigns or
  unassigns; only the assignee completes checkpoints and moves `To-Do → In-Progress →
  In-Review`; only the Admin approves `In-Review → Done` or returns it to `In-Progress`. The
  issuer (the Admin, or the requester for a task created from a TR) adds up to five checkpoints;
  the form disappears at the limit. Every member can comment.
- The approval button is disabled while a checkpoint is incomplete, and Django independently
  rejects the transition. Assignment resets to `To-Do` when a task is unassigned.
- `lib/tasks/data.ts` pages through `/api/projects/{id}/tasks` and `/api/tasks/{id}/comments`
  and reads the task's checkpoints and detail payload. It validates the status and assignee
  filter values before calling Django.
- `lib/tasks/actions.ts` holds `createTaskAction`, `updateTaskAction` (assignment and status),
  `addCheckpointAction`, `updateCheckpointAction` and `addCommentAction`. They reuse
  `lib/auth/credentials.ts`, forward to Django with `sendJson`, and revalidate the list and
  detail routes; errors return a message for `useActionState`.
- The project detail header links to the task list, and the task list states the member-removal
  effect: removing a member unassigns their tasks and returns them to `To-Do`.
- `/projects/[id]/tasks` opens with a Task list header (heading plus result count), the
  four-segment `PipelineStrip` (same counts as the project detail, the active status segment
  filled and `aria-current="page"`), which is also the status filter (each segment links to
  `?status=<status>`). The toolbar below it holds only the `All` and `Unassigned` pills (each
  carrying `aria-current="page"` when active), a `Clear filters` link while any filter is
  active, and the assignee select beside its visible label and a `SecondaryButton`. Task rows show the
  assignee's initials avatar, the `CactusSpine` (one slot per real checkpoint, filled as they
  complete; nothing at zero) beside the `complete/total checkpoints` count and the status `Badge`
  centred on the right. A project with no tasks shows `MascotEmpty` with a role-aware action
  (Admin `Create the first task` to the new-task panel, Team Member `Submit a request`); a
  filter that matches nothing shows `MascotEmpty` with `Show all tasks`.
- `/projects/[id]/tasks/[taskId]` shows the description, checkpoints and flat comment thread in
  the left column and a right rail (desktop) with Details (Status, Assignee, Issuer, linked
  Project), the Admin-only Assignment form and Actions (the status transitions, or a plain hint
  when none apply). The Checkpoints header pairs the `CactusSpine` with the completion count. At
  1024 px and below the rail stacks after the content and the Actions panel becomes a fixed
  bottom bar (the rail reserves `padding-bottom` for it) holding the same buttons, so the
  decision stays reachable while the top bar stays static and the two never collide. The
  approval button is disabled while a checkpoint is incomplete with the hint "Every checkpoint
  must be complete before Done", and Django independently rejects the transition. A Team Member
  sees "Waiting for the Admin to review this task" while it is In-Review; other roles/statuses
  read "No actions are available to you at this status".

## Task Requests

These routes reuse the same `Workspace` shell, card headers, task rows, badges and thread styles,
including author avatars in the thread and a ruled "Task request list" header with count above the
status toolbar. Reads are Server Components; every mutation is a Server Action.

- `/projects/[id]/requests` lists the project's task requests with plain-link status filters
  (`open`, `changes requested`, `accepted`, `rejected`). Rows show the requester, date and status.
  Team Members get the 330-wide "New request" panel with a title, description and optional first
  comment; the Admin sees the list with a note that requests come from Team Members. With no
  requests the list shows `MascotEmpty`: a Team Member gets "No task requests yet. Ask for what
  you need from the Admin." with a `Submit a request` link to the form; an Admin gets "No task
  requests yet. Team Members submit them here for your review." with `See the task list`. A
  status filter that matches nothing shows `MascotEmpty` with `Show all requests`.
- `/projects/[id]/requests/[requestId]` shows the description and the threaded comment history in
  the left column and, on desktop, a right rail with Details (Status, Requester, linked Project,
  Opened) and the allowed actions: the requester's edit form and Resubmit request button while
  the request is `changes requested`, or the Admin's Review form (request changes, reject, accept)
  while it is `open`; other states show a plain hint. Replies are indented under their parent;
  every comment carries its author and date, and the Admin's request-changes and rejection
  reasons append to the same thread. At 1024 px and below the rail stacks and the actions panel
  becomes a fixed bottom bar; the rail reserves the full bar height (up to 60 vh plus 24 px) so
  the Details panel above it is never hidden behind the bar.
- A Team Member can comment and reply on any request; only the requester can edit (title and
  description) and resubmit, and only while the status is `changes requested`. The Admin's review
  panel appears while the request is `open`: request changes (comment required), reject (optional
  reason) or accept, which creates the task and redirects to it. Django re-checks both roles and
  the current status on every action.
- `lib/requests/data.ts` pages through the request list and its comments, validates the status
  filter, and assembles the comment tree. `lib/requests/actions.ts` holds
  `submitRequestAction`, `updateRequestAction`, `resubmitRequestAction`, `reviewRequestAction`
  and `addRequestCommentAction`; they reuse `lib/auth/credentials.ts` and revalidate the list and
  detail routes. The optional first comment is omitted from the payload when blank because Django
  rejects an explicitly blank value.
- The project detail header links to the request list beside the task list. The project detail's
  "Task pipeline" panel and the task list's pipeline strip link each segment to
  `/projects/[id]/tasks?status=<status>`; the request list carries no pipeline strip because the
  counts cover tasks only.

## Auth flow

- `lib/auth/actions.ts` — `loginAction`, `signupAction`, `logoutAction` (`"use server"`), used through `useActionState`. Failure returns `{ error, ...values }` so the typed email survives; a wrong password and an unknown email return the same message.
- `lib/auth/backend.ts` — server-only Django client. It calls `GET /api/auth/csrf`, then `POST /api/auth/register` or `/login`, and later `/api/auth/me` and `/logout`, with a 15-second timeout. It sends `X-CSRFToken` and `Origin`, and maps `409`/`401`/unreachable responses to form messages. The browser never sees the backend URL.
- `lib/auth/session.ts` — stores `sessionid` and `csrftoken` as `HttpOnly`, `SameSite=Lax` cookies, `Secure` in production. Session lifetime is fixed by Django at 7 days, or 30 days with Remember Me.
- `src/proxy.ts` — redirects a request without a `sessionid` cookie from `/dashboard/*` to `/login`, and a request with a cookie away from `/login` and `/signup`. It does no backend I/O; Django remains the authority.
- `app/api/auth/clear-session/route.ts` — deletes the local cookies and redirects to `/login`.
- There is no refresh endpoint and no local token verification. When `/api/auth/me` rejects the session, the dashboard goes to `/api/auth/clear-session` and renders the login page; an unauthenticated request is never shown dashboard data.

## Checks

Start the full stack first (`cd frontend && npm run up`, default port 3000). The scripts
default to `BASE_URL=http://localhost:3100`; override it if your port differs.

```bash
BASE_URL=http://localhost:3000 npm run check:geometry     # auth frame assertions, +-0.5 px
BASE_URL=http://localhost:3000 npm run check:functional   # auth, dashboard, projects, tasks and requests
BASE_URL=http://localhost:3000 npm run check:visual       # auth frame screenshots + pixelmatch
BASE_URL=http://localhost:3000 npm run check:responsive   # fluid shell + compact reflow (8 sizes)
BASE_URL=http://localhost:3000 npm run check:v1           # two users, two projects, API matrix and UI journeys
```

`check:geometry` measures the auth frames at 1440×1024 (their frame size, where `--u` is exactly
1) and the management screens' shared control heights. The dashboard's geometry and visual
checks are retired: the signed-in product is the fluid sage-rail shell, not a fixed frame, so
the dashboard is covered by the functional journey, the responsive audit and the v1 run instead.
The projects, tasks and task request screens have no reference frame, so they have no
frame-coordinate assertions; the geometry script checks only their shared control heights
(compact CTA, filter pill, form field and select) and the form's top clearance (8 px), and the
functional journey and responsive audit cover the rest: the project detail and task list
pipeline strips (four links to filtered task lists), the task detail and request detail right
rails (Details and Actions panels), the compact fixed action bars (at 390×844 the bar sits on
the viewport bottom and the rail's padding keeps the panel above it clear) and the cactus
spine (one slot per checkpoint).

`check:functional` also drives the project, task and task request journeys through the UI: create
and edit a project, add a member, see the dashboard row link, create a task with an assignee, add
five checkpoints and confirm the limit, comment as both roles, complete the checkpoints and move
the task to review, approve it as the Admin, confirm a Team Member gets no Admin controls, submit
a request with a first comment, reply in the thread, request changes, edit and resubmit, accept
it into an assigned task, reject another with a reason, remove the member to see their tasks
unassigned and their request history retained, and delete the project through the typed-name
form. `check:responsive` seeds a project, task and request through the API (registering a
throwaway Team Member for the request), audits the home, auth, dashboard, project list/detail,
task list/detail and request list/detail routes at five desktop and three compact viewports.
On desktop the shell is fluid: the routes must have no horizontal overflow, the stage must sit
inside the client width and no scrollbar may widen the content column; vertical scrolling is
expected. Compact viewports assert no horizontal overflow, text >= 13px and 44px targets.
The script removes the project again. `check:v1` signs up two fresh users, gives each a project of
their own, joins one to the other's project, and asserts the permission matrix and project isolation
through the API (`401` without a session, `404` for non-members, `403` for Admin-only actions) and
through the interface. It then drives the full Task Request lifecycle and task review flow through
the UI as both users, removes the member to verify unassignment and retained history, and deletes
the project to verify the cascade while the other project stays intact. `check:visual` captures
the two framed auth views at 1440×1024 with `deviceScaleFactor: 2`, so each screenshot is
2880×2048, and writes `frontend/visual-checks/mine/<view>.png`; each view also gets a diff at
`frontend/visual-checks/diff/<view>.png` and a percentage of differing pixels. The dashboard frame
is no longer captured; its reference export shows the retired fixed-frame demo layout.

Expected acceptable differences: font anti-aliasing, grain speckle (phase, not
amplitude) and sub-pixel border snapping.

Results of the last run: `frontend/visual-checks/RESULTS.md`.
