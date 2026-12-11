# Software Requirements Specification (SRS)

**Project:** CATCUS — Project & Task Management Application  
**Version:** 0.4  
**Status:** Draft — target v1 scope and functional requirements agreed; detailed design and implementation remain pending.

## 1. Purpose

CATCUS is being repurposed from an authentication-oriented prototype into a full-stack project and task management application for individuals and small teams. Project Admins organise work, add Team Members, create and assign tasks, review Team Member Task Requests (TRs), and track task progress through checkpoints.

This is also a full-stack learning project. The target implementation will use Next.js, React, TypeScript, Python, Django, Django REST Framework (DRF), Django ORM, and PostgreSQL.

## 2. Existing CATCUS baseline

The current repository contains a working prototype. Its implemented stack is **Next.js + FastAPI + SQLAlchemy/Alembic + PostgreSQL**. It is not yet a Django/DRF application.

### 2.1 Implemented in the current prototype

| Capability | Current implementation |
|---|---|
| Public homepage | Static Next.js page at `/`. |
| Signup UI | Collects first name, last name, email, password, and a terms checkbox. |
| Registration | Next.js Server Action calls FastAPI `POST /auth/register`; FastAPI hashes passwords with Argon2id and stores users in PostgreSQL. |
| Login | Email/password login through FastAPI `POST /auth/login`; Remember Me changes refresh-token lifetime. |
| Logout | Attempts backend token revocation and clears browser cookies even if revocation fails. |
| Current-user lookup | FastAPI `GET /auth/me` validates the bearer token, checks revocation, and retrieves the active user. |
| Session/token lifecycle | One-hour HS256 access JWT and opaque rotating refresh token; refresh-token hashes are persisted. Default refresh lifetime is seven days, or thirty days with Remember Me. |
| Browser session handling | Next.js stores access and refresh credentials in separate HttpOnly cookies. |
| Protected dashboard entry | Next.js route proxy checks the session cookie and handles sessions that need refresh. |
| Dashboard identity | Dashboard loads the current user's name and email; it can fall back to locally verified claims during a backend outage. |
| Backend health endpoint | FastAPI `GET /health` checks PostgreSQL connectivity. |

These are **current CATCUS prototype behaviors**, not completed Django features. Target authentication behavior must be re-implemented in Django/DRF; the existing FastAPI service will not remain as a second backend.

### 2.2 Presentational or placeholder content, not product functionality

- Dashboard metrics, project rows, and activity entries are static demonstration content, not database-derived.
- The current repository has no project, project-membership, task, Task Request, checkpoint, or activity persistence models or APIs.
- Dashboard navigation and action buttons are placeholders; access-key and activity features are not part of the agreed v1 scope.
- Google/GitHub sign-in buttons are placeholders; OAuth is not implemented.
- The signup terms checkbox is validated in the frontend, but there is no linked terms page or persisted consent record.

The current dashboard is not a product-scope constraint. It will be redesigned around real project and task data; it does not need to follow the current Figma dashboard.

### 2.3 Existing verification and deployment notes

The repository includes backend tests and frontend scripts for authentication/route/cookie behavior, geometry, visual comparison, and responsive overflow. These verify aspects of the current prototype only and do not establish that the new Django-backed scope is implemented.

The repository's deployment documentation has described a Vercel/Neon target topology, but the project plan records it as unverified. Deployment status should be confirmed separately before treating the complete production topology as established.

## 3. Target users and project roles

Roles are scoped to an individual project, not global CATCUS user roles:

- **Project Admin (`admin`):** The user who creates the project. Manages project details and membership, creates and assigns tasks, and reviews Team Member TRs and submitted work.
- **Team Member (`team_member`):** An existing CATCUS account added to a project by its Admin. Can submit TRs and work on tasks assigned to them.

A user may be Admin of one project and Team Member of another, and may belong to multiple projects. CATCUS is the platform; it does not own users' projects. A platform-wide Admin role is not in v1 scope.

## 4. Scope

### 4.1 In-scope v1 capabilities

1. Port the existing registration, login, logout, current-user, and session behavior to the Django/DRF backend, preserving the established authentication logic where applicable.
2. Start with a fresh target database. Existing CATCUS user rows and other data will not be migrated; users will register in the target application.
3. Create, list, view, edit, and hard-delete projects. A project has a name and description; no separate project-details field is required.
4. Let the Project Admin view project members and add or remove members using existing accounts. Invitations are not part of v1.
5. Let Admins create tasks and assign them to one eligible Team Member, or leave them unassigned.
6. Let Team Members submit TRs for Admin review. An accepted TR creates a task assigned to its requester.
7. Support TR comment history, changes-requested/resubmission, acceptance, and rejection.
8. Track tasks through four statuses and up to five checkpoints per task.
9. Redesign the dashboard to show real projects and relevant tasks. Do not show nonfunctional access-key, activity-feed, or other placeholder features.
10. Enforce project membership and role permissions in the backend for all protected project and task operations.

### 4.2 Out of scope for v1

