# CATCUS — Homepage design context and recreation package

This folder is a self-contained, implementation-ready record of the **Catcus Homepage — Desktop**
design. It contains the measured layout, the typography and colour values, and the manifest of
every static asset the design uses.

The homepage is implemented in `frontend/src/components/homepage/` and served at `/`. This
document is the measured specification that implementation was built against.

> **Binaries not stored here.** The runtime copies of every asset live in
> `frontend/public/assets/homepage/` and the fonts in `frontend/src/app/fonts/`. Paths in this
> document are the extraction record, not files in this folder.

| Field | Value |
|---|---|
| Figma file | https://www.figma.com/design/FBclI6hmPzrcSUOruwDjMu/CatCus-HomePage |
| Frame link | https://www.figma.com/design/FBclI6hmPzrcSUOruwDjMu/CatCus-HomePage?node-id=4-2 |
| File key | `FBclI6hmPzrcSUOruwDjMu` |
| Root node | `4:2` — "Catcus Homepage - Desktop" |
| Figma frame | 1440 × 2970 px (1 CSS px per design px); built as three scrolling sections (§1) |
| Figma page | `0:1` (Page 1) |
| First extracted | 2026-12-01 |
| Re-extracted | 2026-12-04, after the frame was reworked (nav, hero, benefits, points, footer) |
| Re-extracted | 2026-12-06, after the hero illustration, the shared green texture and the footer cactus were re-drawn as vectors |
| Extraction session | Figma MCP session `ee18102b-9e94-406e-bac9-e80fb4ba4197`; vector re-export `0108cf5a-6f05-4485-b7fe-b399377bd5a4` |

> **Scale.** Every number in this document is in Figma CSS pixels. The frame is 1440 px wide, so
> at a 1440 px viewport these values map 1:1. Do not halve them (the older auth frames were 2880 px
> at 2×; this file is 1×).

---

## Contents

```
frontend/design/homepage/
└── README.md                                  this document
```

Runtime assets, all in `frontend/public/assets/homepage/`:

```
nav-logo-catcus.svg          nav-cta-arrow.svg
hero-panel-texture.svg       hero-scene.svg
trusted-logo-1-diracai.png   trusted-logo-2.svg … trusted-logo-5.svg
point-1-cable.svg … point-4-chart.svg
footer-wordmark-catcus.svg   footer-wordmark-catcus-t.svg   (derived: see §3.6)
footer-panel-texture.svg     footer-cactus.svg               footer-team-catcus.svg
footer-social-facebook.svg   footer-social-instagram.svg
footer-social-youtube.svg    footer-social-linkedin.svg
```

The same green contour artwork also fills the login and Create Account panel; that slot is its own
crop and lives with the other auth assets as `frontend/public/assets/auth/panel-texture.svg`.

Fonts are in `frontend/src/app/fonts/` (`CactusSandwichPlainFm.ttf` + `license.txt`).

---

## 0. Agreed implementation decisions

Settled with the project owner. These override the raw Figma geometry where the two differ.

| Decision | Agreed |
|---|---|
| Custom font | **Cactus Sandwich Plain FM** is supplied and self-hosted (§2.5). No substitution. |
| Page height | **Do not build a fixed 2970 px canvas.** The page is three stacked scrolling sections — Main, Middle, Footer — each at its Figma height (§1). |
| CTA label | Keep **"Action"**; wired to `/login`. (§8) |
| Nav | The bar scrolls with the page. It is not pinned. (§3.1) |
| Measurement precision | The values below are the Figma targets. Small pixel drift is accepted (§4). |
| Footer overlap | The green panel overlapping the "Catcus" wordmark is **deliberate** (§3.6). |
| Section gaps | The frame gaps its sections **unevenly** — 80 px below the Main frame, 13 px below the Middle frame — so each section carries its own `margin-top` instead of the page owning one `gap` (§1). |
| Footer spacing | The old build trimmed a uniform 80 px gap by 50 px by hand. The refreshed frame bakes the tighter gap in as 13 px, so that deviation is gone (§3.6). |

---

## 1. Page composition

The page is a single centred column of three stacked sections on a `#f2f2f7` canvas. The Figma
frame is 1440 × 2970, but the build deliberately does **not** use a fixed-height canvas: the
sections scroll, each at its Figma height.

| Scrolling section | Figma node | Height | Contents |
|---|---|---|---|
| **Main** | `13:412` | 1038 px | Navigation Bar 59 + Hero 979 |
| **Middle** | `13:411` | 845 px | Trusted By 202 + 80 gap + Benefits 218 + 80 gap + Points 265 |
| **Footer** | `45:104` | 979 px | Wordmark + green panel |

Total = `15 + 1038 + 80 + 845 + 13 + 979 = 2970` — the frame's height exactly, because the root
frame sets a top padding of 15 and no bottom padding. Its section gaps are **uneven**: the Middle
frame sits 80 px below the Main frame, but the Footer frame starts at y 1991, only 13 px below the
Middle frame's y 1978 bottom edge.

```
┌──────────────────────────── 1440 ────────────────────────────┐
│ 15 px padding top                                             │
│   ┌──────────── Main Frame 1404 × 1038 ────────────┐          │ ← 18 px from left
│   │ Navigation Bar            1404 × 59            │          │
│   │ Hero & Hero Image         1404 × 979           │          │
│   │   Hero text  1404 × 260 at y 30                │          │
│   │   Hero image 1375 × 639 at (14.5, 340)         │          │
│   └────────────────────────────────────────────────┘          │
│ 80 px gap                                                     │
│   ┌──────────── Middle Frame 1371 × 845 ───────────┐          │ ← 34.5 px from left
│   │ Trusted By   1371 × 202                        │          │
│   │ 80 px gap                                      │          │
│   │ Benefits     1371 × 218                        │          │
│   │ 80 px gap                                      │          │
│   │ Points       1371 × 265                        │          │
│   └────────────────────────────────────────────────┘          │
│ 13 px gap                                                     │
│   ┌──────────── Footer Frame 1404 × 979 ───────────┐          │ ← 18 px from left
│   │ Catcus wordmark  1200 × 359 at (102, 45)       │          │
│   │ Green panel      1360 × 630, bottom-aligned    │          │
│   └────────────────────────────────────────────────┘          │
└───────────────────────────────────────────────────────────────┘
```

