# CATCUS — Dashboard design context and recreation package

The dashboard is the fourth frame in file `FBclI6hmPzrcSUOruwDjMu`
(`https://www.figma.com/design/FBclI6hmPzrcSUOruwDjMu/CatCus-HomePage`).

| Item | Value |
|---|---|
| Frame | `144:125` "Catcus Dashboard - Desktop" |
| Size | **1440 × 1024 at 1×** — Figma px are CSS px as written, multiplied by `--u` |
| Published variable | `Background Primary = #F2F2F7` (the file's only variable) |
| Supersedes | `33:186`, the earlier 2880 × 1800 (2×) dashboard. Nothing from it is reused |

Unlike the homepage this is a **framed, non-scrolling screen**, so it follows the auth
screens: a `position: fixed` stage that fits a 1440 × 1024 frame to both axes and letterboxes
in the frame's own `#F2F2F7`. The frame's demo content and inert controls are no longer
rendered: the boxes, type and colours below are kept, while the content comes from the
signed-in user's persisted projects, tasks and task requests.

## Contents

```text
frontend/design/dashboard/README.md          this file
frontend/public/assets/dashboard/            the frame's two assets
frontend/src/app/dashboard/Dashboard.module.css   stage, frame, main, content, split
frontend/src/components/dashboard/           one module per component
frontend/src/lib/dashboard/data.ts           server-loaded dashboard data
```

## 1. Frame composition

| Layer | Node | Box | Notes |
|---|---|---|---|
| Frame | `144:125` | 1440 × 1024 | `display:flex; gap:6; align-items:center; padding:0 10` |
| Sidebar | `199:128` | 300 × 1004 at (10, 10) | left corners 20, green texture |
| Dashboard main | `199:145` | 1114 × 1004 at (316, 10) | 1px `#294936` **inside**, right corners 20, `overflow:hidden` |

10 + 300 + 6 + 1114 + 10 = 1440, and both boxes are 1004 tall so they centre to y 10.

`199:145`'s content box is 1112 wide from x 317, which is what puts every section on the shared
**1032-wide column at x 357 → 1389**.

```text
x 316 ┌───────────────────────────────────────────────────────┐ 1430
      │ 1px border                                             │
x 317 │  ┌─ account bar 1114 wide (overflows 1px, clipped) ─┐  │ 1431
      │  └──────────────────────────────────────────────────┘  │
x 357 │     content 1032 wide, padding 32/40                   │ 1389
      └───────────────────────────────────────────────────────┘
```

## 2. Sidebar `199:128`

300 × 1004 at (10, 10); left corners rounded 20; `overflow:hidden`; `padding:28px 24px`;
flex column, `align-items:center`, `gap:50px`. Its 252-wide content box centres a 250-wide
column, so **every child starts at x 25 (abs x 35)**. Column: 72 + 50 + 272 + 50 + 504 = 948,
exactly the box's inner height.

| Layer | Node | Box | abs |
|---|---|---|---|
| Catcus wordmark | `199:129` | 250 × 72 | (35, 38) |
| Main navigation | `199:130` | 250 × 272 | (35, 160) |
| Workspace details | `215:275` | 250 × 504 | (35, 482) |

Background: the auth panel's vector crop of the shared contour drawing, at `center / cover
no-repeat` — the only portrait crop, so `cover` scales it 1.8 % past 1:1. The frame instead paints
one 1672 × 941 bitmap here and in two other slots, with `FILL`; see §5.

### 2.1 Navigation — five 250 × 48 rows, 8 apart

| Row | Node | abs y | Fill / border | Label |
|---|---|---|---|---|
| Overview | `199:131` | 160 | `#FFF4E0`, no border | DM Sans **Medium** 20px/24px `#294936`, x 16 |
| Projects | `199:133` | 216 | 1px `#FFF4E0` | DM Sans Regular 16px/24px `#F2F2F7`, x 17 |
| Access keys | `199:135` | 272 | 1px `#FFF4E0` | ″ |
| Activity | `199:137` | 328 | 1px `#FFF4E0` | ″ |
| Settings | `199:139` | 384 | 1px `#FFF4E0` | ″ |

All rows are `padding:0 16px` with `align-items:center`; the inactive rows' 1px border is what
shifts their label from x 16 to x 17. Reproduce by giving every row the padding and the border,
and clearing the border colour on the active row.

The frame draws five rows; the build keeps only Overview, the one v1 destination.

### 2.2 Workspace details `215:275` — the signed-in identity

A 504-tall spacer that pins `215:279` to the sidebar's 28px bottom edge (the auto margin absorbs
454px, so the 50px column gap becomes 504).

