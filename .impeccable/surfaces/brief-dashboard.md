# Surface brief — signed-in app (Operate)

**Targets:** `/dashboard`, `/projects`, `/projects/[id]`, `/projects/[id]/tasks`, `/projects/[id]/tasks/[taskId]`, `/projects/[id]/requests`, `/projects/[id]/requests/[requestId]`

**Mode:** Operate — the visitor is doing work; scanability, consistency and speed to the blocking decision lead.

**Audience & job:** Project Admins and Team Members, per project. A user can hold Admin on one project and Team Member on another, so the dashboard queue merges both roles. Every morning question: "what needs me right now?"

**Scope:** fluid app shell replacing the scaled `--u` frame; dashboard, project screens, task list/detail, request list/detail. No homepage, auth, `components/auth`, `components/homepage` changes. Frontend only; no backend, API or schema changes. CSS Modules and existing tokens; shared tokens and `components/ui` keep their auth defaults — new app-scoped tokens/variants only. Form ids, names, ARIA wiring and Server Actions stay intact.

**Direction:** A — "The Tended Bed", with changes merged from B.

## Direction → layout

- **Shell:** slim sage left rail: project switcher at top (navigates only to that project; dashboard stays cross-project), nav, identity at bottom. Fluid content column capped ~1120 px. No fixed 1440×1024 frame, no `--u` geometry.
- **Dashboard:** the largest element is the **Needs you** queue. Role-aware, cross-project, merged Admin + Team Member rows, each row labelled with its project. Ordered by what blocks others: tasks In-Review first, requests awaiting Admin review / changes-decision next, then member's requests with `changes requested`, then member's open tasks. Each row states the blocker in plain words ("Maya's request needs your review" / "Your task is waiting on approval"). Row links to the item ("Review") — no inline approve or other inline action. Empty queue = "Nothing needs you" with the mascot and one action.
- **Queue contents (only what the user can act on now):**
  - Admin projects: In-Review tasks with all checkpoints complete (can be approved); open requests; In-Review tasks with incomplete checkpoints (reason: can be sent back, cannot be approved).
  - Member projects: own requests with `changes requested`; own To-Do and In-Progress tasks. A Member's In-Review task is never listed.
  - Merged Admin + Member rows; each row labels its project and states the blocker in plain words. Row links to the item ("Review") — no inline approve.
  - **Order:** Admin items first (others are blocked on them), then `changes requested`, then In-Progress, then To-Do. Oldest updated first within each group.
  - Empty queue = "Nothing needs you" with the mascot and one action.
- **Shell Log out:** keep Log out in the shell using the existing `logoutAction`.
- **Compact (≤1024 px):** the rail becomes a top bar with nav, project switcher, identity and Log out. It must not collide with the sticky bottom action bar.
- **`--u`:** set `--u: 1px` on the app shell so shared `components/ui` keep working. Do not edit their defaults.
- **Markup for checks:** keep the sidebar as an `<aside>` inside `<main>`, initials in a `<span>`, name and email visible, so `check:functional` passes.
- **Checks:** retire geometry and visual checks for the dashboard only; keep auth checks.
- **Pipeline strip:** four segments To-Do / In-Progress / In-Review / Done with real counts, each segment filters the task list to that status. Project detail shows the strip; task list uses the same counts as filters.
- **Cactus checkpoints:** spine slots equal the task's actual checkpoint count, 1–5; 0 checkpoints shows nothing. Slots fill as checkpoints complete. The one playful element, single colour, small. No spine slot for an absent checkpoint.
- **Detail pages:** desktop — content, checkpoints and comment/thread timeline on the left; status, people (requester/assignee, project) and allowed actions in a right rail. At 1024 px and below there is no right rail: allowed actions move to a sticky bottom bar, content stacks.
- **Task detail data:** title, description, status, assignee, checkpoints, comments from existing task endpoints; request detail: title, description, status, requester, threaded comments.
- **Empty states:** cat-cactus mascot, one sentence, one clear next action, role-aware.
- **All counts and queue entries cover every page** of tasks and task requests (fetch all pages via DRF `?page=`, not page one); filters are server-side (`status`, `assignee_id`, `unassigned`, `requester_id`). No new endpoint needed.
- **States:** hover, focus-visible (2 px green outline, 2 px offset), active, disabled, pending (`aria-busy`, disabled submit), error and empty on every control and row. 44 px targets at compact widths.

## Direction contract

**THESIS:** The signed-in product is a tended bed walked each morning: a fluid green-rail shell and one largest dashboard element — a cross-project, role-merged "Needs you" queue ordered by what blocks others, with the blocker named in plain words. The retired Figma dashboard frame and its scaled `--u` geometry are refused.

**OWN-WORLD:** Sage `#294936` ink, Sun-bleached Cream `#fff4e0`, Sandstone `#e9e3d6` canvas, Field `#fffefa` panels with soft warm lift; DM Sans only; cactus wordmark and mascot; rounded 6–10 px control shapes; restrained colour, one error red `#ab0000`.

**STORY:** An Admin or Member opens `/dashboard`, sees the top row that needs them first with the reason written out, clicks Review, lands on the item with content left and actions right (sticky bottom bar on compact), acts once, and returns to a queue that has shrunk.

**FIRST VIEWPORT:** Sage left rail with project switcher; main column: "Needs you" queue occupying the largest area at the top, rows labelled by project and reason, each ending in a Review link; below it only project cards carrying the four-segment pipeline strip.

**FORM:** Direction A "The Tended Bed" with B's queue ordering and compact sticky action bar; pin: "Go with A, with these changes" (user-pinned; no roll).

**FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"

## Open decisions

- Dashboard queue source: build from existing per-project task/request reads (`status`, `assignee_id`, `requester_id`) across all pages; member "my open tasks" uses `assignee_id = me` and status ≠ Done. Confirm no backend change wanted.
- Project cards below the queue: how many before a "View all projects" link; defaults proposed — all projects up to 6, then link to `/projects`.
- Exact blocker wording per role/status is copy to confirm during build; keep plain-words rule.