The Main and Footer frames are 1404 wide and the Middle frame is 1371. All three are **centred**,
not left-aligned to a shared column, so their left edges sit at 18 / 34.5 / 18 px.

Page wrapper (Figma node `4:2`):

```css
background: #f2f2f7;
display: flex;
flex-direction: column;
align-items: center;
padding: 15px 18px 0;
/* no fixed height — the sections stack and the page scrolls */
/* no gap: the two gaps differ, so each section carries its own margin-top */
```

**z-order / overflow:** the hero's two layers and the scene card are single vector exports that
Figma has already clipped to the frame's visible box, so the build no longer clips an oversized
inner frame the way the PNG hero did. The footer wordmark sits behind the green panel, which
overlaps its bottom 55 px. Keep normal document flow; the overflows are described in §3.

---

## 2. Design tokens

### 2.1 Colour

Figma exposes only two variables: `Backgrounds/Secondary` = `#f2f2f7` and a paragraph text style.
Everything else is a raw fill. These are the colours measured from the nodes.

| Token | Value | Used by |
|---|---|---|
| Page / card background | `#f2f2f7` | `4:2` root; `Backgrounds/Secondary`; point cards `13:250/372/382/392` |
| Nav pill background | `rgba(242, 242, 247, 0.2)` | `11:143` |
| Primary dark green | `#294936` | CTA button `11:64` |
| Ink / black | `#000000` | hero, benefits headline, nav links, point titles, wordmarks |
| Muted grey (labels) | `#6e6e6e` | "Trusted By:", "Benefits:" |
| Muted grey (body) | `#6f6f6f` | point body copy |
| White | `#ffffff` | CTA text, footer text and socials |
| Panel green (raster) | ≈ `#1e392c` – `#213e2f` | baked into the panel texture PNGs; average `#213e2f` |

The two muted greys are intentional in Figma (`#6e6e6e` vs `#6f6f6f`) — one is set on section
labels, the other on DM Sans body copy. They are indistinguishable on screen; a single `#6e6e6e`
token is acceptable, but the values are recorded exactly.

The dark panel green is **not** a CSS fill. It is a photographic texture baked into a PNG used as a
`background-size: cover` image in two places (§3.2 and §3.6).

### 2.2 Typography

Fonts in the design:

| Family | Weights used | Source |
|---|---|---|
| **Crimson Text** | Regular 400 | Google Fonts — `next/font/google` ✅ |
| **Plus Jakarta Sans** | Regular 400 | Google Fonts — `next/font/google` ✅ |
| **DM Sans** | Regular 400, optical size 14 | already loaded in `src/app/layout.tsx` ✅ |
| **Cactus Sandwich Plain FM** | Regular 400 | **supplied** (§2.5) ✅ |

