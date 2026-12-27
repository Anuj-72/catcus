# Current limitations

CATCUS currently implements the Figma homepage, the authentication surface, the dashboard and the projects, tasks and task request screens: signup, login, session-backed dashboard entry and logout work end to end against PostgreSQL and are deployed on Vercel Services + Neon. The dashboard shows the signed-in user's persisted projects, tasks and task requests; `/projects` and `/projects/[id]` create, edit and delete projects and manage membership, and `/projects/[id]/tasks` creates, assigns and works tasks with checkpoints and comments. Task Requests are surfaced at `/projects/[id]/requests`: Team Members submit and reply in a threaded history, and the Admin requests changes, accepts or rejects. This document records what the system does not do yet.

## Authentication and security

- No rate limiting, lockout or backoff on registration or login. Credentials can be brute-forced.
- Password policy is only the 8–128 character bound. No common-password or breached-password screening.
- No MFA, email verification or password reset.
- No OAuth. The Google and GitHub buttons are intentional no-ops.
- No session inventory, per-device listing, logout-all or global invalidation.
- No security-header policy (CSP, HSTS, frame protection) beyond framework defaults.
- `DJANGO_SECRET_KEY` is a single shared secret. Rotation invalidates every session; there is no key ID or overlap window.
- CSRF is implemented between Next.js and Django and on Server Actions, but a future cookie-authenticated Route Handler that mutates data must add its own origin check.

## Sessions

- Session lifetime is fixed at login: 7 days by default, 30 days with Remember Me. Active use does not extend it.
- Expired `django_session` rows are removed only by Django's `clearsessions` command. No scheduled cleanup job exists.
- There is no refresh token, so a session cannot be extended without signing in again.
- Inactive accounts are rejected on the next `/api/auth/me` call; there is no push invalidation.

## Operations and deployment

- Production uses Vercel Services with Neon and is verified. Preview deployments build with an in-memory SQLite fallback and cannot authenticate, because they receive no Production-scoped credentials.
- Secrets live in Vercel environment variables. There is no dedicated secret manager, rotation procedure or expiry.
- The build hook migrates the database before a deployment serves traffic, but a rollback reverts code only. An older deployment can run against a newer schema, so migrations must stay additive.
- No backups, retention policy or restore rehearsal. Neon's free plan offers a single manual snapshot.
- No structured logging, metrics, tracing or alerting. Secrets and session identifiers are not logged, but auth events are not captured either. Vercel Hobby retains one hour of runtime logs.
- `/api/health` checks PostgreSQL, so liveness and readiness are not separated. It is not reachable from the browser because the Django service has no public route.
- Local development stays HTTP on loopback. TLS terminates at Vercel, and cookies are `Secure` only when `DJANGO_DEBUG=0`.
- PostgreSQL is pinned to 15.12 in local Compose because pulling 17 failed in this environment.
- `DB_CONN_MAX_AGE` stays at zero for serverless; no connection-pool tuning has been measured under load.

## Resilience and error handling

- A PostgreSQL outage makes `/api/health` return 503, but auth routes do not map database failures to a designed 503 response.
- A Django outage shows the designed form-level login/signup failure; other backend failures surface as generic form errors.
- Functional checks require PostgreSQL and Django. The frontend alone (`cd frontend && npm run dev`) is not enough.

## Product scope

