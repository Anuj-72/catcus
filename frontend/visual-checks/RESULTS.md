# Verification results

Last run: 2026-12-27, Next.js 16.4.6 dev server on `localhost:3100`, Chromium
(Playwright). Captures are 1440×1024 with `deviceScaleFactor: 2`, so every
screenshot is 2880×2048 — the same size as its Figma export. The auth screens are
still captured against their frames. The signed-in app is reviewed as rendered
screens, not against the old fixed-frame demo layout: the dashboard reference
frame was retired with the signed-in adapt.

## Current totals

| Suite | Result |
|---|---|
| Django tests | 74/74 pass |
| V1 verification (`check:v1`, two users, two projects) | 36/36 pass |
| Functional (`check:functional`) | 77/77 pass |
| Geometry (`check:geometry`) | 113/113 assertions pass |
| Responsive (`check:responsive`) | 88/88 viewport checks pass |
| Visual (`check:visual`) | signup 5.62 %, login 5.82 % differing pixels |
| Lint / `tsc` / `next build` | 0 errors; 13 `no-img-element` warnings; build pass |

The detailed sections below are the 2026-12-06 baseline analysis, kept for the
auth screens and the homepage; later runs carried the small additional auth delta
from raising `--auth-placeholder` from `#b8b8b8` to `#657068` for AA contrast
(documented in `DEVIATIONS.md`). The dashboard geometry and visual rows were
retired: the dashboard is the fluid sage-rail shell with the "Needs you" queue,
pipeline-strip project cards and the mascot empty state, and `check:geometry` and
`check:visual` no longer measure it. Its screens are reviewed by hand from
`.impeccable/review/`.

## 1. Visual diff vs Figma

| View | Route | Reference | Diff |
|---|---|---|---|
| Create Account | `/signup` | 2880×2048 | 5.62% differing pixels |
| Login | `/login` | 2880×2048 | 5.82% differing pixels |
| Dashboard | `/dashboard` | retired | not measured (signed-in adapt) |

### The auth screens

Nearly all of that is the mascot's grain: with the 400×400 mascot masked out the
difference is 0.85% (login) and 0.64% (signup). The right box alone is 1.60% and
1.13%; its header block (wordmark, "Welcome", instruction) 2.06% and 1.16%. What
remains is glyph anti-aliasing on Figma's DM Sans cut and the documented
half-pixel stroke snap.

Why the mascot dominates: the exported SVG's filter chain renders as flat grey in
Chromium, so it is retuned to a continuous alpha-noise chain that matches the
reference's mean but not its grain phase or contrast (std 10.4 against 19.3). See
`DEVIATIONS.md`. Diff artefacts are in `visual-checks/diff/`.

### The dashboard (retired 2026-12-27, kept as the 2026-12-06 baseline)

The dashboard's 1.35% is almost entirely glyph anti-aliasing. The diff image
(`visual-checks/diff/dashboard.png`) shows no structural difference: every
border, fill, badge, tab and panel edge composites to white, including the
texture regions. These are the frame's own boxes, each region's share of the
differing pixels from the same `pixelmatch` call as the figure above
(`threshold: 0.1`, `includeAA: false`):

| Region | Differing | Note |
|---|---|---|
| Sidebar | 0.79% | nav and texture |
| — wordmark | 0.10% | a supplied vector |
| — nav rows | 1.60% | cream on dark green: the highest-contrast text on the page |
| — identity block | 9.13% | the densest text in a 250×50 box, at 300 weight |
| — its texture margin (x 10–32) | 0.00% | pure texture, no content on it |
| Account bar | 1.68% | |
| — its 1px bottom rule | 50.00% | 4448 device px, i.e. 0.15% of the frame: the rule sits one device pixel off the frame's centred stroke (the project-wide half-pixel convention) |
| Welcome header | 3.01% | the 50px ExtraLight headline |
| — New project button | 7.76% | centred label, so a 2.5px advance difference re-centres every glyph |
| Metrics | 1.26% | |
| Projects column | 1.30% | |
| — the table | 1.49% | |
| Activity column | 2.15% | |
| — the list | 2.01% | |
| Security reminder | 3.52% | cream on green, plus the title's 10.5px advance residual |
| — its texture, left half | 6.51% | text over texture |
| — Review access button | 4.72% | centred label again |

