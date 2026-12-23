# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Individuals and small teams organising project work. Within each project a user acts as
either **Project Admin** (the creator) or **Team Member** (an existing account added by the
Admin). A single user can be Admin of one project and Team Member of another and can belong
to several projects. There is no platform-wide administrator.

- **Project Admin** organises work: manages project details and membership, creates and
  assigns tasks, defines task checkpoints, reviews Task Requests (TRs) and approves or
  returns submitted work.
- **Team Member** proposes work through TRs, works on tasks assigned to them, completes
  checkpoints and comments on tasks and TRs.

The product is intended for real small teams, not only as a learning/portfolio build.

## Product Purpose

CATCUS is a full-stack project and task management application for individuals and small
teams. Admins organise projects, members and tasks; Team Members submit Task Requests and
complete assigned work; both roles track progress through checkpoints and review. Success
for v1 is a complete, verified end-to-end workflow (registration through task approval and
project deletion) with clean, consistent UI — documented honestly, with its limits stated.

## Positioning

A **request-gated task workflow**: work enters a project through Team Member Task Requests
that an Admin must review, request changes on, accept or reject, and an accepted TR
atomically becomes a task assigned to its requester. Progress is then tracked through four
task statuses and zero to five checkpoints, with Admin approval required for `Done`.

## Operating Context

- Local development: `cd frontend && npm run up` (PostgreSQL + Django + Next.js) or
  `npm run dev` against a running backend; `docker-compose.yml` provides the database.
- Automated checks from `frontend/`: Django tests, ESLint, `tsc`, `next build`, and
  Playwright scripts `check:geometry`, `check:functional`, `check:visual`,
  `check:responsive` and `check:v1` (two users, two projects, full permission matrix and
  lifecycle).
- Deployment target: Vercel Services (public Next.js `web`, private Django `api`) with Neon
  PostgreSQL. Preview deployments cannot authenticate without Preview-scoped variables.
- Design references are Figma frames recorded in `docs/FRONTEND.md`, `DEVIATIONS.md` and
  `STYLE.md` (Figma file `9PVbL6xhwz69CZuLyqpodL`); the management screens reuse the
  dashboard frame structure with CSS Modules and the shared token set.
- The browser talks only to Next.js; Next.js server code calls the private Django API.
  Django is the sole authority for identity and authorization.
- Seeded demo login: `andrewmartin@catcus.com` / `Password@12`.

## Capabilities and Constraints

Implemented in v1:

- Email/password registration, login (with Remember Me), logout, current-user lookup and
  protected routes using Django database-backed sessions (7-day, or 30-day with Remember Me)
  and CSRF; HttpOnly cookies on the Next.js origin.
- Projects: create, list, view, edit and hard-delete with typed-name confirmation; hard
  delete cascades memberships, tasks, TRs, comments and checkpoints.
- Membership: Admin views members, adds existing accounts as Team Members, removes members.
  Removing a member unassigns their tasks and returns them to `To-Do` without rewriting TR
  history.
- Tasks: Admin creates tasks with a title and description and optionally one eligible Team
  Member assignee; zero to five checkpoints defined by the issuer and completed by the
  assignee; statuses `To-Do`, `In-Progress`, `In-Review`, `Done`; `Done` requires all
  checkpoints complete and Admin approval; comments are flat.
- Task Requests: Team Member submits a TR with title and description; statuses `open`,
  `changes requested`, `accepted`, `rejected`; threaded comments with author and timestamp;
  requester edits/resubmits a `changes requested` TR; Admin requests changes, rejects
  (optional reason stored as latest comment) or accepts atomically into a task assigned to
  the requester; `Task.source_tr` links the task to its TR.
- Dashboard shows persisted projects, tasks and TRs for the signed-in user; management
  screens live at `/projects`, `/projects/[id]`, `/projects/[id]/tasks`, `/projects/[id]/tasks/[taskId]`,
  `/projects/[id]/requests` and `/projects/[id]/requests/[requestId]`.
- Public homepage at `/`; Google/GitHub sign-in buttons are intentional no-ops; the signup
  terms checkbox is client-validated with no linked terms page or persisted consent.

Terminology: **Project Admin** (`admin`), **Team Member** (`team_member`), **Task Request
(TR)**, **checkpoint**, and the exact status strings above.

Constraints and deliberate exclusions (v1 out of scope): invitations for non-existing
accounts, notifications, access keys, activity feed, real-time collaboration, chat, task
attachments, billing, reporting, native mobile apps, calendar integrations, OAuth/social
sign-in, due dates, priorities, project recovery/soft delete, platform-wide admin, task
deletion and title/description editing in the UI (the API supports both), TR-to-task links
in the request UI, paged request threads.