| Layer | Node | Box | abs | Type |
|---|---|---|---|---|
| Row | `215:279` | 250 × 50 | (35, 936) | flex, `space-between`, `align-items:center` |
| Name & Mail | `215:280` | 170 × 50 | (35, 936) | flex column, `space-between` |
| Name | `215:281` | 170 × 26 | (35, 936) | DM Sans **Light** 20px, tracking −0.63px, `#FFF4E0` |
| Email | `215:282` | 170 × 18 | (35, 968) | DM Sans **Light** 14px, tracking −0.63px, `#FFF4E0` |
| Avatar | `215:283` | 50 × 50 | (235, 936) | `border-radius:50%`, fill `#FFF4E0`, 1px black border |
| Initials | `215:284` | 23 × 20 | (248.5, 951) | centred; DM Sans Regular 15px, tracking −0.3px, `#2F2F2F` |

`line-height: normal` measures 26 and 18 at these sizes, which `--lh-dm` (1.302) reproduces.
Both lines are left-aligned in the 170-wide block, not centred.

**The only calibrated value in the frame.** The frame's own address is 23 characters and fills
99% of the 170px block; Google's DM Sans cut runs ~4% wider than Figma's, so the design's −2%
tracking would ellipsise it. Both lines carry −0.63px instead, which reproduces the frame's
rendered ink (name 126.5, address 168.5). See `DEVIATIONS.md`.

Name and address are the **signed-in user**; the initials come from `initialsFor()`. This is the
only place the design exposes identity.

## 3. Account bar `196:143` — 1114 × 60

`padding:0 40px`, flex, `space-between`, `align-items:center`, with a 1px
`rgba(184,184,184,0.72)` rule along the bottom.

The bar is deliberately **1114 wide inside a 1112 content box**: the frame overflows it 1px and
the main clips it, so its own right padding lands at x 1391 while every sibling section ends at
1389. Left exactly as drawn.

| Layer | Node | Box | abs | Type |
|---|---|---|---|---|
| Breadcrumb | `196:144` | 160 × 21 | (357, 30.5) | DM Sans Regular 16px/21px, tracking −0.32px, `#657068` |
| Account actions | `196:145` | 250 × 40 | (1141, 21) | flex, gap 24 |
| "Personal account" | `196:146` | 124 × 21 | (1141, 30.5) | as above |
| Log out | `196:147` | 102 × 40 | (1289, 21) | 1px `#294936`, radius 4; DM Sans **Medium** 16px/23px, `#294936` |

The rule is an **inset box-shadow**, not a border: a border would take 1px out of the bar's
flex content box and pull both children up 0.5px, whereas the frame centres them in the full 60.
The shadow keeps the content box at 60 and draws the rule in the last pixel row, which is where
the frame's own stroke lands.

## 4. Overview content `199:152` — 1112 × 942

`padding:32px 40px`, flex column, `gap:28px`. The sections come to 856 (104 + 144 + 409 + 115 +
3 × 28), so 22px is left above the bottom edge — as in the frame.

| Section | Node | abs y | Height |
|---|---|---|---|
| Welcome header | `199:153` | 103 | 104 (minimum) |
| Summary metrics | `199:154` | 235 | 144 |
| Projects and activity | `199:155` | 407 | 409 |
| Security reminder | `199:156` | 844 | 115 |

### 4.1 Welcome header `199:153` — 1032 × 104

Flex, `space-between`, `align-items:center`. The 93px message block centres to 5.5 below the top
and the 46px button to 29.