Two differences are more than anti-aliasing, both documented in
`DEVIATIONS.md`: the account bar's rule sits half a pixel off, and two long
strings end up to 10px short of Figma's advance width. Neither moves any element.

The panels moved from the frame's 1672 × 941 bitmap to the shared contour
artwork's vector crops, and the New project button from that texture to a flat
green. Every textured region either improved or held, and nothing else moved by
a pixel:

| Region | Before | After |
|---|---|---|
| Whole frame | 1.38% | **1.35%** |
| Sidebar | 0.74% | 0.79% |
| Security reminder | 4.02% | 3.52% |
| — its texture, left half | 7.57% | 6.51% |
| New project button | 8.71% | 7.76% |

The panels' mean tone does move — the redrawn artwork is ~2/255 greener and 1.6
lower in red than the bitmap the frame paints — which the 0.1 YIQ threshold does
not count. It moves the region means without moving the differing-pixel shares.

The two auth references were re-exported from the refreshed `45:234` / `82:673`
on 2026-12-06. Comparing the new export against the one it replaced puts them
0.046 % apart over 48/255 — the contour texture moving from a bitmap to a vector
— and re-running the diff reproduces the 5.58 % / 5.80 % above exactly.

### The homepage (not in the table above)

The homepage is a scrolling page rather than a 1440×1024 frame, so it has no row
in the table and no script; it is measured by hand against 1:1 Figma renders. Two
caveats for anyone repeating this: capture **after** the hero's 1 s animation has
settled, and note that the `4:2` render is the state *before* that animation — the
hero is compared against a render of `223:20643` instead, see below.

At the frame's state the hero block differs by a mean of 1.95/255 with 0.65 % of
pixels over 48, i.e. the same font-metric and anti-aliasing class as the auth
screens. The regions this change touched:

| Region | Mean | >24/255 | >48/255 |
|---|---|---|---|
| Hero block at the frame's state (1375×639 at 32.5, 414) | 1.95 | 1.78 % | 0.65 % |
| — the card band | 2.29 | 2.48 % | 0.88 % |
| — the 68 px strip the block clips | 5.29 | 7.37 % | 1.25 % |
| — the green base, left and right | 1.74 / 2.36 | 0.13 / 0.60 % | 0.11 / 0.55 % |
| Footer panel (1360×630) | 6.64 | 3.61 % | 2.90 % |
| Footer cactus cell (538×550 at 862, 2420) | 3.11 | 0.55 % | 0.23 % |
| Footer "Our Socials:" label (419×140 at 130, 2790) | 38.64 | 23.22 % | 20.83 % |

Isolating the pure texture strips — the parts of each green panel that no content
sits on — puts the three vector textures at 0.04–1.07 % of pixels over 48, so they
carry the same artwork the rasters did. What remains on the footer panel is its
text. The build's geometry also lands on the frame exactly: the scene card's black
border starts at y 484 and the footer panel's top edge at y 2345 in both the build
and the Figma render, and both are 2970 px tall.

### The two motions

**Hero.** The component's two states are the animation's endpoints, and both are
checked against the design's own renders. Before the animation the block differs
from the `4:2` render by 0.65 % of pixels over 48, and swapping the card's export
for the uncropped one moved it by 3 pixels (all under 56/255) across the whole
block. Once settled, the card's interior differs from a 1:1 render of `223:20643`
by a mean of **1.06/255 with 0.00 %** of pixels over 48. The green base is the same
artwork in all four renders — it differs by 0.02–0.69 % over 48, all edge
anti-aliasing — and the build never moves it.