- Project recovery/soft deletion; projects are hard-deleted after deliberate confirmation.
- Notifications to Team Members when a project is deleted.
- Invitations for accounts that do not already exist.
- Access keys, activity feed, real-time collaboration, chat, task attachments, billing, advanced reporting, native mobile applications, calendar integrations, and OAuth/social sign-in.
- Due dates and priorities; these are deferred and are not required for MVP completion.
- A platform-wide CATCUS administrator role.

## 5. Functional requirements

Status: **Existing** means implemented only in the current FastAPI prototype; **Port** means behavior is to be re-implemented in the target Django/DRF stack; **Planned** means new target functionality, not yet implemented.

| ID | Requirement | Status | Acceptance condition |
|---|---|---|---|
| FR-01 | Register an account | Existing / Port | A visitor can register with name, email, and password; the target backend validates input, stores a password hash, and rejects a duplicate email consistently. |
| FR-02 | Log in | Existing / Port | A registered user can authenticate and establish a target-app session; invalid credentials do not reveal whether an account exists. |
| FR-03 | Log out | Existing / Port | A user can end their session; local credentials are cleared and server-side invalidation follows the selected Django authentication design. |
| FR-04 | Retrieve current-user identity | Existing / Port | An authenticated user can retrieve their own profile; unauthenticated requests are rejected. |
| FR-05 | Protect signed-in application pages | Existing / Port | Unauthenticated users cannot use protected application pages or APIs. |
| FR-06 | Create and manage projects | Planned | An authenticated user can create a project with a name and description and becomes its Project Admin. The Admin can view, edit, and hard-delete that project. |
| FR-07 | Manage project members | Planned | The Admin can view membership, add an existing account as a Team Member, and remove a Team Member. A user may belong to multiple projects. Membership is unique per project/user pair. |
| FR-08 | Create and manage tasks | Planned | A Project Admin can create a task in the project. A task can be unassigned or have at most one assignee, who must be a Team Member of that project. |
| FR-09 | Submit and review Task Requests | Planned | A Team Member can submit a TR with a title and description and optionally comment. The Admin can review it, request changes, accept it, or reject it. |
| FR-10 | Maintain TR status and discussion history | Planned | TR statuses are `open`, `changes requested`, `accepted`, and `rejected`. Comments are a persistent thread/history with author and time. A changes-requested TR can be edited by its requester and resubmitted as `open`; history is retained. Rejection reason is optional and, when provided, is added as the latest comment. |
| FR-11 | Create a task from an accepted TR | Planned | Accepting a TR creates a task associated with that TR and assigns it to the requesting Team Member. The TR remains `accepted`; task progress is tracked independently. Acceptance and task creation must not leave partial state. |
| FR-12 | Assign and reassign tasks | Planned | The Admin can assign an unassigned task or directly reassign it to another eligible Team Member. The Admin can also remove an assignee; the task becomes unassigned and returns to `To-Do`. A Team Member may request an unassigned task in its comments; only the Admin makes the assignment. |
| FR-13 | Track task status and review | Planned | Task statuses are `To-Do`, `In-Progress`, `In-Review`, and `Done`. The assigned Team Member can move work through `In-Progress` and `In-Review`. The Admin can mark reviewed work `Done` or return it to `In-Progress`. A task can be marked `Done` only after all its checkpoints are complete and the Admin approves it. |
| FR-14 | Track task checkpoints | Planned | The task creator/issuer defines between zero and five checkpoints: the Admin for an Admin-created task, or the Team Member who submitted an accepted TR. The assigned Team Member updates checkpoint completion. More than five checkpoints requires splitting the work into another TR/task. |
| FR-15 | Remove a Team Member from a project | Planned | Tasks assigned to the removed member become unassigned and return to `To-Do`. Each affected task is handled independently. Related TRs retain their existing statuses and comment histories; project removal does not rewrite TR history. |
| FR-16 | Display real dashboard data | Planned | The dashboard shows only persisted projects and relevant task information for the signed-in user; it does not use hard-coded demo metrics, projects, or activity. |
| FR-17 | Delete a project and related records | Planned | Only the Project Admin can delete a project. After deliberate, repeated confirmation—including entering the project name—the project and its associated memberships, tasks, TRs, comments, and checkpoints are permanently removed. Team Member notifications are not required in v1. |
| FR-18 | Enforce project-scoped permissions | Planned | Backend authorization prevents non-members from reading or changing project data and prevents Team Members from performing Admin-only actions, regardless of frontend behavior. |

### 5.1 TR and task lifecycle summary

**Task Request:** `open` → `changes requested` → `open` after requester edits/resubmits; Admin may instead move it to `accepted` or `rejected`. A rejection reason is optional. Comments remain available as history. Once accepted, the TR stays accepted while its created task proceeds independently.

**Task:** Starts as `To-Do`. The assignee works through `In-Progress` and submits `In-Review`. The Admin either approves it as `Done`—only after all checkpoints are complete—or returns it to `In-Progress`. Removing an assignee returns the task to `To-Do` and leaves it unassigned. The Admin can directly assign it to another member.

### 5.2 Project deletion and membership removal effects