Measured type scale. Crimson Text is `line-height: 1.3` (Figma's "normal") everywhere except the
footer contacts and "Our Socials:" (1.4) and the point titles (1.0):

| Role | Node | Family | Size | Tracking | Line box | Colour |
|---|---|---|---|---|---|---|
| Hero headline | `6:21` | Crimson Text | 200 px | −16 px (−0.08 em) | 260 px (1.3) | `#000` |
| Benefits headline | `13:223` | Crimson Text | 120 px | −6 px (−0.05 em) | 156 px (1.3) | `#000`, underlined |
| Footer "Our Socials:" | `14:666` | Cactus Sandwich Plain FM | 100 px | −8 px (−0.08 em) | 140 px (1.4) | `#fff`, underlined |
| CTA "Action" | `10:58` | Crimson Text | 30 px | −1.5 px (−0.05 em) | 39 px (1.3) | `#fff` |
| Section labels | `13:194`, `13:222` | Crimson Text | 40 px | −2 px (−0.05 em) | 52 px (1.3) | `#6e6e6e` |
| Point titles | `13:369/376/386/396` | Crimson Text | 35 px | −1.05 px (−0.03 em) | 2 × 35 px (1.0) | `#000` |
| Footer contacts | `14:483`, `14:482` | **Plus Jakarta Sans** | 35 px | normal | 49 px (1.4) | `#fff` |
| Nav links | `11:138…11:141` | Crimson Text | 30 px | −1.5 px (−0.05 em) | 39 px (1.3) | `#000` |
| Point body | `13:254/377/387/397` | DM Sans, `opsz 14` | 15 px | −0.075 px (−0.5 %) | 21 px (1.4) | `#6f6f6f` |

Notes:
- Express tracking in `em` (the parenthesised value) so it scales with the relative unit.
- The DM Sans body uses `font-variation-settings: "opsz" 14`, exactly like the existing
  `.u-dm` utility in `src/app/globals.css`. Keep that utility.
- The 35 px point titles use `line-height: 1` (Figma "leading-none"); all other Crimson Text is 1.3.
- The benefits headline and "Our Socials:" carry a solid underline. The benefits headline takes its
  thickness from the font; "Our Socials:" cannot — the supplied Cactus Sandwich cut carries a
  hairline underline metric, so both its thickness and its offset are set explicitly (§3.6).
- **The benefits subline of the 2026-12-01 revision is gone.** `13:406` now has two children only.
- **The footer contacts changed family** from Crimson Text to Plus Jakarta Sans in the 2026-12-04
  revision (nodes `14:483`, `14:482`, `variationSettings {wght: 400}`).

### 2.3 Radii

| Radius | Nodes |
|---|---|
| 40 px | nav pill `11:143`, CTA `11:64`, footer panel top corners `14:436` |
| 35 px | hero image frame fill `45:120` (the 15 px stroke sits outside it, so the painted outer corner is 50) |
| 30 px | hero side panel `45:118` |
| 0 | point cards (they are flush rectangles) |

### 2.4 Spacing scale observed

`2, 10, 13, 15, 19, 20, 27, 30, 34, 35, 40, 50, 64, 69, 73, 80, 90, 100, 111, 125, 187, 194`
— there is no 4/8 grid. Sizes were hand-set in Figma; keep the exact values rather than snapping
to a token scale.

### 2.5 Custom font files

The footer display font is self-hosted from `frontend/src/app/fonts/`:

| File | Family | PostScript name | Size |
|---|---|---|---|
| `CactusSandwichPlainFm.ttf` | Cactus Sandwich Plain FM | `CactusSandwichPlainFM` | 54,652 B |

- Only **Plain FM** is used by this design ("Our Socials:"). The regular and filled variants of the
  same family exist but are not part of this design.
- TrueType, style Regular (400), 84 glyphs, 1400 units/em.
- Licence: **freeware**, from https://www.fontspace.com/cactus-sandwich-font-f3165 — recorded in
  `license.txt` next to the font. Keep the licence file with the font.
- Loaded with `next/font/local` as `--font-cactus-sandwich`.

---

## 3. Section specifications

### 3.1 Navigation Bar — `11:70` (1404 × 59)

Layout: `display:flex; align-items:center; justify-content:space-between; padding: 1px 15px;`.
The 15 px insets are part of the node, so the content box is 1374 px; with items at
200 + 631 + 140 that leaves 403 px, split as 201.5 px either side.

| Part | Node | Box | Details |
|---|---|---|---|
| CATCUS logo | `11:127` | 200 × 57 at (15, 1) | `nav-logo-catcus.svg` (intrinsic 200.31 × 57.1367, drawn at `inset:-0.12% 0`). Black wordmark, transparent background. Link target: `/`. |
| Nav pill | `11:143` | 631 × 50 at (416.5, 4.5) | `border-radius: 40px; background: rgba(242,242,247,0.2); display:flex; gap:40px; align-items:center; white-space:nowrap;` Crimson Text 30 px, tracking −1.5 px, `#000`. |
| CTA button | `11:64` | 140 × 50 at (1249, 4.5) | `background:#294936; border-radius:40px; padding:2px 27px;` |

**The pill carries a Figma Glass effect**: `{ type: GLASS, visible: true, radius: 4 }`. In the Figma
UI that is Light −45° at 80 %, Refraction 80, Depth 20, Dispersion 50, Frost 4, Splay 0. It has no
CSS equivalent; the build approximates it (see `DEVIATIONS.md`).

The bar **scrolls with the page**. It is not sticky and nothing on the page is `position: fixed`.

Nav pill contents (text widths at 30 px, measured):

| Label | Node | Width | x within pill |
|---|---|---|---|
| Benefits | `11:138` | 86 | 36 |
| Specifications | `11:139` | 144 | 162 |
| How-To | `11:141` | 92 | 346 |
| Contact Us | `11:140` | 117 | 478 |

Content = 439 px text + 3 × 40 px gaps = 559 px inside a fixed 631 px pill, so the effective side
padding is **36 px** on each side. (Figma stores `padding: 16px 36px`; the 16 px vertical component
cannot apply to a fixed 50 px height and the items are centred, so only the horizontal part is
meaningful.) Because `36 + 559 + 36` is exactly 631, `justify-content: center` and the stored
`justify: MIN` with 36 px padding are equivalent in Figma.

CTA button internals:

| Part | Node | Box | Details |
|---|---|---|---|
| Label wrapper | `11:63` | 86 × 39 | `display:flex; align-items:center; justify-content:center;` — its content (72 + 15.242) overflows by 1.24 px, split evenly |
| "Action" | `10:58` | 72 × 39 | Crimson Text 30 px, tracking −1.5 px, white |
| Arrow | `10:61` | 12 × 9.6 | `nav-cta-arrow.svg` (intrinsic 13.2071 × 10.3071), drawn at `inset:-3.68% -4.17% -3.68% -5.89%` of the 12 × 9.6 box, then `rotate(134deg) scaleY(-1)`, which produces a "↗" mark. Its post-transform bounding box is 15.242 × 15.301. |

### 3.2 Hero — `11:125` (1404 × 979)

Layout: `display:flex; flex-direction:column; align-items:center; gap:50px; padding-top:30px;`

**Headline `6:21` — 1404 × 260 at y 30**
Text: `Security Everywhere.` (one line, ends with a period)
Crimson Text 400, 200 px, tracking −16 px, `#000`, centred, `line-height: 1.3`, `white-space: nowrap`.

**Hero image `224:25863` — 1375 × 639 at (14.5, 340), `overflow: clip`**

One component instance, drawn entirely as vectors and shipped as two exports. The earlier build
stacked a raster side panel, a raster desert photograph, a raster mascot and eight separate little
SVGs by hand; the refreshed frame groups all of it into this instance, so the build is now two
absolutely positioned layers inside a 1375 × 639 block.

| Layer | Node | Box (in the instance) | Asset | Details |
|---|---|---|---|---|
| Side panel | `224:25714` | 1375 × 500 at (0, 139) | `hero-panel-texture.svg` | `border-radius:30px`. Bottom-aligned with the block: 139 + 500 = 639. Stationary in both states. |
| Scene card | `223:4495` | 1030 × 638.63 at (173, 70), or (173, 0) once settled | `hero-scene.svg` | The card's 15 px black stroke, its 51.29 px top radius and its square bottom edge are painted into the export, so no CSS border is involved. |

The scene card is **taller than the block** — 70 + 638.63 = 708.63 against 639 — so the instance
clips its bottom 69.63 px. The block's `overflow: clip` is what hides that strip, and the card's
export is therefore taken from the *second* variant (`223:20720`, below), where the card sits at
y 0 and nothing is cropped: the hidden 70 rows are really in the file and can be revealed. That is
why the CSS needs no border, no `content-box` trick and no clipping wrapper beyond the block.

The instance is centred in the 1404 px hero frame, so the block's left edge lands at
(1404 − 1375) / 2 = 14.5 px and the card's left edge at 14.5 + 173 = 187.5 px, the same absolute
position the old 1000 px node + 15 px stroke produced.

Everything that used to be a separate layer — clouds, sun and distant land, desert vegetation, the
mascot (`main-subject`), the foreground, the weather symbols, the wind and the four arrows — is one
artwork inside `hero-scene.svg` now.

**The two variants are one motion.** The set holds `223:20641` and `223:20643`, and they differ in
exactly one thing: the scene card's y, 70 against 0. Every other node — the panel included — is at
identical coordinates, and rendering both states and differencing them puts the card's band at a
mean of 0.39/255 at a 70 px shift (the panel strips agree to within 7/255, i.e. the panel does not
move at all). So the design's motion is the card rising 70 px while the base holds still: at y 70
the block's top strip is empty and the card's bottom 69.63 px are cut off, and at y 0 the card fills
the block top to bottom.

**The prototype plays it on open.** The instance in `4:2` (`224:25863`) sits at `Property 1=Default`
and carries a reaction of `AFTER_TIMEOUT` at ~0 ms → `CHANGE_TO 223:20643`, smart animate, **1 s**,
easing **ease in and out back**. So `4:2` is a snapshot of the state *before* the animation — the
page is not meant to rest there. Read the interactions off the file rather than inferring them from
the frame: nothing in the frame itself shows that the hero moves at all.

The easing is a "back" curve, so the card winds up before it rises. The build keeps that dip (~9 px)
and drops the curve's outgoing overshoot, which is the one part of the prototype not worth copying:
the card starts flush with the block's top edge, the component clips its own contents — as
`overflow: clip` does in the build — so a tenth of a 70 px overshoot slices the card's top border and
its rounded corners clean off at the peak. See `DEVIATIONS.md`.

### 3.3 Trusted By — `13:410` (1371 × 202)

Layout: `display:flex; flex-direction:column; gap:50px;` with an `items-center` parent.

| Part | Node | Box | Details |
|---|---|---|---|
| Label | `13:194` | 1371 × 52 | `Trusted By:` Crimson Text 40 px, tracking −2 px, `#6e6e6e`, left aligned |
| Logo row | `13:408` | 1371 × 100 | `display:flex; gap:125px; align-items:center; justify-content:center; padding: 0 182px;` |

Five logos, 100 px wide, each vertically centred in the 100 px row. Positions inside the 1371 px row:
`185.5, 410.5, 635.5, 860.5, 1085.5` (225 px pitch = 100 px logo + 125 px gap).

| # | Node | Rendered box | Asset | Intrinsic |
|---|---|---|---|---|
| 1 | `13:198` | 100 × 100 | `trusted-logo-1-diracai.png` | 200 × 200 RGBA |
| 2 | `13:201` | 100 × 83 | `trusted-logo-2.svg` | 100 × 83 |
| 3 | `13:210` | 100.004 × 91 | `trusted-logo-3.svg` | 100.004 × 91 |
| 4 | `13:213` | 100 × 73 | `trusted-logo-4.svg` | 100 × 73 |
| 5 | `13:216` | 100 × 100 | `trusted-logo-5.svg` | 100 × 100 |

Logos 2–5 are placeholders in the Figma file ("Demo Icon 1–4"); only logo 1 (DiracAI) is a named
brand. Replace them if real partner logos arrive.

### 3.4 Benefits — `13:406` (1371 × 218)

Layout: `display:flex; flex-direction:column; gap:10px;` (52 + 10 + 156 = 218).

| Part | Node | Box | Details |
|---|---|---|---|
| Label | `13:222` | 1371 × 52 | `Benefits:` Crimson Text 40 px, tracking −2 px, `#6e6e6e`, left aligned |
| Headline | `13:223` | 1371 × 156 | `We’ve cracked it, the code.` — note the curly apostrophe U+2019. Crimson Text **120 px**, tracking **−6 px**, `#000`, centred, one line, `nowrap`, **underlined** |

The subline ("We shifted the focus to secure auth and reusable code") that this section carried in the
2026-12-01 revision **no longer exists** in the design.

The baseline sits 111 px into the 156 px line box; the design draws the underline starting at 129,
and the build sets an explicit `text-underline-offset` to reach it (`DEVIATIONS.md`).

### 3.5 Points — `13:405` (1371 × 265)

Layout: `display:flex; gap:20px; align-items:center; justify-content:center; padding: 0 10px;`
Total row width = 4 × 284 + 3 × 20 = 1196 px, centred in 1371 px, so the first card starts at 87.5 px.

Each card (`13:250`, `13:372`, `13:382`, `13:392`) is **284 × 265** with `padding:12px`,
`align-items:center` and `background:#f2f2f7` — the same colour as the page, so the cards are
visually invisible and only the 20 px gaps separate the columns. No radius, no border.

Card positions: `x = 87.5, 391.5, 695.5, 999.5` (pitch 304 = 284 + 20).

Inside each card, a 260 px-wide block (`13:371`) is centred on both axes:

```
┌─ 260 ──────────────────────────────┐
│ [75×75 icon]            title      │  header row: justify-between
│                                    │
│ 13 px gap                          │
│ body copy, 15 px / 21 px line      │
└────────────────────────────────────┘   content 277 px in a 265 px card
```

The content block is **277 px** tall inside a 265 px card, so it overflows 6 px above and below; the
card has `overflow: visible` and the fill matches the page, so nothing shows. The 277 comes from the
copy node carrying a trailing blank line — that blank line is what holds the visible text 6 px above
the card's centre, and the build reserves it explicitly.

Header row is `justify-between`: icon 75 px, then the title. The title's box differs per card:

| Card | Icon node / asset | Title text | Title box |
|---|---|---|---|
| 1 | `13:251` `point-1-cable.svg` (75 × 75) | `Amplify Insights` (hard-breaks after "Amplify " → "Amplify" / "Insights") | 113 px, hugging |
| 2 | `13:379` `point-2-earth.svg` (75 × 75) | `Global Presence` | 150 px |
| 3 | `13:389` `point-3-account.svg` (75 × 75) | `Remove Barriers` | 150 px |
| 4 | `13:399` `point-4-chart.svg` (75 × 75) | `Visual Growth` | 150 px |

Because the row is `justify-between`, card 1's narrower box pushes its title 37 px further right than
the others. Titles are 35 px / `line-height: 1.0` and wrap to two lines.

Body copy (identical in all four cards, node `13:254/377/387/397`):

> Lorem ipsum dolor sit amet, consectetur adipiscing elit. Proin nunc ipsum, ornare condimentum
> tincidunt quis, aliquam at libero. Nunc id velit in magna posuere malesuada eget at mi. Integer
> nec luctus dolor. Aliquam ac nunc posuere, vulputate felis facilisis, posuere risus.

DM Sans 400, 15 px, `opsz 14`, tracking −0.075 px, line-height 1.4, `#6f6f6f`.
The Figma text node contains a trailing space and a second empty paragraph; do not reproduce the
paragraph's text, but do account for its line box (§3.5 above).

### 3.6 Footer — `45:104` (1404 × 979)

Layout: `display:flex; flex-direction:column; align-items:center; gap:10px; padding: 0 10px;` — but
both children are **absolutely positioned**, so the frame's 979 px height is what defines the section.

The frame sits 13 px below the middle frame's own bottom edge (footer top y 1991, middle bottom
y 1978) — the frame's gap as drawn. An earlier revision separated every section by 80 px and left
the build to trim 50 px by hand; the refreshed design bakes the tighter footer spacing in, so the
trim is gone and no deviation remains.

