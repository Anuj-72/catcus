# UML Models

**Status:** Authentication and project/membership models are implemented with Django; their diagrams below match the code. Task Request and task diagrams describe the agreed v1 target and are not implemented. Roles are project-scoped: the same user can be Admin in one project and Team Member in another.

## 1. Use case diagram

```plantuml
@startuml
left to right direction
actor Visitor
actor "Authenticated User" as User
actor "Project Admin" as Admin
actor "Team Member" as Member

note right of Admin : Per project
note right of Member : Per project

Visitor --> (Register)
Visitor --> (Log in)
User --> (Log out)
User --> (View own profile)
User --> (View dashboard)

Admin --> (Create project)
Admin --> (Edit project)
Admin --> (Delete project)
Admin --> (Manage members)
Admin --> (Create and assign task)
Admin --> (Review task request)
Admin --> (Approve or return task)

Member --> (Submit task request)
Member --> (Edit and resubmit own request)
Member --> (Comment on task request)
Member --> (Work assigned task)
Member --> (Update checkpoint completion)
Member --> (Ask for unassigned task)
@enduml
```

`(Ask for unassigned task)` is a request in the task comments, not an assignment action. Assignment stays with the Admin.

## 2. Class diagram — implemented identity

```mermaid
classDiagram
    class User {
      UUID id
      string email
      string full_name
      string password
      boolean is_active
      boolean is_staff
      boolean is_superuser
      datetime created_at
    }
    class Session {
      string session_key
      text session_data
      datetime expire_date
    }
    User "1" --> "0..*" Session : authenticated by
```

`Session` is Django's `django_session` table. Password is a Django hash (Argon2id first). No token tables exist.

## 3. Class diagram — target project/task domain

```mermaid
classDiagram
    class User {
      UUID id
      string email
      string full_name
    }
    class Project {
      bigint id
      string name
      text description
      datetime created_at
      datetime updated_at
    }
    class ProjectMembership {
      bigint id
      string role
      datetime joined_at
    }
    class TaskRequest {
      bigint id
      string title
      text description
      string status
      datetime created_at
      datetime updated_at
    }
    class TaskRequestComment {
      bigint id
      text body
      datetime created_at
    }
    class Task {
      bigint id
      string title
      text description
      string status
      datetime created_at
      datetime updated_at
    }
    class TaskComment {
      bigint id
      text body
      datetime created_at
    }
    class Checkpoint {
      bigint id
      string title
      boolean is_complete
      smallint position
    }

    User "1" --> "0..*" ProjectMembership
    Project "1" --> "0..*" ProjectMembership
    Project "1" --> "0..*" TaskRequest
    Project "1" --> "0..*" Task
    User "1" --> "0..*" TaskRequest : requests
    TaskRequest "1" --> "0..*" TaskRequestComment
    User "1" --> "0..*" TaskRequestComment : authors
    TaskRequestComment "0..1" --> "0..*" TaskRequestComment : replies
    TaskRequest "0..1" --> "0..1" Task : produces
    User "1" --> "0..*" Task : issues
    User "0..1" --> "0..*" Task : assigned
    Task "1" --> "0..*" TaskComment
    User "1" --> "0..*" TaskComment : authors
    Task "1" --> "0..5" Checkpoint
```

Membership roles: `admin`, `team_member`. At most one `admin` per project, created with the project.

## 4. Sequence — implemented signup and dashboard entry

```plantuml
@startuml
actor User
participant "Signup Form" as Form
participant "Next.js Server Action (BFF)" as BFF
participant "Django / DRF" as API
participant "PostgreSQL" as DB

User -> Form: full name, email, password
Form -> BFF: signupAction(formData)
BFF -> BFF: Validate fields, terms and password rules
BFF -> API: GET /api/auth/csrf
API --> BFF: CSRF cookie and token
BFF -> API: POST /api/auth/register (X-CSRFToken, Origin)
API -> API: Validate; lowercase email; hash password
API -> DB: INSERT users
API -> DB: INSERT django_session
API -> API: Rotate CSRF token
API --> BFF: 201 User + Set-Cookie sessionid, csrftoken
BFF -> BFF: Store both as HttpOnly cookies on Next origin
BFF --> User: Redirect /dashboard

User -> BFF: GET /dashboard (sessionid cookie)
BFF -> API: GET /api/auth/me (Cookie)
API -> DB: Load session and user
DB --> API: Session, active user
API --> BFF: User
BFF --> User: Render dashboard
@enduml
```

There is no local JWT verification and no fallback identity. If `/api/auth/me` fails, the BFF treats the visitor as signed out.

Login follows the same flow with `POST /api/auth/login`; `remember` selects 7-day or 30-day fixed session expiry, set from login.

## 5. Sequence — target Task Request acceptance

```plantuml
@startuml
actor Admin
participant "Next.js Server Action" as BFF
participant "Django / DRF" as API
participant "PostgreSQL" as DB

Admin -> BFF: Accept TR
BFF -> API: POST /api/task-requests/{id}/accept
API -> DB: BEGIN
API -> API: Check caller is project Admin
API -> API: Check TR status is open
API -> DB: INSERT tasks (assignee=requester, status=To-Do, source_tr)
API -> DB: UPDATE task_requests SET status=accepted
API -> DB: COMMIT
API --> BFF: 201 Task
BFF --> Admin: Show created task
@enduml
```

Any failure rolls back both writes. The TR stays `accepted`; later task progress does not change it.

## 6. Target Task Request state machine

```mermaid
stateDiagram-v2
    [*] --> open: Team Member submits
    open --> changes_requested: Admin requests changes
    changes_requested --> open: Requester edits and resubmits
    open --> accepted: Admin accepts (creates task)
    open --> rejected: Admin rejects
    accepted --> [*]
    rejected --> [*]
```

Comments are appended in every state and never rewritten. A rejection reason, when given, is the latest comment.

## 7. Target Task state machine

```mermaid
stateDiagram-v2
    [*] --> ToDo: Admin creates task
    ToDo --> InProgress: Assignee starts (assigned only)
    InProgress --> InReview: Assignee submits
    InReview --> Done: Admin approves (all checkpoints complete)
    InReview --> InProgress: Admin returns work
    InProgress --> ToDo: Admin removes assignee
    InReview --> ToDo: Admin removes assignee
    Done --> ToDo: Admin removes assignee
```

- Unassigned tasks stay `To-Do`.
- Reassignment to another member keeps the current status.
- `Done` requires every checkpoint complete and Admin approval.
- Checkpoints are defined by the issuer: the Admin for an Admin-created task, or the Team Member whose accepted TR created it.

## 8. Design notes

- Roles are stored per membership, never on the user.
- The Admin is the project creator's membership; it is not a separate owner column.
- A TR belongs to a project and has one requester.
- An accepted TR produces at most one task, linked by `source_tr`.
- A task belongs to one project, has one issuer, and zero or one assignee.
- Both TRs and tasks have append-only comments with author and timestamp. TR comments support replies; task comments are a flat thread used, among other things, to ask for assignment.
- Removing a member unassigns their tasks and resets those tasks to `To-Do`; TR history is untouched.

These diagrams follow `DATABASE_DESIGN.md` and `API_SPECIFICATION.md`. Update them with the migration when the `projects` and `tasks` apps are built.