Sampled frame by frame from the first paint, the transform runs `+70 → 0 px` with a
wind-up to 79.4 and no overshoot, over the prototype's 1 s. The overshoot is the one
part of the prototype the build drops: it would push the card past the block's top
edge, and since the block clips — as the component does in Figma — it sliced the
card's top border and rounded corners off at the peak. With the curve ending at 1
the transform never goes negative, the border band at rest matches the design render
to **0.00 %** of pixels over 48 with rows 0–13 fully dark in both, and a mid-flight
capture of the top corner shows it whole. During the wind-up the block's top strip is
plain page background, so nothing is half-cut there either. Under
`prefers-reduced-motion: reduce` the animation is `none` and the card sits at its
settled position, filling the block.

**Footer label.** The design's underline is a ~1.5 px rule whose centre sits 69.9 px
below the cap top. Read from the font it came out as a sub-pixel wash at 60 px, so
both thickness and offset are now explicit and the rule lands at 69.5 px with the
same weight; between the old build and the new, only three rows of the label changed
(one for the old rule, two for the new). The label's remaining difference from the
frame is its advance width — Chromium's Cactus Sandwich cut is ~7 px narrower, which
walks every glyph left of the shared right edge out of alignment. That is the same
class of metric difference the dashboard records, and it is why the label band still
reads 39/255; it is not the rule.

## 2. Geometry assertions — 113/113 passed (2026-12-27)

The rows below are the 2026-12-06 baseline (202/202) and include the retired dashboard frame; the current script measures the auth frames and the shared management control sizes (113/113).

`node scripts/geometry-check.mjs`, tolerance ±0.5 px. The auth screens are
measured against their 1440×1024 frames where `--u` is exactly 1; the signed-in
dashboard is measured at 1440×1024 in the fluid shell (232 px rail, 1112 px
content column, 681/330 split, 330×144 cards, 85 px project rows, 102 px request
entries), with data-dependent rows asserted structurally. Highlights of the auth
and shared style groups:

| Group | Result |
|---|---|
| Auth frame 1440×1024; left panel (24, 19, 690, 986) with the 300×86 logo at (64, 93), the 400 mascot at (64, 249) and the three tagline vectors at (62, 717), (62, 827) and (233, 818) | pass |
| Login: form box (720, 19, 690, 986); header 221 tall at 103.5; 40px block gaps; socials 250×60 with a 14px gap; divider 28 tall with its label centred; email/password 514×60, 30 apart; checkbox row 23; CTA 514×59, 30 below; footer 28 | pass |
| Create: same box; header 221.867 tall at 58.066; name row 250×60 with a 14px gap; 30px form rows; footer inside the form | pass |
| Dashboard shell: 1440×1024; 232px sage rail at (0,0) with the 148×42.624 wordmark at (20,22), 200×40 `ProjectSwitcher` at (16,80.6), two 200×42 nav rows at y 136.6 / 182.6, identity block (16,878,200,72) with its 36×36 avatar at (16,895) and Log out (16,966,200,40); 1208px main column at x 232; 1112px content column at x 280 | pass |
| Dashboard sections: welcome (320,32,1032,104); summary (320,164,1032,144) with 330×144 cards at x 320 / 671 / 1022; projects column (320,336,681,409) and requests column (1022,336,330,409); both lists at y 393, 681×352 and 330×352; 41px headings with a 16px heading→list gap; 50px table header at x 321; first 85px project row at y 444; 102px request entry at x 1023 | pass |
| Computed styles: auth Welcome vector 175×34; instructions 350×19 and 408.435×14.867 with their copy; CTA DM Sans 400; dashboard headline and metric figures DM Sans 200 at 50px, project names 300, `font-variation-settings: "opsz" 14` | pass |

## 3. Functional checklist — 77/77 passed

`node scripts/functional-check.mjs`. Later features added checks for the dashboard, projects, tasks, requests, the pipeline strip, the cactus spine, the detail rails and the compact fixed action bars (two assertions: the bar sits on the viewport bottom and the rail padding keeps the panel above it clear at 390×844); the rows below are the auth baseline:

