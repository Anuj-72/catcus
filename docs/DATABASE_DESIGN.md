# Database Design

**Status:** Target schema for the Django/PostgreSQL v1 application. The `accounts` and `projects` apps and the Django session table are implemented; the `tasks` app is specified here but not yet created. Alembic/SQLAlchemy and the prototype token tables are historical and excluded.

**Primary keys:** `accounts.User` uses a UUID primary key. All new application entities use Django's default `bigint` auto primary key. Foreign keys to `users.id` are therefore UUID.

## 1. Implemented: identity and sessions

### 1.1 `users` — implemented

Django model `accounts.User` (`db_table = "users"`), extending `AbstractBaseUser` and `PermissionsMixin`.

| Column | Type / behaviour | Notes |
|---|---|---|
| `id` | UUID primary key | `uuid4`, not editable. |
| `email` | `varchar(320)`, not null, unique | `USERNAME_FIELD`; stripped and lowercased on save. |
| `full_name` | `varchar(200)`, not null | Required. |
| `password` | `varchar(128)` | Django password hash; Argon2id is the first hasher. Never stores plaintext. |
| `is_active` | boolean, default true | Inactive accounts cannot authenticate. |
| `is_staff` | boolean, default false | Django admin access only. |
| `is_superuser` | boolean, default false | From `PermissionsMixin`. |
| `created_at` | timestamptz, auto | Set on insert. |

Plus the `PermissionsMixin` join tables `groups` and `user_permissions`. Constraint `ck_users_email_lower` requires the stored email to equal its lowercase form.

### 1.2 `django_session` — implemented

Database-backed sessions (`SESSION_ENGINE = django.contrib.sessions.backends.db`).

| Column | Type / behaviour |
|---|---|
| `session_key` | `varchar(40)` primary key |
| `session_data` | text, encoded session payload |
| `expire_date` | timestamptz, indexed |

Session lifetime is fixed at login: 7 days by default, 30 days with Remember Me. No sliding expiry.

## 2. Target: projects and membership

### 2.1 `projects` — implemented

| Column | Type / behaviour |
|---|---|
| `id` | bigint primary key |
| `name` | `varchar(200)`, not null |
| `description` | text, blank allowed |
| `created_at` | timestamptz, auto |
| `updated_at` | timestamptz, auto |

No separate owner column. The creator is recorded solely as the project's `admin` membership row, so there is one source of truth for authorization.

### 2.2 `project_memberships` — implemented

| Column | Type / behaviour |
|---|---|
| `id` | bigint primary key |
| `project_id` | FK `projects.id`, `ON DELETE CASCADE` |
| `user_id` | FK `users.id`, `ON DELETE CASCADE` |
| `role` | `varchar(20)`, `admin` or `team_member` |
| `joined_at` | timestamptz, auto |

Constraints and rules:

- Unique `(project_id, user_id)`: a user has at most one membership per project.
- Check `role IN ('admin', 'team_member')`.
- Partial unique index on `project_id WHERE role = 'admin'`: at most one Admin per project.
- Exactly one Admin must exist; application logic creates the Admin membership with the project and does not allow removing or demoting it. Role transfer is not in v1.
- Roles are project-scoped. A user may be Admin in one project and Team Member in another.

## 3. Tasks and task requests

### 3.1 `tasks` — implemented (Feature 2; `source_tr_id` arrives in Feature 3)

| Column | Type / behaviour |
|---|---|
| `id` | bigint primary key |
| `project_id` | FK `projects.id`, `ON DELETE CASCADE` |
| `title` | `varchar(200)`, not null |
| `description` | text, blank allowed |
| `status` | `varchar(20)`, one of `To-Do`, `In-Progress`, `In-Review`, `Done`; default `To-Do` |
| `assignee_id` | FK `users.id`, nullable, `ON DELETE SET NULL` |
| `created_by_id` | FK `users.id`, not null, `ON DELETE PROTECT`; the checkpoint issuer |
| `source_tr_id` | FK `task_requests.id`, nullable, unique, `ON DELETE SET NULL`; not migrated yet |
| `created_at` | timestamptz, auto |
| `updated_at` | timestamptz, auto |

