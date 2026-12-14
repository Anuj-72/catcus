# API Specification

**Status:** The authentication API in §2 and the project, member, Task Request, task and checkpoint API in §4.1–§4.4 are implemented. The FastAPI/JWT contract is removed and not recorded here.

**Boundary:** the browser never calls Django. Next.js server code calls the private Django/DRF service, and the browser only talks to Next.js Server Actions and Route Handlers. Django owns identity and authorization.

## 1. Conventions

- Base path: `/api/`. No version segment in v1.
- Content type: `application/json` for request and response bodies.
- Authentication: Django database-backed session, carried by the `sessionid` cookie. Next.js stores it as an HttpOnly cookie on the Next.js origin; the browser never receives Django's own cookies.
- CSRF: every unsafe request from Next.js carries `X-CSRFToken` and `Origin` set to the Django service origin. Django's CSRF middleware rejects a missing or invalid token with `403`.
- Unauthenticated requests return `401 {"detail": "invalid_token"}`.
- Object visibility: a non-member receives `404` rather than `403`, so project existence is not revealed.
- Timestamps are ISO 8601 with timezone.
- Pagination: page-number pagination, `?page=N`, default page size 20. Response shape is `{"count", "next", "previous", "results"}`.
- Ordering defaults: lists are newest-first unless stated.

### Error shape

| Status | Body | When |
|---|---|---|
| 400 | `{"<field>": ["message"]}` or `{"non_field_errors": ["message"]}` | Validation failure |
| 400 | `{"detail": "<code>"}` | Domain rule failure (e.g. `checkpoint_limit`) |
| 401 | `{"detail": "invalid_token"}` | No valid session |
| 401 | `{"detail": "invalid_credentials"}` | Bad login |
| 403 | `{"detail": "<reason>"}` | Permission denial or CSRF failure |
| 404 | `{"detail": "Not found."}` | Missing object or no access |
| 409 | `{"detail": "<code>"}` | Conflict (e.g. `email_taken`, `already_member`) |

## 2. Implemented authentication API

Routes live in `accounts.urls`. Trailing slashes are not used.

| Method | Path | Purpose | Success |
|---|---|---|---|
| GET | `/api/health` | Database connectivity check (`SELECT 1`). | `200 {"status":"ok"}`; `503 {"status":"unavailable"}` |
| GET | `/api/auth/csrf` | Seed the CSRF cookie and return the token. | `200 {"csrf_token":"<token>"}` |
| POST | `/api/auth/register` | Create an account and start a session. | `201 User` |
| POST | `/api/auth/login` | Authenticate and start a session. | `200 User` |
| POST | `/api/auth/logout` | End the session. | `204` |
| GET | `/api/auth/me` | Return the current user. | `200 User` |

`User` object:

```json
{
  "id": "<uuid>",
  "email": "user@example.com",
  "full_name": "Example User",
  "created_at": "2026-01-01T00:00:00Z"
}
```

### 2.1 Register — `POST /api/auth/register`

```json
{
  "full_name": "Example User",
  "email": "user@example.com",
  "password": "example-password"
}
```

- `full_name`: required, max 200, trimmed, must not be blank.
- `email`: required, valid email, max 320, lowercased.
- `password`: required, 8–128 characters.

Success sets the session and returns `User` with `201`. A duplicate email returns `409 {"detail": "email_taken"}`. Validation errors return `400` keyed by field. Session lifetime is the default 7 days.

### 2.2 Login — `POST /api/auth/login`

```json
{
  "email": "user@example.com",
  "password": "example-password",
  "remember": false
}
```

`remember` is optional and defaults to false. Unknown email, wrong password and inactive account all return `401 {"detail": "invalid_credentials"}`. Success returns `User` with `200` and sets the session lifetime to 7 days, or 30 days when `remember` is true.

### 2.3 Logout — `POST /api/auth/logout`

Requires a session. Flushes the server-side session and returns `204`. The Next.js logout action also clears the local cookies, so the browser is signed out even if this call fails.

### 2.4 Current user — `GET /api/auth/me`

Requires a session. Returns `User`; otherwise `401 {"detail": "invalid_token"}`.

### 2.5 CSRF and cookies

- Django sets `sessionid` and `csrftoken`.
- Both are `HttpOnly`, `SameSite=Lax`, and `Secure` when `DJANGO_DEBUG=0`.
- The CSRF token rotates on login; the BFF stores the rotated value from the response cookies.
- `csrf_view` uses `ensure_csrf_cookie`, so the BFF always obtains a fresh token before a credential request.
- The BFF sends `Origin` equal to the Django host on every API request because Django requires it for CSRF on HTTPS behind Vercel's TLS termination.

## 3. Next.js surfaces

These are Next.js Server Actions or Route Handlers, not Django endpoints.