| Check | Result |
|---|---|
| Signup with new data → `/dashboard` showing that name, email and initials (RV) | pass |
| Logout → `/login`; `/dashboard` signed out → `/login` | pass |
| Duplicate signup rejected by PostgreSQL; the account signs in again | pass |
| Wrong password → designed message, red borders (`rgb(171,0,0)` after the 120ms border transition), email retained | pass |
| Seeded account signs in → `/dashboard` | pass |
| Signed-in `/login` and `/signup` → `/dashboard` | pass |
| Session cookie ≈ 1 hour by default, ≈ 30 days with Remember Me, `httpOnly` | pass |
| Expired access cookie is refreshed and rotated by the proxy | pass |
| Checkbox toggles; the password eye toggles the input type; Enter submits | pass |
| Empty signup shows a validation message instead of crashing | pass |

The name, address and initials now render in the sidebar's identity block, so the
three dashboard identity checks read there rather than from the old header.

## 4. Responsive / overflow — 88/88 passed

`node scripts/responsive-check.mjs` audits the homepage, signup, login,
login-error, dashboard, projects, project detail, task list, task detail, request
list and request detail (signup/login plus seven signed-in routes; 88 checks) at
eight viewport sizes. Five desktop widths (1920×1080, 1600×900, 1440×900,
1366×768, 1280×800) assert no horizontal overflow and the stage inside the client
width; vertical scrolling is expected on the homepage and the fluid signed-in
shell. Three compact widths (1024×768, 768×1024, 390×844) switch to the reflowing
layout: no horizontal overflow, the stage spans the viewport, visible text is at
least 13px and pointer targets are at least 44px. The sidebar becomes a compact
top bar (three rows at 560px and below), management columns stack, auth drops the
decorative panel, and the homepage is a single column.

## 5. Performance (production build)

`next start` on the production build, Chromium at 1440×1024 with a fresh
context per page, transfer sizes in KB after gzip:

| Page | Total before → after | Fonts before → after | Images before → after | Requests before → after |
|---|---|---|---|---|
| `/` | 773 → 726 | 166 → 124 | 459 → 459 | 41 → 35 |
| `/login` | 890 → 331 | 166 → 61 | 560 → 119 | 58 → 27 |
| `/dashboard` | 344 → 238 | 166 → 61 | 25 → 25 | 25 → 20 |
| `/projects` | 351 → 246 | 166 → 61 | 25 → 25 | 31 → 26 |
| `/projects/10/tasks` | 354 → 249 | 166 → 61 | 25 → 25 | 34 → 29 |

JS payload stayed at 137–140 KB and CSS at 6–11 KB; CLS was 0 before and after.
The savings come from loading the homepage-only faces in `HomePage.tsx` instead
of the root layout, removing the unused Marcellus/Pinyon faces, disabling
prefetch on the logo link to the prerendered homepage (which had pulled all of
its images into `/login`), and adding intrinsic dimensions, async decoding and
below-fold lazy loading to every image. At 1440×1024 Chromium's lazy-load
margin still covers the whole homepage, so `/` loads the same image bytes
initially; the attributes still defer them on shorter viewports and slow
connections. The dashboard's first render right after server start took ~1.2 s
(server-side data fetch); warm renders settle at ~0.3 s.

## 6. Build

- `npm run build` — pass (TypeScript + route compilation).
- `npx tsc --noEmit` — pass.
- `npm run lint` — 0 errors; 13 warnings, all `@next/next/no-img-element`, where a
  supplied SVG is served as a plain `<img>` because its own stroke, radius or
  filter has to survive (the hero scene, the footer cactus and the social icons
  among them).

## 7. Not verified

- Real-device / cross-browser rendering; only Chromium was used.
- OAuth flows — the social buttons are intentional no-ops.
- Dashboard interactivity: no nav row, "New project", "Review access", "View all
  projects" or "View all activity" has a destination, deliberately. See
  `docs/LIMITATIONS.md`.
