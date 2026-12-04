# Verification results

Last run: 2026-12-04, Next.js 16.4.6 production build (`next start`), Chromium
(Playwright). Auth screens are captured at 1440×1024 (their frame size) and the
dashboard at 1440×900, both at `deviceScaleFactor: 2`, so the screenshots are the
same size as the Figma frames (2880×2048 and 2880×1800).

## 1. Visual diff vs Figma

| View | Route | Reference | Diff |
|---|---|---|---|
| Create Account | `/signup` | 2880×2048 | 5.58% differing pixels |
| Login | `/login` | 2880×2048 | 5.80% differing pixels |
| Dashboard | `/dashboard` | 1600×1000 only | not compared (see note) |

Nearly all of that is the mascot's grain: with the 400×400 mascot masked out the
difference is 0.85% (login) and 0.64% (signup). The right box alone is 1.60% and
1.13%; its header block (wordmark, "Welcome", instruction) 2.06% and 1.16%. What
remains is glyph anti-aliasing on Figma's DM Sans cut and the documented
half-pixel stroke snap.

Why the mascot dominates: the exported SVG's filter chain renders as flat grey in
Chromium, so it is retuned to a continuous alpha-noise chain that matches the
reference's mean but not its grain phase or contrast (std 10.4 against 19.3). See
`DEVIATIONS.md`. Diff artefacts are in `visual-checks/diff/`.

The Figma API had no dashboard frame above 1600×1000, so the dashboard is not in
the automated table. Sidebar, banner, header and account-card crops match the
reference structurally, and the banner's one-line clip is reproduced.

## 2. Geometry assertions — 127/127 passed

`node scripts/geometry-check.mjs`, tolerance ±0.5 px; auth measured at 1440×1024
(where `--u` is exactly 1) and the dashboard at 1440×900. Full table in the run
output; highlights:

| Group | Result |
|---|---|
| Auth frame 1440×1024; left panel (24, 19, 690, 986) with the 300×86 logo at (64, 93), the 400 mascot at (64, 249) and the three tagline vectors at (62, 717), (62, 827) and (233, 818) | pass |
| Login: form box (720, 19, 690, 986); header 221 tall at 103.5; 40px block gaps; socials 250×60 with a 14px gap; divider 28 tall with its label centred; email/password 514×60, 30 apart; checkbox row 23; CTA 514×59, 30 below; footer 28 | pass |
| Create: same box; header 221.867 tall at 58.066; name row 250×60 with a 14px gap; 30px form rows; footer inside the form | pass |
| Dashboard: sidebar (24, 19, 350, 860), header (396.5, 24, 1020.5, 85), banner (399, 132.5, w 1018), card (399, 422, 650, 457), logout (1200, 804, 217, 75) | pass |
| Computed styles: Welcome vector 175×34; instructions 350×19 and 408.435×14.867 with their copy; CTA DM Sans 400; header title Manrope 600; account value DM Sans 500; `font-variation-settings: "opsz" 14` | pass |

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

## 4. Responsive / overflow — 24/24 passed

`node scripts/responsive-check.mjs`, three auth views plus the dashboard × six
viewports. The auth subtree scales with
`--u: max(0.35px, min(100vw / 1440, 100vh / 1024, 2px))` on a `position: fixed;
inset: 0` stage, so the frame is always centred and any letterboxing is its own
background.

| Viewport | Auth `--u` | Auth frame | Scrollbars |
|---|---|---|---|
| 1920×1080 | 1.055px | 1518×1080, centred horizontally | none |
| 1600×900 | 0.879px | 1266×900, centred horizontally | none |
| 1440×900 | 0.879px | 1266×900, centred horizontally | none |
| 1366×768 | 0.75px | 1080×768, centred horizontally | none |
| 1280×800 | 0.781px | 1125×800, centred horizontally | none |
| 1024×768 | 0.711px | 1024×728, centred vertically | none |

Every case reports `scrollWidth/scrollHeight == clientWidth/clientHeight`, no
scrollbar, and the stage fully inside the viewport. The dashboard stage stays the
centred 1440×900 × `--u` frame at each size.

## 5. Build

- `npm run build` — pass (TypeScript + route compilation).
- `npx tsc --noEmit` — pass.
- `npm run lint` — 0 errors; 22 warnings, all `@next/next/no-img-element` on the
  homepage, where the design's SVGs are served as plain `<img>` (the auth and
  dashboard screens carry the same inline disable comments).

## 6. Not verified

- Full-resolution dashboard pixel diff (only the 1600×1000 render exists; see §1).
- Real-device / cross-browser rendering; only Chromium was used.
- OAuth flows — the social buttons are intentional no-ops.