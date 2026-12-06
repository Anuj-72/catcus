# Verification results

Last run: 2026-12-06, Next.js 16.4.6 production build (`next start`), Chromium
(Playwright). All three framed screens are captured at their frame size,
1440×1024, with `deviceScaleFactor: 2`, so every screenshot is 2880×2048 — the
same size as its Figma export.

## 1. Visual diff vs Figma

| View | Route | Reference | Diff |
|---|---|---|---|
| Create Account | `/signup` | 2880×2048 | 5.58% differing pixels |
| Login | `/login` | 2880×2048 | 5.80% differing pixels |
| Dashboard | `/dashboard` | 2880×2048 | **1.38%** differing pixels |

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

### The dashboard

The dashboard's 1.38% is almost entirely glyph anti-aliasing. The diff image
(`visual-checks/diff/dashboard.png`) shows no structural difference: every
border, fill, badge, tab and panel edge composites to white, including the
texture regions. Per region, at 2×:

| Region | Differing | Note |
|---|---|---|
| Sidebar | 1.50% | texture and nav |
| — wordmark | 5.26% | a supplied vector; anti-aliasing at its spiky outline |
| — nav rows | 2.87% | cream on dark green: the highest-contrast text on the page |
| — identity block | 12.64% | the densest text in a 250×50 box, at 300 weight |
| Account bar | 3.18% | |
| — its 1px bottom rule | 33.27% | 4448 device px, i.e. 0.15% of the frame: the rule sits one device pixel off the frame's centred stroke (the project-wide half-pixel convention) |
| Welcome header | 6.57% | the 50px ExtraLight headline |
| New project button | 11.20% | centred label, so a 2.5px advance difference re-centres every glyph |
| Metrics | 3.03% | |
| Projects column | 3.07% | |
| — the table | 3.33% | |
| Activity column | 4.93% | |
| — the list | 4.57% | |
| Security reminder | 5.55% | cream on green, plus the title's 10.5px advance residual |
| Review access button | 12.17% | centred label again |

Two differences are more than anti-aliasing, both documented in
`DEVIATIONS.md`: the account bar's rule sits half a pixel off, and two long
strings end up to 10px short of Figma's advance width. Neither moves any element.

The two auth references were re-exported from the refreshed `45:234` / `82:673`
on 2026-12-06. Comparing the new export against the one it replaced puts them
0.046 % apart over 48/255 — the contour texture moving from a bitmap to a vector
— and re-running the diff reproduces the 5.58 % / 5.80 % above exactly.

### The homepage (not in the table above)

The homepage is a scrolling page rather than a 1440×1024 frame, so it has no row
in the table and no script; it is measured by hand against a 1:1 render of `4:2`
(1440×2970). After the vector refresh the whole page differs by a mean of
6.91/255, with 4.22 % of pixels over 48 — the same font-metric and anti-aliasing
class as the auth screens. The regions this change touched:

| Region | Mean | >24/255 | >48/255 |
|---|---|---|---|
| Hero artwork block (1376×639) | 1.48 | 1.83 % | 0.70 % |
| Nav bar (untouched) | 0.00 | 0.00 % | 0.00 % |
| Footer panel (1360×630) | 5.69 | 3.63 % | 2.93 % |
| Footer cactus cell (538×550) | 2.05 | 0.55 % | 0.23 % |

Isolating the pure texture strips — the parts of each green panel that no content
sits on — puts the three vector textures at 0.04–1.07 % of pixels over 48, so they
carry the same artwork the rasters did. What remains on the footer panel is its
text. The build's geometry also lands on the frame exactly: the scene card's black
border starts at y 484 and the footer panel's top edge at y 2345 in both the build
and the Figma render, and both are 2970 px tall.

## 2. Geometry assertions — 211/211 passed

`node scripts/geometry-check.mjs`, tolerance ±0.5 px, every framed screen
measured at 1440×1024 where `--u` is exactly 1. The dashboard contributes 100 of
the 211. Highlights:

| Group | Result |
|---|---|
| Auth frame 1440×1024; left panel (24, 19, 690, 986) with the 300×86 logo at (64, 93), the 400 mascot at (64, 249) and the three tagline vectors at (62, 717), (62, 827) and (233, 818) | pass |
| Login: form box (720, 19, 690, 986); header 221 tall at 103.5; 40px block gaps; socials 250×60 with a 14px gap; divider 28 tall with its label centred; email/password 514×60, 30 apart; checkbox row 23; CTA 514×59, 30 below; footer 28 | pass |
| Create: same box; header 221.867 tall at 58.066; name row 250×60 with a 14px gap; 30px form rows; footer inside the form | pass |
| Dashboard: frame 1440×1024; sidebar (10, 10, 300, 1004); wordmark (35, 38, 250, 72); identity row (35, 936, 250, 50) with the avatar (235, 936, 50, 50); main (316, 10, 1114, 1004); account bar (317, 11, 1114, 60) with its breadcrumb inset 40 and Log out (1289, 21, 102, 40); content (317, 71, 1112, 942) | pass |
| Dashboard sections: welcome (357, 103, 1032, 104) with New project right-aligned at 1389; metrics (357, 235, 1032, 144) with cards at 357 / 708 / 1059; projects column (357, 407, 681, 409) and activity column (1059, 407, 330, 409); both lists at y 464, 681×352 and 330×352; table header 50, project rows 515 / 600 / 685 at 85 tall, badge (801, 73×30); activity entries 102 tall at 465 / 567 / 669; reminder (357, 844, 1032, 115) with Review access right-aligned at 1361 | pass |
| Computed styles: auth Welcome vector 175×34; instructions 350×19 and 408.435×14.867 with their copy; CTA DM Sans 400; dashboard headline and metric figures DM Sans 200 at 50px, project names 300, `font-variation-settings: "opsz" 14` | pass |

## 3. Functional checklist — 34/34 passed

`node scripts/functional-check.mjs`:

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

## 4. Responsive / overflow — 24/24 passed

`node scripts/responsive-check.mjs`, three auth views plus the dashboard × six
viewports. All four views scale with
`--u: max(0.35px, min(100vw / 1440, 100vh / 1024, 2px))` on a `position: fixed;
inset: 0` stage, so the frame is always centred and any letterboxing is its own
background.

| Viewport | `--u` | Frame |
|---|---|---|
| 1920×1080 | 1.055px | 1518×1080, centred horizontally |
| 1600×900 | 0.879px | 1266×900, centred horizontally |
| 1440×900 | 0.879px | 1266×900, centred horizontally |
| 1366×768 | 0.75px | 1080×768, centred horizontally |
| 1280×800 | 0.781px | 1125×800, centred horizontally |
| 1024×768 | 0.711px | 1024×728, centred vertically |

Every case reports `scrollWidth/scrollHeight == clientWidth/clientHeight`, no
scrollbar, and the stage fully inside the viewport. The dashboard now behaves
exactly like the auth screens; the frame is the same 1440×1024 × `--u` box at
every size.

## 5. Build

- `npm run build` — pass (TypeScript + route compilation).
- `npx tsc --noEmit` — pass.
- `npm run lint` — 0 errors; 13 warnings, all `@next/next/no-img-element`, where a
  supplied SVG is served as a plain `<img>` because its own stroke, radius or
  filter has to survive (the hero scene, the footer cactus and the social icons
  among them).

## 6. Not verified

- Real-device / cross-browser rendering; only Chromium was used.
- OAuth flows — the social buttons are intentional no-ops.
- Dashboard interactivity: no nav row, "New project", "Review access", "View all
  projects" or "View all activity" has a destination, deliberately. See
  `docs/LIMITATIONS.md`.
