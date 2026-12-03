# Verification results

Last run: 2026-12-03, Next.js 16.4.6 production build (`next start`), Chromium
(Playwright). Auth screens are captured at 1440×1024 (their frame size) and the
dashboard at 1440×900, both at `deviceScaleFactor: 2`, so the screenshots are the
same size as the Figma frames (2880×2048 and 2880×1800).

## 1. Visual diff vs Figma

| View | Route | Reference | Diff |
|---|---|---|---|
| Create Account | `/signup` | 2880×2048 | 5.78% differing pixels |
| Login | `/login` | 2880×2048 | 5.70% differing pixels |
| Dashboard | `/dashboard` | 1600×1000 only | not compared (see note) |

Nearly all of that is the mascot's grain: with the 400×400 mascot masked out the
difference is 2.5%, and the left panel excluding the mascot is 1.8%. Residual
difference there is glyph anti-aliasing — measured bands and ink runs land within
1 device pixel of the reference on both pages.

Why the mascot dominates: the exported SVG's filter chain renders as flat grey in
Chromium, so it is retuned to a continuous alpha-noise chain that matches the
reference's mean but not its grain phase or contrast (std 10.4 against 19.3). See
`DEVIATIONS.md`. Diff artefacts are in `visual-checks/diff/`.

The Figma API had no dashboard frame above 1600×1000, so the dashboard is not in
the automated table. Sidebar, banner, header and account-card crops match the
reference structurally, and the banner's one-line clip is reproduced.

## 2. Geometry assertions — 113/113 passed

`node scripts/geometry-check.mjs`, tolerance ±0.5 px; auth measured at 1440×1024
(where `--u` is exactly 1) and the dashboard at 1440×900. Full table in the run
output; highlights:

| Group | Result |
|---|---|
| Auth frame 1440×1024; left panel (24, 19, 690, 986); logo 300×86 at (78, 72); mascot 400 at (78, 228); tagline 592×187 at (76, 696) | pass |
| Login: form box (720, 19, 690, 986); header 280.8 tall with 37.1 offset; 32px block gaps; socials 306×75 with 8px gap; divider 42 tall; email/password 620×75, 42 apart; options row 33; CTA 620×75, 26 below; footer 35 | pass |
| Create: form box header 275.3 tall with 4.85 offset; 25px block gaps; socials 306×77 centred on a 75 row with 14px gap; names 306×77 with 14px gap; email/password 620×75, 33 apart; T&C row 33; CTA 620×75, 25 below; footer 35 | pass |
| Dashboard: sidebar (24, 19, 350, 860), header (396.5, 24, 1020.5, 85), banner (399, 132.5, w 1018), card (399, 422, 650, 457), logout (1200, 804, 217, 75) | pass |
| Computed styles: Welcome vector 282.069×54.9, subtitle DM Sans 300/25px, CTA DM Sans 400, header title Manrope 600, account value DM Sans 500, `font-variation-settings: "opsz" 14` | pass |
| Signup subtitle renders the corrected copy "Create an account with us to continue to Dashboard" | pass |

## 3. Functional checklist — 34/34 passed

`node scripts/functional-check.mjs`:

| Check | Result |
|---|---|
| Signup with new data → `/dashboard` showing that name, email and initials (RV) | pass |
| Logout → `/login`; `/dashboard` signed out → `/login` | pass |
| Duplicate signup rejected by PostgreSQL; the account signs in again | pass |
| Wrong password → designed message, red borders (`rgb(171,0,0)`), email retained | pass |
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
