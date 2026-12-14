# Data Flow Diagrams (DFD)

**Status:** Authentication and project/membership flows are implemented with Django. Task Request and task flows are the agreed v1 target. The browser never reaches Django or PostgreSQL directly.

## 1. System context (Level 0)

```mermaid
flowchart LR
    U[Browser User]
    W((Next.js web<br/>public))
    A((Django / DRF api<br/>private))
    DB[(PostgreSQL)]

    U -->|Credentials, project and task actions| W
    W -->|Server-to-server JSON + session cookie| A
    A <-->|ORM queries| DB
    A -->|JSON + Set-Cookie| W
    W -->|Rendered pages, results| U
```

There is no public route to `api` and no CORS policy. Only Next.js server code calls it.

## 2. Authentication — Level 1 (implemented)

```mermaid
flowchart LR
    U[Browser]
    BFF((1.0 Next.js Server Actions / BFF))
    AUTH((2.0 Django auth views))
    D1[(D1 users)]
    D2[(D2 django_session)]

    U -->|Signup or login form data| BFF
    BFF -->|Validate fields| BFF
    BFF -->|GET /api/auth/csrf| AUTH
    AUTH -->|CSRF token + cookie| BFF
    BFF -->|POST /api/auth/register or /login<br/>X-CSRFToken + Origin| AUTH
    AUTH -->|Validate; lowercase email; verify or hash password| AUTH
    AUTH <-->|Read/write account| D1
    AUTH <-->|Create session| D2
    AUTH -->|User + rotated CSRF + Set-Cookie| BFF
    BFF -->|Store sessionid and csrftoken as HttpOnly cookies| U

    U -->|GET /dashboard with sessionid| BFF
    BFF -->|GET /api/auth/me| AUTH
    AUTH <-->|Load session and expiry| D2
    AUTH <-->|Load active user| D1
    AUTH -->|User| BFF
    BFF -->|Rendered dashboard| U

    U -->|Logout| BFF
    BFF -->|POST /api/auth/logout| AUTH
    AUTH -->|Flush session| D2
    BFF -->|Clear local cookies| U
```

Facts this diagram fixes:

- Django issues `sessionid` and `csrftoken`; the BFF stores them as its own HttpOnly cookies on the Next.js origin.
- The browser never receives Django's own cookies.
- `/api/auth/me` is the only identity check on a protected page. There is no local token verification and no fallback identity.
- Session expiry is fixed at login: 7 days, or 30 days with Remember Me.

## 3. Project, TR and task data flow — Level 1 (target)

```mermaid
flowchart LR
    U[Authenticated User]
    BFF((1.0 Next.js BFF))
    AUTHZ((2.0 Identity and project-role check))
    PPM((3.0 Projects and memberships))
    TR((4.0 Task requests and comments))
    TS((5.0 Tasks, assignments and checkpoints))
    DASH((6.0 Dashboard composition))

    D1[(D1 users)]
    D2[(D2 django_session)]
    D3[(D3 projects)]
    D4[(D4 project_memberships)]
    D5[(D5 task_requests)]
    D6[(D6 task_request_comments)]
    D7[(D7 tasks)]
    D8[(D8 checkpoints)]
    D9[(D9 task_comments)]

    U -->|Session cookie| BFF
    BFF -->|Session cookie| AUTHZ
    AUTHZ <-->|Session| D2
    AUTHZ <-->|User| D1
    AUTHZ -->|Identity + role for this project| BFF

    BFF -->|Create/edit/delete project; add/remove member| PPM
    PPM <-->|Project rows| D3
    PPM <-->|Membership and role| D4
    PPM -->|On member removal: unassign tasks, set To-Do| TS

    BFF -->|Submit/edit/resubmit TR; request changes, accept, reject; comment| TR
    TR <-->|TR status and fields| D5
    TR <-->|Append-only comment history| D6
    TR -->|On accept: create task in same transaction| TS

    BFF -->|Create/delete task; assign or unassign; update status; comment| TS
    TS <-->|Task fields and status| D7
    TS <-->|Append-only task comments| D9
    TS <-->|Checkpoints and completion| D8
    TS -->|Check assignee is a project Team Member| D4

    D3 --> DASH
    D4 --> DASH
    D5 --> DASH
    D7 --> DASH
    D8 --> DASH
    DASH -->|Project/task/TR summary| BFF
    BFF -->|Rendered pages| U
```

## 4. Data stores

| Store | Contents | State |
|---|---|---|
| D1 `users` | Account identity, password hash, active/staff flags | Implemented |
| D2 `django_session` | Server-side sessions and expiry | Implemented |
| D3 `projects` | Project name, description, timestamps | Target |
| D4 `project_memberships` | User, project, role, joined time | Target |
| D5 `task_requests` | Title, description, current status, requester | Target |
| D6 `task_request_comments` | Append-only thread with author and timestamp | Target |
| D7 `tasks` | Title, description, status, assignee, issuer, source TR | Target |
| D8 `checkpoints` | Per-task checklist item, completion, position | Target |
| D9 `task_comments` | Append-only task thread with author and timestamp | Target |

No `refresh_tokens` or `revoked_tokens` store exists.

## 5. Flows to validate during implementation

1. **Registration / login / logout** — implemented; verify CSRF rotation and fixed expiry on every deployment.
2. **Create project** — authenticated request → create project and Admin membership atomically → response.
3. **Remove member** — Admin request → delete membership → unassign that user's tasks and set them to `To-Do` in one transaction → TRs and comments unchanged.
4. **TR review loop** — submit → request changes (comment appended) → edit and resubmit (`open`) → accept or reject.
5. **TR acceptance** — Admin accepts → task created with requester as assignee and `source_tr` set → TR `accepted`, all in one transaction.
6. **Assignment** — Admin assigns/reassigns a project Team Member, or unassigns; unassignment resets to `To-Do`. A Team Member may ask for an unassigned task in the task comments, but only the Admin assigns it.
7. **Checkpoint completion and approval** — assignee marks checkpoints complete and submits `In-Review`; Admin approves `Done` only when all checkpoints are complete, or returns to `In-Progress`.
8. **Project deletion** — typed-name confirmation → hard delete cascades to memberships, tasks, task comments, TRs, TR comments and checkpoints.

## 6. Notes

- A DFD shows data movement; use `UML.md` for call order and `DATABASE_DESIGN.md` for persistence.
- The dashboard has no dedicated data store; it composes project, TR, task and checkpoint data.
- Update §3 and the store table as each target app and migration is built.