Rules:

- Check `status IN ('To-Do', 'In-Progress', 'In-Review', 'Done')`.
- A task belongs to exactly one project. Zero or one assignee.
- The assignee must be a Team Member of the task's project. This crosses tables, so it is enforced in the service layer inside the same transaction that writes the task, not by a database constraint.
- `created_by_id` is the Admin for an Admin-created task, or the Team Member whose accepted Task Request created the task. That user defines the task's checkpoints.
- `source_tr_id` links a task to the accepted TR that produced it. Unique so one TR creates at most one task. Feature 3 adds the column.
- Removing an assignee sets `assignee_id = NULL` and `status = 'To-Do'`.
- Removing a user from the project unassigns all their tasks and sets them to `To-Do`. Task rows are otherwise retained.
- Indexes: `(project_id, status)` and `assignee_id`.

### 3.2 `task_requests` — target

| Column | Type / behaviour |
|---|---|
| `id` | bigint primary key |
| `project_id` | FK `projects.id`, `ON DELETE CASCADE` |
| `requester_id` | FK `users.id`, `ON DELETE PROTECT` |
| `title` | `varchar(200)`, not null |
| `description` | text, not null |
| `status` | `varchar(20)`, one of `open`, `changes requested`, `accepted`, `rejected`; default `open` |
| `created_at` | timestamptz, auto |
| `updated_at` | timestamptz, auto |

Rules:

- Check `status IN ('open', 'changes requested', 'accepted', 'rejected')`.
- The requester must be a Team Member of the project; enforced in the service layer.
- Resubmitting a `changes requested` TR sets `status = 'open'`; comments are untouched.
- Accepting a TR and creating its task happen in one transaction. The TR then stays `accepted` while task progress is tracked independently.
- Removing the requester from the project does not change TR status or delete its comments.
- Index: `(project_id, status)`.

### 3.3 `task_request_comments` — target

| Column | Type / behaviour |
|---|---|
| `id` | bigint primary key |
| `task_request_id` | FK `task_requests.id`, `ON DELETE CASCADE` |
| `author_id` | FK `users.id`, `ON DELETE PROTECT` |
| `parent_id` | FK `task_request_comments.id`, nullable, `ON DELETE CASCADE` |
| `body` | text, not null |
| `created_at` | timestamptz, auto |

Append-only history: comments are never edited in place. Authorship and timestamp are stored per row. A nullable `parent_id` supports replies; a flat chronological read is also valid. The initial TR submission may carry a comment, stored as the first row. A rejection reason, when supplied, is the latest comment. Index `(task_request_id, created_at)`.

### 3.4 `task_comments` — implemented (Feature 2)

| Column | Type / behaviour |
|---|---|
| `id` | bigint primary key |
| `task_id` | FK `tasks.id`, `ON DELETE CASCADE` |
| `author_id` | FK `users.id`, `ON DELETE PROTECT` |
| `body` | text, not null |
| `created_at` | timestamptz, auto |

Append-only task thread, flat rather than threaded. It is how any project member comments on a task, including a Team Member asking to be assigned an unassigned task; only the Admin changes the assignee. Index `(task_id, created_at)`.

### 3.5 `checkpoints` — implemented (Feature 2)

| Column | Type / behaviour |
|---|---|
| `id` | bigint primary key |
| `task_id` | FK `tasks.id`, `ON DELETE CASCADE` |
| `title` | `varchar(200)`, not null |
| `is_complete` | boolean, default false |
| `position` | smallint, 1–5 |
| `created_at` | timestamptz, auto |

Rules:

- Unique `(task_id, position)`, check `position BETWEEN 1 AND 5`.
- Zero to five checkpoints per task. The limit is cross-row, so the service layer enforces it; the database enforces only the position range and uniqueness.
- Only the assigned Team Member marks completion. A task cannot become `Done` until every checkpoint is complete and the Admin approves; both conditions are service-layer rules.

## 4. Deletion and integrity summary