Undecided / deferred: backup, retention, structured logging, rate limiting, password
policy, performance targets and uptime SLA; whether due dates or priorities are added in a
later release.

Application-enforced invariants (not database-enforced): five-checkpoint limit, assignee
eligibility, exactly one Admin per project, valid status transitions, one assignee per
task.

Technical constraints: one Django modular monolith (`config`, `accounts`, `projects`,
`tasks`); DRF JSON over HTTP; PostgreSQL via Django ORM and migrations as the only schema
authority; Django migrations initialize a fresh database reproducibly; no Tailwind — CSS
Modules plus `globals.css` tokens and the `--u` frame scale unit; no second backend.

### Working Constraints

- **Scope:** `/dashboard`, `/projects`, `/projects/[id]`, tasks list and detail, requests list and detail.
- **Do not change:** homepage, login, signup, anything under `components/auth` or `components/homepage`.
- **Shared tokens:** `globals.css` tokens and `components/ui` are shared with auth. Add new app-scoped tokens or variants; never change existing defaults.
- **Frontend only.** No backend or schema changes.
- **No invented features or data:** no due dates, priorities, activity feed, trends or fake metrics.
- **CSS Modules only.** No Tailwind, no shadcn, no new UI library.
- **Keep intact:** form field ids, names, ARIA wiring and Server Actions.
- **Retired frame:** the Figma dashboard frame is retired; its geometry and visual checks may be replaced for the dashboard only.
- **Brand stays:** green `#294936`, cream `#fff4e0`, cactus wordmark, DM Sans.
- **Auth is Django sessions;** ignore README mentions of FastAPI/JWT.

## Brand Commitments

**Fixed** (user-confirmed): the CATCUS / "Catcus" name, the cactus mascot and persona, the
cream/green palette and typography, and the existing Figma-derived homepage and auth
frames (the dashboard frame is retired). Existing assets in `frontend/public/assets/` and
`frontend/design-assets/` are binding visual references; do not run SVGO on them
(grain/blur filters break). The homepage (`4:2`), create-account (`82:673`) and login
(`45:234`) frames are 1440×1024 or 1440-wide at 1×. Copy keeps the designed `Catcus`/`Cactus` spelling
as-is.

Voice: restrained, welcoming product copy on the public and auth screens; precise,
workflow-oriented labels on management screens.

## Evidence on Hand

- Requirements and scope: `docs/SRS.md`; architecture: `docs/ARCHITECTURE.md`; schema:
  `docs/DATABASE_DESIGN.md`; API contract: `docs/API_SPECIFICATION.md`; frontend build:
  `docs/FRONTEND.md`; deployment: `docs/DEPLOYMENT.md`; known gaps: `docs/LIMITATIONS.md`.
- Figma frame deviations and reproduction limits: `DEVIATIONS.md`; detailed frame
  measurements: `STYLE.md` (auth and dashboard sections superseded by 1× frames).
- Verification results: `frontend/visual-checks/RESULTS.md` (74/74 Django tests, 36/36 v1,
  70/70 functional, 204/204 geometry, 54/54 responsive; visual diffs recorded), plus
  reference screenshots/assets under `frontend/visual-checks/` and `frontend/public/assets/`.
- Local study notes: `KNOWLEDGE.md` (untracked local notes, partially stale after later
  features).
- No real users, testimonials, case studies, press, analytics, benchmarks or production
  usage data exist; do not fabricate any.

## Product Principles

1. **Requests gate work.** Team Members propose through Task Requests; only an Admin's
   acceptance turns a request into an assigned task, atomically.
2. **Roles belong to the project, not the platform.** A user's role is per project; there
   is no global admin, and project isolation is enforced for every read and write.
3. **Django is the sole authority.** Identity, authorization and project-scoped permissions
   are decided by the backend; Next.js route checks and UI gating are UX only; the browser
   never calls Django directly.
4. **State transitions are explicit and history is preserved.** Statuses move only through
   allowed transitions; TR comments are persistent threaded history; member removal resets
   tasks but never rewrites TR history; failure never leaves partial state.
5. **Stay honest about limits.** Document real limits, keep verification checks
   passing, and avoid claims or features beyond the agreed v1 scope.

## Accessibility & Inclusion

Target WCAG 2.2 AA for the implemented interface (SRS NFR-03): core workflows usable on
desktop and mobile-sized screens; meaningful accessible names on form controls; full
keyboard operation; visible `:focus-visible` outline (2 px brand green, 2 px offset) on
inputs, buttons, links and the custom checkbox; states expressed beyond colour alone
(pending via `aria-busy`, error text, focus outline); password show/hide control; responsive
audit asserts no scrollbars across six viewport sizes.