| Surface | Purpose |
|---|---|
| `/signup` | Renders the signup form; submits through `signupAction`. |
| `/login` | Renders the login form; submits through `loginAction`. |
| `/dashboard` | Protected page; loads the current user and dashboard data. |
| `/projects` | Protected page; lists the user's projects and creates one. |
| `/projects/[id]` | Protected page; project detail, members and Admin-only edit/delete controls. |
| `createProjectAction` | Creates a project through Django and redirects to its detail page. |
| `updateProjectAction` | Edits name and description, then reloads the detail page. |
| `deleteProjectAction` | Sends the typed project name as `confirm_name`, then returns to `/projects`. |
| `addMemberAction` | Adds an existing account by email as a Team Member. |
| `removeMemberAction` | Removes a Team Member; Django unassigns their tasks in the same transaction. |
| `signupAction` | Fetches CSRF, registers, stores session cookies. |
| `loginAction` | Fetches CSRF, logs in, stores session cookies. |
| `logoutAction` | Calls Django logout as possible, clears cookies, redirects. |
| `GET /api/auth/clear-session` | Clears local auth cookies and redirects to login. |

There is no refresh endpoint and no refresh token.

## 4. Project and task API

All endpoints below require a session. Roles are project-scoped: `admin` is the project's Admin; `team_member` is an eligible Team Member. "Member" means either role. §4.1–§4.4 are implemented.

### 4.1 Projects

| Method | Path | Permission | Notes |
|---|---|---|---|
| GET | `/api/projects` | Authenticated | Projects where the caller has a membership. Paginated; each row includes the caller's `role`. |
| POST | `/api/projects` | Authenticated | Body `{name, description?}`. Creates the project and the caller's `admin` membership atomically. `201 Project`. |
| GET | `/api/projects/{id}` | Member | `200 Project`, with the caller's `role`. |
| PATCH | `/api/projects/{id}` | Admin | Body `{name?, description?}`. `200 Project`. |
| DELETE | `/api/projects/{id}` | Admin | Body `{confirm_name}` must equal `name`, else `400 {"detail":"name_mismatch"}`. Hard-deletes the project and its memberships, tasks, TRs, comments and checkpoints. `204`. |
| GET | `/api/projects/{id}/members` | Member | Paginated memberships. |
| POST | `/api/projects/{id}/members` | Admin | Body `{email}`. Adds an existing account as `team_member`. `201 Membership`; `404 {"detail":"account_not_found"}`; `409 {"detail":"already_member"}`. |
| DELETE | `/api/projects/{id}/members/{user_id}` | Admin | Deletes the membership, unassigns that user's tasks in the project and sets them to `To-Do`. `204`. Removing the Admin's own membership returns `400 {"detail":"cannot_remove_admin"}`. |

`Project` object: `{id, name, description, role, created_at, updated_at}`. `role` is the caller's own membership role (`admin` or `team_member`) in that project, so a client can show or hide Admin controls without inferring it from the member list.
`Membership` object: `{id, project_id, user: User, role, joined_at}`.

### 4.2 Task Requests

| Method | Path | Permission | Notes |
|---|---|---|---|
| GET | `/api/projects/{id}/task-requests` | Member | Paginated. Filters: `status`, `requester_id`. |
| POST | `/api/projects/{id}/task-requests` | Team Member | Body `{title, description, comment?}`. Creates an `open` TR; `comment` becomes the first thread row. `201 TR`. |
| GET | `/api/task-requests/{id}` | Member | `200 TR`. |
| PATCH | `/api/task-requests/{id}` | Requester | Body `{title?, description?}`. Allowed only while `status` is `changes requested`; otherwise `400 {"detail":"not_editable"}`. `200 TR`. |
| POST | `/api/task-requests/{id}/resubmit` | Requester | Requires `changes requested`, else `400 {"detail":"not_editable"}`. Sets `status = open`, preserves comments. `200 TR`. |
| POST | `/api/task-requests/{id}/request-changes` | Admin | Requires `open`, else `400 {"detail":"invalid_transition"}`. Body `{comment}`; appends the comment and sets `status = changes requested`. `200 TR`. |
| POST | `/api/task-requests/{id}/reject` | Admin | Requires `open`, else `400 {"detail":"invalid_transition"}`. Body `{comment?}`; if present it becomes the latest comment. Sets `status = rejected`. `200 TR`. |
| POST | `/api/task-requests/{id}/accept` | Admin | Requires `open`, else `400 {"detail":"invalid_transition"}`. Creates the task and sets `status = accepted` in one transaction. `201 Task`. |
| GET | `/api/task-requests/{id}/comments` | Member | Paginated, oldest-first thread. |
| POST | `/api/task-requests/{id}/comments` | Member | Body `{body, parent?}`. Append-only. `parent` must be a comment on the same TR, else `400 {"detail":"invalid_parent"}`. `201 Comment`. |