| Part | Node | Box | Details |
|---|---|---|---|
| Catcus wordmark | `159:127` | 1200 × 359 at top 45, centred | `footer-wordmark-catcus.svg` (intrinsic 1208 × 367, drawn at `inset:-1.11% -0.33%`, i.e. 1207.92 × 366.97). Black filled wordmark. Sits **behind** the green panel, which overlaps its bottom **55 px** (wordmark bottom 404, panel top 349). |
| Green panel | `224:28138` | 1360 × 630, bottom-aligned and centred | `border-radius:40px 40px 0 0`; background `footer-panel-texture.svg` (1360 × 630 — this slot's own crop of the contour artwork), `object-fit: cover`; `display:flex; flex-direction:column; align-items:flex-end; justify-content:flex-end;` |

The panel's content is a 2 × 2 grid, `14:755`: **1270 × 550**, `gap: 111px 194px`,
`grid-template-columns: repeat(2, minmax(0,1fr))`, `grid-template-rows: repeat(2, minmax(0,1fr))`
→ cells **538 × 219.5**. Because the panel is `align-items:flex-end; justify-content:flex-end`,
the grid is flush to the panel's **right and bottom** edges, leaving 90 px on the left and 80 px
above.

| Cell | Node | Content |
|---|---|---|
| row 1, col 1 | `14:688` | `display:flex; flex-direction:column; gap:10px;` → "team Catcus" SVG + contacts |
| rows 1–2, col 2 | `14:435` | cactus illustration, `inset:-0.73% -0.74%` (≈ −4 px each side) |
| row 2, col 1 | `14:686` | "Our Socials:" + four 60 px icons, hugging (≈759 px, so it overflows the 538 px cell), `display:flex; gap:40px; align-items:center; padding: 40px 0;` |

Cell (1,1) contents:

| Part | Node | Box | Asset / style |
|---|---|---|---|
| Team Catcus lockup | `14:690` | 550.131 × 93.687 | `footer-team-catcus.svg`. White outlined "team Catcus". It is 12 px wider than its 538 px cell and overflows slightly. |
| Contacts | `14:753` | at top 133.69 (i.e. 40 px below the lockup) | `display:flex; flex-direction:column; gap:10px;` |
| Email line | `14:483` | text 491 × 49 | `Email: helpdesk@catcus.com` |
| Contact line | `14:482` | text 434 × 49 | `Contact: +91 12345-12345` |

Contacts are **Plus Jakarta Sans** 400, 35 px, white, line-height 1.4, `gap:10px`, `nowrap`. Their
text is wider than the 393 px contact box and the 538 px cell it sits in.

Cell (2, col 1) contents:

| Part | Node | Box | Details |
|---|---|---|---|
| "Our Socials:" | `14:666` | 419 × 140 | Cactus Sandwich Plain FM 400, 100 px, tracking −8 px, white, line-height 1.4, `nowrap`, underlined with a 1.5 px rule whose centre sits 69.9 px below the cap top |
| Social row | `14:684` | flex, gap 20 px | four 60 × 60 icons |
| Facebook | `14:675` | 60 × 60 | `footer-social-facebook.svg` (60 × 60) |
| Instagram | `14:535` | 60 × 60 | `footer-social-instagram.svg` — intrinsic **48 × 48**, so it must scale up to 60 |
| YouTube | `14:678` | 60 × 60 | `footer-social-youtube.svg` (60 × 60) |
| LinkedIn | `14:672` | 60 × 60 | `footer-social-linkedin.svg` (60 × 60) |

Cell (2, rows 1–2) cactus illustration:

`224:28229` is `footer-cactus.svg` at its natural 538 × 550 — exactly the size of the two-row cell
it occupies, so it needs neither the bleed nor the re-centring the old bitmap
(`footer-cactus-illustration.png`, 1092 × 1116, drawn at about 546 × 558) required.

**Wordmark split.** The `t` glyph must be able to bob independently (§8), so the exported wordmark is
stored as two files that share one viewBox:

- `footer-wordmark-catcus.svg` — the base, five letter groups (`Vector`, `Vector_2`, `Vector_3`,
  `Vector_5`, `Vector_6`), keeping every `<filter>` definition.
- `footer-wordmark-catcus-t.svg` — the `t` (`Vector_4`) with its own `filter3` definition.

At rest the two layers composite pixel-identically to the original export. Regenerate both with
`split-wordmark.py` (see `DEVIATIONS.md`) if the design's wordmark changes again.

---

## 4. Layout rules worth repeating

The values in §3 are the Figma targets; small pixel drift is acceptable. These are the relationships
that visibly matter.

1. **Two section widths, both centred.** 1404 for the Main and Footer frames, 1371 for the Middle
   frame. A single shared container will be off by up to 33 px. Either keep each width or accept the
   difference deliberately.
2. **The hero's card is bigger than the block that holds it.** The card is 638.63 px tall inside a
   639 px block and starts at y 70, so its bottom 69.63 px hang past the block's edge. The block's
   `overflow: clip` hides that strip, and the card's export is 1030 × 639 so the strip can be
   revealed — export it from `223:20720` (the variant that sits the card at y 0), never from
   `223:4495`, which comes back already cut to 569.
3. **The hero's stroke and radius are painted, not applied.** The card's 15 px black stroke, its
   51.29 px top radius and its square bottom edge are part of `hero-scene.svg`. Adding a CSS
   `border` or `border-radius` would double the stroke.
4. **The footer wordmark is overlapped, not stacked — deliberately.** The panel's top edge (349)
   covers the wordmark's bottom 55 px. This is intentional and must not be "fixed".
5. **Point cards are invisible.** Their background equals the page background. The section reads as
   four text columns, and card content deliberately overflows the card box.
6. **The nav pill is effectively transparent.** `rgba(242,242,247,0.2)` over `#f2f2f7` adds ~2 %
   white; the pill is only perceptible by its shape and its Glass effect.
7. **The green contour artwork is one drawing in several crops.** The hero side panel, the footer
   panel, the auth panel and — still as a bitmap — the dashboard sidebar all fill with it, but each
   slot crops it differently. The old build shipped one 1672 × 941 bitmap twice and let
   `object-fit: cover` do the cropping (2.75:1 slot against 2.16:1), which is why the grain scale
   differed between them. The vector exports are taken per slot instead
   (`hero-panel-texture.svg` 1375 × 500, `footer-panel-texture.svg` 1360 × 630,
   `auth/panel-texture.svg` 690 × 986), so each one is 1:1 with its box and `cover` never rescales.

---

## 5. Asset manifest

Intrinsic sizes come from the SVG root `width`/`height` and the PNG headers.

| File | Node | Type | Intrinsic | Rendered | Role |
|---|---|---|---|---|---|
| `nav-logo-catcus.svg` | `11:127` | SVG | 200.31 × 57.1367 | 200 × 57.1367 | Nav wordmark |
| `nav-cta-arrow.svg` | `10:61` | SVG | 13.2071 × 10.3071 | 12 × 9.6 box (bbox 15.242 × 15.301) | CTA diagonal arrow |
| `hero-panel-texture.svg` | `224:25714` | SVG | 1375 × 500 | 1375 × 500 | Green side panel |
| `hero-scene.svg` | `223:20720` | SVG | 1030 × 639 | 1030 × 639 | Desert scene card: backdrop, clouds, sun and land, vegetation, the mascot, the foreground, the weather symbols, the wind and all four arrows |
| `trusted-logo-1-diracai.png` | `13:198` | PNG RGBA | 200 × 200 | 100 × 100 | DiracAI logo |
| `trusted-logo-2.svg` | `13:201` | SVG | 100 × 83 | 100 × 83 | Placeholder logo 2 |
| `trusted-logo-3.svg` | `13:210` | SVG | 100.004 × 91 | 100.004 × 91 | Placeholder logo 3 |
| `trusted-logo-4.svg` | `13:213` | SVG | 100 × 73 | 100 × 73 | Placeholder logo 4 |
| `trusted-logo-5.svg` | `13:216` | SVG | 100 × 100 | 100 × 100 | Placeholder logo 5 |
| `point-1-cable.svg` | `13:251` | SVG | 75 × 75 | 75 × 75 | Amplify Insights icon |
| `point-2-earth.svg` | `13:379` | SVG | 75 × 75 | 75 × 75 | Global Presence icon |
| `point-3-account.svg` | `13:389` | SVG | 75 × 75 | 75 × 75 | Remove Barriers icon |
| `point-4-chart.svg` | `13:399` | SVG | 75 × 75 | 75 × 75 | Visual Growth icon |
| `footer-wordmark-catcus.svg` | `159:127` | SVG | 1208 × 367 | 1207.92 × 366.97 | Giant footer wordmark (base) |
| `footer-wordmark-catcus-t.svg` | `159:127` | SVG | 1208 × 367 | same | Derived `t` overlay |
| `footer-panel-texture.svg` | `224:28138` | SVG | 1360 × 630 | 1360 × 630 | Footer panel background |
| `footer-team-catcus.svg` | `14:690` | SVG | 550.131 × 93.6871 | 550.131 × 93.687 | "team Catcus" lockup |
| `footer-cactus.svg` | `224:28229` | SVG | 538 × 550 | 538 × 550 | Cartoon cactus |
| `footer-social-facebook.svg` | `14:675` | SVG | 60 × 60 | 60 × 60 | Facebook |
| `footer-social-instagram.svg` | `14:535` | SVG | 48 × 48 | 60 × 60 | Instagram (scales up) |
| `footer-social-youtube.svg` | `14:678` | SVG | 60 × 60 | 60 × 60 | YouTube |
| `footer-social-linkedin.svg` | `14:672` | SVG | 60 × 60 | 60 × 60 | LinkedIn |

Asset handling rules:

- **Do not edit, recolor, redraw or inline the SVGs** — except the wordmark split (§3.6), which is
  required for the `t` animation, and the footer cactus's grain filter (§9.4), which does not render
  as exported. Their fills are baked in and are what the design uses.
- **Do not override SVG root `width`/`height`.** Size the wrapper and let the SVG scale — except the
  Instagram mark, which is 48 px and must render at 60.
- The texture exports are the same contour artwork cropped per slot. Each is transparent outside
  its own panel shape, which is what lets the CSS `border-radius` clip them; do not flatten them
  onto the page colour.
- Several SVGs carry generated `id`s (`stroke0_0_N`, `clip0_0_N`, `filterN_g_0_N`) that differ
  between exports while the geometry is identical. Ignore those differences when re-extracting.

---

## 6. Page-level CSS skeleton

A faithful, framework-neutral starting point. Adapt to CSS Modules and the project's relative unit
(§9.2).

```css
.page {
  background: #f2f2f7;
  color: #000;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 15px 18px 0;
  /* no gap: the frame's two gaps differ — see the per-section margins below */
  /* no fixed height — the page scrolls through the three sections */
}

/* Main, Middle, Footer — the frame's two gaps differ, so each carries its own margin */
.main-section   { width: 1404px; overflow: clip; display: flex; flex-direction: column; }
.middle-section { width: 1371px; margin-top: 80px; display: flex; flex-direction: column; gap: 80px; }
.footer-section { position: relative; width: 1404px; height: 979px; margin-top: 13px; }

.nav          { height: 59px; padding: 1px 15px; display: flex; align-items: center; justify-content: space-between; }
.hero         { height: 979px; padding-top: 30px; display: flex; flex-direction: column; align-items: center; gap: 50px; }
.hero-image   { position: relative; width: 1375px; height: 639px; overflow: clip; }
/* both layers are single exports that already fit the block */
.hero-panel   { position: absolute; left: 0; top: 139px; width: 1375px; height: 500px; border-radius: 30px; }
/* top 0 is the settled state; the card animates up into it from +70px on open */
.hero-scene   { position: absolute; left: 173px; top: 0; width: 1030px; height: 639px;
                animation: catRise 1s cubic-bezier(0.68, -0.6, 0.32, 1) both; }

.footer-wordmark { position: absolute; top: 45px; left: 50%; transform: translateX(-50%); width: 1200px; height: 359px; }
.footer-panel    { position: absolute; bottom: 0; left: 50%; transform: translateX(-50%);
                   width: 1360px; height: 630px; border-radius: 40px 40px 0 0;
                   display: flex; align-items: flex-end; justify-content: flex-end;
                   background: url(...) center / cover no-repeat; }
.footer-grid     { width: 1270px; height: 550px; display: grid;
                   grid-template-columns: repeat(2, minmax(0, 1fr));
                   grid-template-rows: repeat(2, minmax(0, 1fr));
                   gap: 111px 194px; }
```

Behaviour notes:

- The hero block's `overflow: clip` is load-bearing: the panel ends at 639 but the card does not —
  before the animation its bottom 69.63 px hang past the block, and this is what hides them (and
  what hides them — and nothing else needs clipping, since the curve never takes the card above the
  block). The footer panel's `border-radius` is what rounds the texture's top corners.
- Use `<img>`/background for the texture panels; do not attempt a flat `#294936` fill — the grain
  and swirls are part of the design.

---

## 7. Stacking and overflow summary

| Area | Behaviour |
|---|---|
| Main frame `13:412` | `overflow: clip`, so the hero's clipped output cannot escape the column |
| Hero green panel `224:25714` | painted first, 1375 × 500 at y 139; the scene card covers its middle, leaving 187.5 px visible on each side; rounded 30 px; does not move |
| Hero scene card `223:4495` | painted on top at (173, 0) once settled, rising there from (173, 70) on open; its 15 px black stroke, 51.29 px top radii and square bottom edge are in the export |
| Hero image slot `224:25863` | 1375 × 639; the block's `overflow: clip` cuts the card's bottom 69.63 px before the animation and reveals them as it rises |
| Mascot, clouds, vegetation, icons, arrows | all inside `hero-scene.svg`; no longer separate layers |
| Footer wordmark | painted first; the green panel (next sibling) overlaps its bottom 55 px |
| Footer cactus `224:28229` | inside the panel, column 2, 538 × 550 — exactly its cell |
| Footer panel | bottom-aligned in the 979 px frame, so it defines the page bottom |

---

## 8. Interaction and routing

The design is a destination page: the homepage is the public entry point and hands off to the
existing auth screens (`/login`, `/signup`) and the dashboard.

| Element | Destination | Notes |
|---|---|---|
| CTA button `11:64` ("Action") | `/login` | The label is still the design's placeholder. |
| Nav logo `11:127` | `/` | Current page |
| Nav "Benefits" `11:138` | `#benefits` | Section `13:406` |
| Nav "Specifications" `11:139` | — | **No such section exists in the design.** Rendered as a non-interactive label. |
| Nav "How-To" `11:141` | — | **No such section exists in the design.** Same as above. |
| Nav "Contact Us" `11:140` | `#contact` | Footer holds email and phone. |
| Email `14:483` | `mailto:helpdesk@catcus.com` | |
| Contact `14:482` | `tel:+911234512345` | |
| Social icons | `#` | Undesigned hrefs — placeholders. |

States not present in Figma: hover, active, focus, disabled. Use the project's existing accessible
focus convention (`:focus-visible` in `src/app/globals.css`) and record any hover styling in
`DEVIATIONS.md`.

**Motion.** The hero's card rises 70 px out of the stationary green base when the page opens — the
design's own two states and the prototype's own reaction (`§3.2`, `DEVIATIONS.md`). The footer
wordmark's `t` bobs ±5 px on a 3 s loop, which is a project addition. Both are off under
`prefers-reduced-motion: reduce`; the card then simply sits where the animation would have left it,
filling the block.

**Wiring into this repo:** `src/app/page.tsx` serves the homepage publicly. The auth proxy
(`src/proxy.ts`) must continue to leave `/` public.

---

## 9. Deviations and implementation risks

### 9.1 Footer display font — resolved

"Our Socials:" (`14:666`) is live text in **Cactus Sandwich Plain FM Regular**, self-hosted (§2.5).
Do not substitute Crimson Text — the letterforms are entirely different.

### 9.2 The existing `--u` unit does not fit a scrolling page

`src/app/globals.css` defines
`--u: max(0.35px, min(calc(100vw / 1440), calc(100vh / 900), 2px))`. The `100vh / 900` term exists
so the **fixed 1440 × 900 auth cards** fit short windows. The homepage is 2970 px tall and scrolls,
so tying the unit to viewport height would shrink the entire page on short windows for no benefit.

For the homepage use a width-only unit, e.g. `--hu: min(calc(100vw / 1440), 1px)`, and keep the
`100vh` behaviour scoped to the auth layout.

### 9.3 Other points to decide

| # | Item | Detail |
|---|---|---|
| 1 | CTA label | Figma says "Action"; wired to `/login`. |
| 2 | Missing sections | "Specifications" and "How-To" nav items have no target section in the design. |
| 3 | Floating-point sizes | 200.31, 550.131, 100.004, 106.274… Round to whole pixels or keep fractional; rounding is invisible at 1× but keep the SVG intrinsic sizes. |
| 4 | Nav pill padding | Stored `padding: 16px 36px` against a fixed 50 px height; only the horizontal component is meaningful (§3.1). |
| 5 | Placeholder logos | Trusted-by logos 2–5 are unnamed demo marks. |
| 6 | Body copy | Point cards use lorem ipsum; replace with product copy when available (not a visual deviation). |
| 7 | Hover/focus | Undesigned. Follow the auth-screen convention and record it. |
| 8 | Responsive behaviour | **No mobile/tablet frame exists in the Figma file.** Any breakpoint behaviour is an implementation decision, not a design reproduction. |
| 9 | Texture crops | Resolved: the contour artwork is exported once per slot rather than shared and re-cropped (§4.7). |
| 10 | Points overflow | The card content is 277 px in a 265 px card. Reproduce the overflow; the fills are identical so it is invisible. |
| 11 | Page structure | Three scrolling sections (Main / Middle / Footer); no fixed 2970 px canvas — see §1. |
| 12 | Measurement tolerance | Exact pixels may drift; approximations are accepted (§0). |

### 9.4 Footer cactus grain filter

Figma's `NOISE` effect on `224:28229` exports as `feTurbulence` → `luminanceToAlpha` → a *discrete*
`feComponentTransfer` (`baseFrequency="2 2"`, `numOctaves="3"`). Chromium renders that as flat
colour: the noise varies faster than one device pixel, so it averages out.

The filter is retuned to a continuous alpha-noise chain — `baseFrequency="1.5"`, `numOctaves="1"`,
and an alpha-slope `feColorMatrix` (`0.95`) in place of the luminance/discrete pair — keeping the
design's own `rgba(0, 0, 0, 0.25)` flood. At the cactus's centre the body then matches the reference
almost exactly (mean 94.7 against 94.4, standard deviation 62.07 against 61.98) and the cell's pixel
diff falls from 12.88 % of pixels over 24/255 to 0.55 %. The grain is finer-grained in Figma
(horizontal gradient 6.31 against 7.25), the same kind of residual recorded for the auth mascot.
This is the second and last edit made to a supplied asset.

---

## 10. Coverage checklist

| Section | Node | Design context | Assets |
|---|---|---|---|
| Root frame | `4:2` | ✅ | — |
| Navigation bar | `11:70` | ✅ | 2 |
| Hero headline | `6:21` | ✅ | — |
| Hero image | `11:125`, `224:25863` | ✅ | 2 |
| Trusted By | `13:410` | ✅ | 5 |
| Benefits | `13:406` | ✅ | — |
| Points | `13:405` | ✅ | 4 |
| Footer | `45:104` | ✅ | 8 |
| Design variables | `4:2` | `get_variable_defs` | — |
| Fonts | — | — | 1 TTF + licence (§2.5) |

Everything visible in the frame is accounted for: 21 static assets + 1 derived overlay + 1 font file,
0 unresolved image URLs.

---

## 11. Font loading reference

For the two public fonts (alongside the existing ones in `src/app/layout.tsx`):

```ts
import { Crimson_Text, Plus_Jakarta_Sans } from "next/font/google";

const crimsonText = Crimson_Text({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-crimson-text",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-plus-jakarta",
  display: "swap",
});
```

```css
.u-crimson     { font-family: var(--font-crimson-text), Georgia, serif; line-height: 1.3; }
.u-jakarta     { font-family: var(--font-plus-jakarta), system-ui, sans-serif; }
/* DM Sans already exists as .u-dm with opsz 14 — reuse it for point body copy. */
```

Crimson Text only needs the Regular weight; every node in this file is 400.

For the supplied display font:

```ts
import localFont from "next/font/local";

const cactusSandwich = localFont({
  src: "./fonts/CactusSandwichPlainFm.ttf",
  weight: "400",
  style: "normal",
  variable: "--font-cactus-sandwich",
  display: "swap",
});
```

```css
.u-cactus-sandwich { font-family: var(--font-cactus-sandwich), serif; }
```

Keep `license.txt` alongside the font.

---

## 12. Wordmark split tooling

`footer-wordmark-catcus-t.svg` is generated, not exported. To regenerate it after a design change:

```bash
python3 -I split-wordmark.py \
  <exported-wordmark.svg> \
  frontend/public/assets/homepage/footer-wordmark-catcus.svg \
  frontend/public/assets/homepage/footer-wordmark-catcus-t.svg \
  Vector_4
```

The script identifies the `t` by its group id, keeps every `<filter>` definition in the base, and
gives the overlay only its own filter. Verify the pair composites identically to the export before
committing (`DEVIATIONS.md`, Homepage).