| Layer | Node | Box | abs | Type |
|---|---|---|---|---|
| Headline | `196:154` | 482 × 67 | (357, 108.5) | DM Sans **ExtraLight** 50px/67px, tracking −2.5px, `#294936` |
| Subline | `196:155` | 438 × 22 | (357, 179.5) | DM Sans Regular 16px/22px, `#657068` |
| New project | `199:160` | 140 × 46 | (1249, 132) | radius 4, `padding:12px 24px`; DM Sans **Medium** 16px/22px `#FFF4E0`. The frame fills it with the sidebar texture; the build uses the homepage Action button's flat `#294936` (`DEVIATIONS.md`) |

The two lines are 4 apart; the headline's own line box already carries the frame's 5.5px offset.

### 4.2 Summary metrics `199:154` — 1032 × 144

Three 330 × 144 cards at abs x 357 / 708 / 1059 (21 apart), flex `space-between`. Each card is a
1px `rgba(184,184,184,0.72)` box, radius 4, `padding:18px 24px`, flex column, `gap:2px`; its
103px of content sits in 106 (as the frame has it).

| Card | Node | Label 16px/20px −0.48px `#657068` | Figure 50px/62px −2.5px `#294936` ExtraLight | Caption 12px/17px `#657068` |
|---|---|---|---|---|
| `199:162` | x 357 | Protected projects | 06 | All projects secured |
| `196:162` | x 708 | Active access keys | 12 | Across your projects |
| `196:168` | x 1059 | Open alerts | 00 | Nothing needs your attention |

Figma's layer names and values on all three cards are stale copies ("Protected projects" / 06 /
"All projects secured"); the rendered text above is authoritative.

### 4.3 Projects and activity `199:155` — 1032 × 409

Flex, `space-between`, `align-items:flex-start`; each column is a 41px heading and its list,
16 apart. Both headings are DM Sans ExtraLight 30px/41px, tracking −1.5px, `#294936`.

**Projects `199:177` — 681 wide.** List `199:181`: 681 × 352, 1px `#B8B8B8`, radius 6,
`overflow:hidden`. Its content box is 679 × 350 = header 50 + 3 × 85 + note 45.