Project deletion is a hard delete, not an archive or a recoverable state. The application must require an explicit multi-step confirmation before deletion. The backend still enforces that only the Project Admin can perform it.

Removing a Team Member from one task affects only that task. Removing a Team Member from the project resets every task assigned to that member to unassigned `To-Do`. TRs and their comment histories remain unchanged, including TRs that are `open`, `changes requested`, or `accepted`; removing project membership does not delete or rewrite those records.

## 6. Non-functional requirements

- **NFR-01 Security and privacy:** Require authentication for protected operations. Enforce project membership and role rules in the backend on every request; UI-only checks are insufficient. Users must not read or modify another project's data without membership and permission. Hash passwords using a suitable password-hashing mechanism. Never expose or log passwords, password hashes, access/refresh tokens, or secrets. The precise authentication mechanism and credential transport remain a design decision.
- **NFR-02 Data integrity:** Enforce unique project membership, no more than one assignee per task, assignee eligibility within the project, and a maximum of five checkpoints. Validate permitted task/TR status changes on the backend. Accepting a TR and creating its task must be atomic. Project deletion and its required dependent-record deletion must not leave partial records.
- **NFR-03 Usability and accessibility:** Core project and task workflows must be understandable and usable on desktop and mobile-sized screens. Forms and controls must have meaningful accessible names, keyboard operation, and visible focus indicators. Target WCAG 2.2 AA for the implemented interface.
- **NFR-04 Reliability:** Invalid input and expected failures must return clear, consistent responses and must not partially apply a workflow. Django migrations must initialize a fresh database reproducibly.
- **NFR-05 Performance and scale:** V1 targets modest project teams and learning-project data volumes; it has no enterprise-scale or formal uptime SLA. Project/task list APIs should support pagination. Common dashboard, project, and task views should remain responsive with representative v1 data.
- **NFR-06 Maintainability:** Use one Django/DRF backend as a modular monolith. Django ORM and Django migrations are the single schema authority. Keep frontend presentation, API validation, domain rules, and persistence responsibilities clearly separated.
- **NFR-07 Verification:** Automated tests must cover authentication, project isolation and role permissions, project/member operations, TR transitions and comment history, atomic TR acceptance, assignments, task status/review, checkpoint limits, member-removal effects, and project deletion. End-to-end checks must cover the main user journeys.

## 7. Technology and migration constraints

### 7.1 Current prototype

- Frontend: Next.js App Router, React, and TypeScript.
- Backend: Python FastAPI.
- ORM and migrations: SQLAlchemy 2.x and Alembic.
- Database: PostgreSQL.
- Authentication: Backend-issued HS256 access JWT, opaque rotating refresh token, and HttpOnly cookies managed by Next.js.

### 7.2 Agreed target stack

- Frontend: Next.js, React, and TypeScript.
- Backend and API: Python Django with Django REST Framework, serving JSON over HTTP.
- ORM and schema migrations: Django ORM and Django migrations.
- Database: PostgreSQL.
- Backend structure: one Django backend, organised initially as a modular monolith. Do not retain FastAPI as a parallel service.

The existing authentication behavior is to be ported/re-implemented in Django rather than redesigned from scratch. The target database starts empty: existing CATCUS user rows, tokens, and other records are not migrated. The exact Django authentication mechanism, credential transport, and detailed API contract are deferred to architecture/API planning.

## 8. Deferred design decisions

These do not change the agreed v1 scope, but must be settled during detailed design:

1. Django authentication mechanism and credential transport, including how Next.js communicates with the API and how the existing auth behavior maps to Django.
2. Django user-model details; this must be decided before the first Django migration.
3. Exact API routes, request/response schemas, error format, pagination defaults, and filtering/ordering behavior.
4. Exact task fields beyond the agreed workflow, and whether due dates or priorities are added in a later release.
5. Operational deployment, backup, retention, and performance targets.

## 9. MVP completion criteria

The v1 application is complete when:

1. A user can register, log in, and log out through the Django-backed target application.
2. A user can create a project and becomes its Admin; they can edit it, add an existing account as a Team Member, and view/manage membership.
3. The Admin can create a task and assign it to a Team Member or leave it unassigned.
4. A Team Member can submit a TR; the Admin can request changes, accept it into an assigned task, or reject it with an optional reason. The comment history is retained.
5. Tasks support the four agreed statuses, a maximum of five checkpoints, Admin review, and the agreed assignment/removal behavior.
6. Removing a member resets their assigned project tasks to unassigned `To-Do` without changing TR statuses or comment histories.
7. The dashboard displays real project/task data and does not present placeholder features as working functionality.
8. Project Admin-only operations and project data isolation are enforced by the backend.
9. Hard project deletion requires the agreed confirmation and removes all associated project records.
10. Automated tests cover the security, integrity, and principal workflow requirements above.

## 10. Change rule

This SRS is an evolving specification. Keep the current CATCUS implementation, the agreed target requirements, and features implemented in the Django target clearly distinguished. Mark a target requirement implemented only after the corresponding Django/DRF functionality and tests exist. Revisit deferred decisions before they affect implementation; do not silently change agreed role, lifecycle, deletion, or scope rules.