`TR` object: `{id, project_id, requester: User, title, description, status, created_at, updated_at}`.
`Comment` object: `{id, task_request_id, author: User, parent_id, body, created_at}`.

Status values are exactly `open`, `changes requested`, `accepted`, `rejected`. Only `open` and `changes requested` are actionable. Comment history is never rewritten.

### 4.3 Tasks

| Method | Path | Permission | Notes |
|---|---|---|---|
| GET | `/api/projects/{id}/tasks` | Member | Paginated. Filters: `status`, `assignee_id`, `unassigned=true`. |
| POST | `/api/projects/{id}/tasks` | Admin | Body `{title, description?, assignee_id?}`. `201 Task`. |
| GET | `/api/tasks/{id}` | Member | `200 Task`. |
| PATCH | `/api/tasks/{id}` | Field-specific | See §4.4. `200 Task`. |
| DELETE | `/api/tasks/{id}` | Admin | `204`. Comments and checkpoints cascade. |
| GET | `/api/tasks/{id}/comments` | Member | Paginated, oldest-first task thread. |
| POST | `/api/tasks/{id}/comments` | Member | Body `{body}`. Append-only. Used, among other things, to ask for assignment. `201 TaskComment`. |
| GET | `/api/tasks/{id}/checkpoints` | Member | Ordered by `position`. |
| POST | `/api/tasks/{id}/checkpoints` | Task issuer | Body `{title}`. Max 5; the 6th returns `400 {"detail":"checkpoint_limit"}`. `201 Checkpoint`. |
| PATCH | `/api/checkpoints/{id}` | Task issuer (title) / assignee (`is_complete`) | Body `{title?}` or `{is_complete?}`. `200 Checkpoint`. |

`Task` object: `{id, project_id, title, description, status, assignee: User|null, issuer: User, source_tr_id, checkpoints_complete, checkpoints_total, created_at, updated_at}`.
`TaskComment` object: `{id, task_id, author: User, body, created_at}`.
`Checkpoint` object: `{id, task_id, title, is_complete, position}`.

Task status values are exactly `To-Do`, `In-Progress`, `In-Review`, `Done`. New tasks start `To-Do`. A task with no assignee cannot leave `To-Do`. `source_tr_id` is set only for a task created by accepting a TR.

### 4.4 Field-level permissions and transitions

| Actor | May change | Allowed transitions |
|---|---|---|
| Admin | `title`, `description`, `assignee_id`, `status` | `In-Review → Done` only when every checkpoint is complete, else `400 {"detail":"checkpoints_incomplete"}`; `In-Review → In-Progress` to return work |
| Assigned Team Member | `status` | `To-Do → In-Progress`, `In-Progress → In-Review` |
| Anyone else | — | `403` |

- `assignee_id` must be a Team Member of the task's project, else `400 {"detail":"assignee_not_member"}`.
- Setting `assignee_id` to `null` sets `status = To-Do`.
- Reassigning to another member keeps the current status.
- Every other transition returns `400 {"detail":"invalid_transition"}`.
- A task created by accepting a TR is assigned to the requester initially. The Admin may later reassign or unassign it.

### 4.5 Dashboard

No dedicated endpoint in v1. The dashboard composes `/api/projects` and per-project task/TR lists. Add a summary endpoint only if repeated queries prove inefficient.

## 5. Authorization matrix

| Capability | Admin | Team Member |
|---|---|---|
| View project, members, tasks, TRs | Yes | Yes |
| Edit/delete project | Yes | No |
| Add/remove members | Yes | No |
| Create/delete tasks | Yes | No |
| Assign/reassign tasks | Yes | No |
| Approve `Done`, return to `In-Progress` | Yes | No |
| Define checkpoints | Yes (own tasks) | Yes (own accepted-TR tasks) |
| Update checkpoint completion | No | Yes (assigned task) |
| Submit TR | No | Yes |
| Edit/resubmit own `changes requested` TR | No | Yes (requester) |
| Review TR: request changes, accept, reject | Yes | No |
| Comment on TRs | Yes | Yes |
| Comment on tasks | Yes | Yes |

The backend enforces every row. Next.js route checks are UX only.

## 6. Settled contract decisions

1. Prefix `/api/`, no version segment in v1.
2. Session authentication with CSRF; no JWT, refresh token or bearer header.
3. DRF validation errors keyed by field; domain errors use `{"detail": "<code>"}`.
4. Page-number pagination, size 20, newest-first.
5. Tasks are nested under projects for creation and listing; TR actions use dedicated sub-routes.
6. Permissions follow the matrix in §5.
7. Membership is direct, not invitation-based.

**Change rule:** record a route here only when its serializer, permissions, status codes and tests exist. Keep the implemented and target sections separate.