- Projects and project membership are implemented in the backend and surfaced at `/projects` and `/projects/[id]`. Tasks, assignment, checkpoints and comments are surfaced at `/projects/[id]/tasks`. Task Request submission, threaded history, edit/resubmit and Admin review are surfaced at `/projects/[id]/requests`. The target behaviour is in [`SRS.md`](SRS.md).
- No account settings, profile editing or account deletion.
- No admin or user-management UI.
- The Terms & Conditions link is `href="#"`; there is no destination.
- **The dashboard is a queue over read-only summaries.** It shows a cross-project "Needs you" queue of items the user can act on now (Admin: In-Review tasks with complete checkpoints to approve, In-Review tasks with incomplete checkpoints to send back, open requests; Team Member: own `changes requested` requests and own To-Do/In-Progress tasks), ordered Admin first then oldest first within each group, followed by up to six project cards with the four-segment pipeline strip and a "View all projects" link beyond six. Rows link to the item; there is no inline approve. Project management happens on `/projects`; the sidebar has Overview and Projects. There are no `/activity` or `/settings` routes.
- The projects, tasks and task request screens have no Figma frame; they reuse the signed-in sage-rail shell, content column and visual language. The whole shell scrolls vertically with the page (the rail stays sticky on desktop), and the reads fetch every page without pagination controls.
- Detail screens (task, request) show a right rail on desktop; at 1024 px and below the rail stacks under the content and the allowed actions become a fixed bottom bar. The bar overlaps the page while scrolling by design, and the rail reserves space so its details stay reachable at the end of the page.
- The task UI does not expose task deletion or editing the title and description after creation, although the API supports both. The task list loads every task for a project; a very large project needs filter-driven paging instead.
- The request list filters by status only, not by requester, although the API supports it. An accepted request shows its status and history but does not link to the task it created; that task is found in the task list.
- Request replies are indented by parent but not collapsed or paged, so a long thread renders in full on each visit.
- The dashboard loads every project the user belongs to, pages through every task and task request of each project to build the queue and pipeline counts, and sorts in Next.js. A user with many projects costs proportionally more API calls; an aggregate endpoint is needed before that becomes large.
- The cat-cactus mascot on empty states is a vector derived from the auth panel illustration (paths and gradients only); it is not a new Figma export, and it is the only raster-free dashboard illustration.
- Access keys, activity feed, real-time collaboration, chat, attachments, billing, notifications, invitations, due dates and priorities are out of v1 scope.

## Verification limits

- Backend coverage is the Django test suite. There are no frontend unit or component tests; frontend confidence comes from ESLint, TypeScript, `next build` and the Playwright scripts.
- Geometry, responsive and visual checks depend on their reference assets and viewport setup; they are regression checks, not a guarantee across browsers.
- The 77-check functional script exercises the authentication flow, the dashboard, the project journey (create, edit, members, role gating, delete, the pipeline strip), the task journey (create, assignment, five checkpoints, the cactus spine, comments, transitions, approval, the detail right rail, the compact fixed action bar clearing the rail, member-removal effect) and the task request journey (submit, reply, request changes, edit/resubmit, accept into a task, reject with a reason, the detail right rail, the compact review bar clearing the Details panel, history retention after member removal).
- The 36-check v1 verification script (`check:v1`) runs two users across two projects: the API permission matrix (`401` unauthenticated, `404` non-member, `403` Team Member on Admin-only actions), project isolation in both directions, the full Task Request lifecycle and task review flow through the UI, the member-removal effects and the project deletion cascade.
- The 88-check responsive audit covers the homepage, signup, login (including the error state), dashboard, project list and detail, task list and detail, and request list and detail views at eight viewport sizes: five desktop widths (1920–1280) assert no horizontal overflow and the stage inside the client width (vertical scrolling is expected on the homepage and the fluid signed-in shell); three compact widths (1024×768, 768×1024, 390×844) assert no horizontal overflow, a 13px minimum text size and 44px pointer targets. The signed-in audit's fixture project has one member, so a long member email wrapping in the Members list is covered by the CSS rule rather than asserted. Geometry covers the framed desktop auth screens and the management screens' shared control sizes; the dashboard's geometry and visual frame checks are retired because the signed-in product is fluid, so dashboard layout is covered by the functional, responsive and v1 scripts. Real-device and cross-browser layout remain unverified.
- The interface is English-only (`lang="en"`, en-US date formatting via `Intl.DateTimeFormat`, `dir="auto"` on user-generated text only); there is no translation layer, RTL layout switch, or locale-aware number/date selection. Very long and RTL/CJK/emoji user text wraps without horizontal overflow in the tested views, but untranslated UI copy does not.
- Performance figures in `frontend/visual-checks/RESULTS.md` are measured on a local production server (`next start`) in Chromium without network throttling, not from Lighthouse or field data. `hero-scene.svg` stays at 882 KB raw (323 KB gzipped) because its grain filter must not be edited; the homepage's below-fold images use lazy loading, which Chromium's load margin may fetch immediately on tall viewports.

## Before exposing this to real users

At minimum: rate limiting, a stronger password policy, secret management and rotation, backups with a restore rehearsal, session and log retention, and structured auth logging with alerts.