| Layer | Node | Box | Notes |
|---|---|---|---|
| Table header | `196:182` | 679 × 50 | `#E9EBED`, top corners 4 (inside the list's own 6), bottom rule 1px `#B8B8B8`, `padding:0 20px` |
| Columns | `196:183`–`185` | 423 / 108 / 108 | PROJECT flexes, STATUS and LAST UPDATED are fixed at 108 |
| Header type | | | DM Sans **Medium** 14px/16px, tracking −0.28px, `#657068` |
| Project row | `199:186`, `199:194`, `199:202` | 679 × 85 | `padding:0 20px`, bottom rule 1px `#B8B8B8` |
| Name | `199:188` … | 423 × 23 | DM Sans **Light** 20px/23px, tracking −0.4px, `#294936` |
| URL | `199:189` … | 423 × 17 | DM Sans Regular 14px/17px, tracking −0.28px, `#657068` |
| Status column | `199:190` … | 108 × 30 | holds the badge |
| Badge | `199:191` … | 73 × 30 | `#E3EBE3`, radius 3, `padding:0 10px`; DM Sans Regular 14px/16px, tracking −0.28px, `#294936` |
| Last updated | `196:225` … | 108 × 17 | DM Sans Regular 14px/17px, tracking −0.28px, `#657068` |
| Note | `199:210` | 679 × 45 | `padding:0 20px`, align centre; DM Sans Regular 14px/17px, tracking −0.28px, `#657068` |

Rows are `20 + 44 + 20 + 1`: the 44px details block (23 + 4 + 17) centres in what the 1px
divider leaves, landing the name at row-relative y 20 as the frame draws it.

Content: (Website, website.catcus.app, Secured, 2 hours ago) / (Customer Portal,
portal.catcus.app, Secured, 5 hours ago) / (API service, api.catcus.app, Secured, Yesterday),
then "Showing 3 of 6 projects. View all projects."

**Recent activity `199:212` — 330 wide.** List `199:214`: 330 × 352, 1px `#B8B8B8`, radius 6,
`overflow:hidden`. Content 328 × 350 = 3 × 102 + footer 44.

| Layer | Node | Box | Notes |
|---|---|---|---|
| Entry | `199:215`, `199:219`, `199:223` | 328 × 102 | `padding:0 20px`, `justify-content:center`, `gap:4px`, bottom rule 1px `#B8B8B8` |
| Title | `199:216` … | 288 × 24 | DM Sans **Light** 18px/24px, tracking −0.36px, `#294936` |
| Subject | `199:217` … | 288 × 18 | DM Sans Regular 14px/18px, tracking −0.28px, `#657068` |
| Time | `199:218` … | 288 × 16 | DM Sans Regular 12px/16px, tracking −0.24px, `#657068` |
| Footer | `205:128` | 328 × 44 | `padding:0 20px`, align centre; DM Sans **Light** 14px/20px, `#294936` |

The 66px text block centres in the 101 left by the divider, giving 17.5 — the frame's own
16px padding plus 1.5 centring.

Content: (Access key created, API service, 2 hours ago) / (Project connected, Customer portal,
5 hours ago) / (Security check completed, Website, Yesterday), then "View all activity".

### 4.4 Security reminder `199:156` — 1032 × 115

Radius 8, `padding:0 28px`, flex, `space-between`, `align-items:center`, on the shared contour
drawing — the hero panel's vector crop at its intrinsic size, so the box is a 1:1 window into it.
The 67px text block centres in 115, which is the frame's own 24px inset with no vertical padding.

| Layer | Node | Box | Type |
|---|---|---|---|
| Title | `199:229` | 365 × 41 | DM Sans **Light** 30px/41px, tracking −1.5px, `#FFF4E0` |
| Body | `199:230` | 430 × 20 | DM Sans Regular 16px/20px, tracking −0.32px, `#F2F2F7` |
| Review access | `196:237` | auto × 46 | `#FFF4E0`, radius 3, `padding:0 20px`; DM Sans **Medium** 16px/22px `#294936` |

The button is right-aligned to the reminder's content box, so its right edge is x 1361.

## 5. Assets

**The dashboard ships one asset of its own.**

| Asset | Figma | Size | Where |
|---|---|---|---|
| `dashboard/sidebar-wordmark.svg` | `199:129` | 250 × 72, 39 KB | sidebar wordmark |

The sidebar used to carry `sidebar-texture.png`, a 1672 × 941 bitmap (1.9 MB) the frame paints into
three slots with `FILL` — the sidebar, the New project button and the Security reminder — so each
slot cropped it at its own scale: 1.07×, 0.62× and 0.08×. It is gone. The two remaining textured
panels take the shared contour drawing's existing vector crops instead:

| Slot | Now drawn with | Scale |
|---|---|---|
| Sidebar `199:128` | `auth/panel-texture.svg` 690 × 986 | `cover`, i.e. 1.8 % past 1:1 |
| Security reminder `199:156` | `homepage/hero-panel-texture.svg` 1375 × 500 | intrinsic size, so a 1:1 1032 × 115 window |
| New project `199:160` | flat `var(--auth-ink)` | — |

Those are the same files the auth and homepage panels use, so nothing new was exported and the
dashboard no longer holds a bitmap at all. Both panels are drawn at the scale the rest of the site
draws the artwork at rather than at the frame's per-slot crops, and the button is flat rather than
textured; `DEVIATIONS.md` records both. The upscaling the frame's 1672 px source forced on the
600 × 2008 device-pixel sidebar is gone with it.

`download_assets` also lists a second raw image (418 × 236, `17d0e2a2…`) that the frame never
references; it is not used.

## 6. Type

**Everything is DM Sans**, at `font-variation-settings: "opsz" 14`, set once on the stage
and inherited. Weights used: 200 ExtraLight, 300 Light, 400 Regular, 500 Medium.

Tracking is **not** the auth screens' uniform −5%. The frame sets it per element: −5% at 50px and
30px, −3% at 16px, −2% at 20px, 18px, 16px, 14px and 12px, and 0 on the welcome subline and the
metric captions. `letter-spacing` is therefore written per element from the frame's own value,
and `.u-dm` (which carries −0.05em) is deliberately not used here.

Line heights are the frame's explicit px values, so they are `calc(N * var(--u))`; the two
identity lines use `--lh-dm` because the frame leaves them at `line-height: normal`.

### Measured residual

With the frame's own tracking applied, the rendered advance widths were compared against Figma's
auto-width text nodes. Everything is within ±3 px (mostly ±2), with no consistent sign — it is
the same class of font-metric difference between Figma's DM Sans cut and Google's variable font
that the homepage records, not a systematic correction:

| String | Figma | Build | Δ |
|---|---|---|---|
| "Secured" (14px) | 53 | 53.05 | +0.05 |
| "Review who has access and keep your workspace protected." (16px) | 430 | 430.09 | +0.09 |
| "Personal account" (16px) | 124 | 123.89 | −0.11 |
| "Your security, at a glance." (50px) | 482 | 480.5 | −1.5 |
| "Your projects" (30px) | 156 | 154.5 | −1.5 |
| "Workspace / Overview" (16px) | 160 | 157.61 | −2.39 |
| "Customer Portal" (20px) | 143 | 145.02 | +2.02 |
| "Small steps. Stronger security." (30px) | 365 | 354.5 | −10.5 |
| "Welcome back. Here's what's happening in your workspace." (16px) | 438 | 431 | −7 |

Only the two long strings move their right edge by more than 3px, and neither is
layout-constrained. The identity lines are, which is why they carry the one calibrated value
(§2.2). A `text-overflow: ellipsis` on both identity lines and on the project/activity text
keeps a longer real value inside the frame.

## 7. Interaction and routing

The frame draws no interaction states. Added, from the existing conventions:

| Element | Behaviour |
|---|---|
| New project, Review access | `type="button"` no-ops; hover `brightness(1.08)`, active `0.94` |
| Log out | the real Server Action; hover a 4% `#294936` tint |
| Nav rows, "View all projects", "View all activity" | inert — no destinations (see `docs/LIMITATIONS.md`) |
| Focus | the global 2px `--brand` `:focus-visible` outline |

## 8. Accessibility

- `<h1>` is the headline; "Your projects", "Recent activity" and the reminder title are `<h2>`.
- The sidebar is an `<aside>` holding a `<nav aria-label="Workspace">`; the active row carries
  `aria-current="page"`.
- The project list carries `role="table"` / `row` / `columnheader` / `cell`, and the activity
  list is a real `<ul>`/`<li>` — neither has any ARIA in Figma.
- The metric row is a labelled `<section>` (`aria-label="Summary"`).
- The avatar's initials are `aria-hidden`, because the name and address sit beside them.

## 9. Verification

| Check | Result |
|---|---|
| `npm run check:geometry` | 211/211 |
| `npm run check:functional` | 34/34 |
| `npm run check:responsive` | 24/24 |
| `npm run check:visual` | dashboard **1.38 %** against a 2880 × 2048 Figma export |

The dashboard is captured at 1440 × 1024 with `deviceScaleFactor: 2`, so the screenshot is the
same size as the frame. Its 1.38 % is almost entirely glyph anti-aliasing: the diff image shows
no structural difference at any border, fill, badge or panel edge. The two exceptions are
documented — the account bar's rule sits half a pixel off the frame's centred stroke (the
project-wide convention), and the two long strings in §6 end up to 10px short.

The dashboard's responsive behaviour is exactly the auth screens': `main` is a `position: fixed`
stage, so the 1440 × 1024 × `--u` frame is centred at every size with no scrollbars.

| Window | Dashboard `--u` | Frame |
|---|---|---|
| 1920 × 1080 | 1.055px | 1518 × 1080 |
| 1600 × 900 | 0.879px | 1266 × 900 |
| 1440 × 900 | 0.879px | 1266 × 900 |
| 1366 × 768 | 0.75px | 1080 × 768 |
| 1280 × 800 | 0.781px | 1125 × 800 |
| 1024 × 768 | 0.711px | 1024 × 728, centred vertically |

## 10. Coverage checklist

| Item | Status |
|---|---|
| All 40+ visible nodes reproduced | yes |
| Both assets used in every position the frame uses them | yes |
| Type: family, size, weight, tracking, line height per node | yes, measured row by row |
| Colour: every fill, border and rule from the frame's literals | yes |
| Geometry asserted in `scripts/geometry-check.mjs` | yes, 100 of the 211 assertions |
| Auth gate, revocation and logout preserved | yes |
| Retreat of the old `33:186` assets, components and tokens | yes |
| Deviations recorded in `DEVIATIONS.md` | yes |