| Action | Effect |
|---|---|
| Delete project | Hard delete. Cascades to memberships, tasks, task comments, task requests, TR comments and checkpoints. Admin membership included. |
| Remove member | Only that project's membership is deleted. Their tasks become unassigned and `To-Do`. TRs and comments remain. |
| Remove task assignee | `assignee_id = NULL`, `status = 'To-Do'`; row retained. |
| Delete user | Blocked by `PROTECT` on task and TR authorship; user deletion is not a v1 feature. |
| Delete TR alone | Not exposed in v1. If it happened, `source_tr_id` becomes null and the task survives. |
| Delete assigned user | `assignee_id` becomes null. Compensating status reset is a service rule. |

All multi-row effects above run in one transaction. Deleting a project requires typed-name confirmation at the API/UI layer, not at the database layer.

## 5. ER diagram

```mermaid
erDiagram
    USER ||--o{ PROJECT_MEMBERSHIP : joins
    PROJECT ||--o{ PROJECT_MEMBERSHIP : has
    PROJECT ||--o{ TASK : contains
    PROJECT ||--o{ TASK_REQUEST : receives
    USER ||--o{ TASK : issues
    USER o|--o{ TASK : assigned_to
    USER ||--o{ TASK_REQUEST : submits
    TASK_REQUEST ||--o| TASK : produces
    TASK_REQUEST ||--o{ TASK_REQUEST_COMMENT : has
    USER ||--o{ TASK_REQUEST_COMMENT : writes
    TASK_REQUEST_COMMENT o|--o{ TASK_REQUEST_COMMENT : replies_to
    TASK ||--o{ TASK_COMMENT : has
    USER ||--o{ TASK_COMMENT : writes
    TASK ||--o{ CHECKPOINT : has

    USER {
      uuid id PK
      string email UK
      string full_name
      string password
      boolean is_active
      boolean is_staff
      boolean is_superuser
      datetime created_at
    }
    PROJECT {
      bigint id PK
      string name
      text description
      datetime created_at
      datetime updated_at
    }
    PROJECT_MEMBERSHIP {
      bigint id PK
      bigint project_id FK
      uuid user_id FK
      string role
      datetime joined_at
    }
    TASK {
      bigint id PK
      bigint project_id FK
      uuid assignee_id FK
      uuid created_by_id FK
      bigint source_tr_id FK
      string title
      text description
      string status
      datetime created_at
      datetime updated_at
    }
    TASK_REQUEST {
      bigint id PK
      bigint project_id FK
      uuid requester_id FK
      string title
      text description
      string status
      datetime created_at
      datetime updated_at
    }
    TASK_REQUEST_COMMENT {
      bigint id PK
      bigint task_request_id FK
      uuid author_id FK
      bigint parent_id FK
      text body
      datetime created_at
    }
    TASK_COMMENT {
      bigint id PK
      bigint task_id FK
      uuid author_id FK
      text body
      datetime created_at
    }
    CHECKPOINT {
      bigint id PK
      bigint task_id FK
      string title
      boolean is_complete
      smallint position
      datetime created_at
    }
```

## 6. Django app boundaries

- `accounts` — `User`, sessions are Django's built-in table.
- `projects` — `Project`, `ProjectMembership`.
- `tasks` — `Task`, `TaskComment`, `TaskRequest`, `TaskRequestComment`, `Checkpoint`.

Migrations are the only schema authority. The target database starts empty; no prototype rows are migrated. Tests build the schema from migrations.

## 7. Settled decisions

These were open in the prototype-era document and are now fixed by the SRS:

1. CATCUS is repurposed; the database starts fresh.
2. Custom user model with UUID primary key and email login.
3. Project ownership is the `admin` membership role; there is no separate owner column.
4. Roles are project-scoped: `admin` / `team_member`.
5. A task has zero or one assignee.
6. Due dates, priorities, labels and attachments are out of scope. Both TRs and tasks have append-only comments; only TR comments are threaded.
7. Project deletion cascades; membership removal unassigns and resets tasks but preserves TR history.

**Change rule:** Update the target sections when a `projects` or `tasks` migration is written. Do not mark an entity implemented before its migration and tests exist.