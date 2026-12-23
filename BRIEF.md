# Signed-in app redesign — surface brief (Operate)

**Targets:** `/dashboard`, `/projects`, `/projects/[id]`, `/projects/[id]/tasks`, `/projects/[id]/tasks/[taskId]`, `/projects/[id]/requests`, `/projects/[id]/requests/[requestId]`

**Mode:** Operate. The visitor is doing work; scanability, consistency and speed to the blocking decision lead.

**Audience:** Project Admins and Team Members, per project. A user can be Admin on one project and Team Member on another, so the dashboard queue merges both roles. Morning question: "what needs me right now?"

**Scope:** Frontend only. Fluid app shell replacing the scaled `--u` frame; dashboard, project screens, task list/detail, request list/detail. No backend, API or schema change. CSS Modules and existing tokens. Shared `globals.css` tokens and `components/ui` keep their auth defaults — new app-scoped tokens/variants only. Form ids, names, ARIA wiring and Server Actions stay intact. Brand stays: green `#294936`, cream `#fff4e0`, cactus wordmark, DM Sans.

**Untouched:** homepage, login, signup, `components/auth`, `components/homepage`, auth checks. No invented features or data.

## Direction

Direction A — "The Tended Bed", with B's queue ordering and compact action bar.

- **Shell:** slim sage left rail: project switcher at top (navigates only to that project; dashboard stays cross-project), nav, identity, Log out (`logoutAction`). Fluid content column capped ~1120 px. `--u: 1px` on the app shell so shared `components/ui` keep working; their defaults are not edited.
- **Semantics:** keep the sidebar as an `<aside>` inside `<main>`, initials in a `<span>`, name and email visible, so `check:functional` passes.
- **Compact (≤1024 px):** rail becomes a top bar holding nav, project switcher, identity and Log out. It must not collide with the sticky bottom action bar on detail pages.

## Dashboard

- **Needs you queue** (largest element, cross-project, Admin + Member rows merged, each row labels its project and names the blocker in plain words):
  - Admin projects: In-Review tasks with all checkpoints complete (can be approved); open requests; In-Review tasks with incomplete checkpoints (reason: can be sent back, cannot be approved).
  - Member projects: own requests with `changes requested`; own To-Do and In-Progress tasks. A Member's In-Review task is never listed.
  - Order: Admin items first (others are blocked on them), then `changes requested`, then In-Progress, then To-Do. Oldest updated first within each group.
  - Row links to the item ("Review"); no inline approve.
  - Empty queue: "Nothing needs you", mascot, one clear action.
- **Below the queue:** project cards with the four-segment pipeline strip (To-Do / In-Progress / In-Review / Done, real counts, each segment filters the task list). No other lists.
- **Completeness:** queue and counts cover every page of tasks and requests (`?page=`), not page one. Existing server-side filters (`status`, `assignee_id`, `unassigned`, `requester_id`); no new endpoint.

## Detail screens

- Desktop: content, checkpoints and comment/thread timeline left; status, people (requester/assignee, project) and allowed actions right rail.
- ≤1024 px: no right rail; allowed actions in a sticky bottom bar that never collides with the top bar.
- **Cactus checkpoints:** spine slots equal the task's actual checkpoint count 1–5; 0 checkpoints shows nothing. Slots fill as checkpoints complete. The one playful element.

## States & checks

- Hover, focus-visible (2 px green outline, 2 px offset), active, disabled, pending (`aria-busy`), error and empty states on each control and row; 44 px targets on compact.
- Retired: geometry and visual checks for the dashboard only. Auth checks stay.

## Direction contract

**THESIS:** The signed-in product is a tended bed walked each morning: a fluid green-rail shell and one largest dashboard element — a cross-project, role-merged "Needs you" queue listing only items the user can act on now, ordered by what blocks others, with the blocker named in plain words. The retired Figma dashboard frame and its scaled `--u` geometry are refused.

**OWN-WORLD:** Sage `#294936` ink, Sun-bleached Cream `#fff4e0`, Sandstone `#e9e3d6` canvas, Field `#fffefa` panels with soft warm lift; DM Sans only; cactus wordmark and mascot; 6–10 px control shapes; restrained colour, one error red `#ab0000`.

**STORY:** An Admin or Member opens `/dashboard`, sees the top row that needs them first with the reason written out, clicks Review, lands on the item with content left and actions right (sticky bottom bar on compact), acts once, and returns to a queue that has shrunk.

**FIRST VIEWPORT:** Sage left rail with project switcher and Log out; main column: "Needs you" queue occupying the largest area at the top, rows labelled by project and reason, each ending in a Review link; below it only project cards carrying the four-segment pipeline strip.

**FORM:** Direction A "The Tended Bed" with B's queue ordering and compact sticky action bar; pin: "Go with A, with these changes" (user-pinned; no roll).

**FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
