# CATCUS — Homepage design context and recreation package

This folder is a self-contained, implementation-ready record of the **Catcus Homepage — Desktop**
design. It contains the measured layout, the typography and colour values, every static asset
downloaded from the design, and reference screenshots of each area.

The homepage is implemented in `frontend/src/components/homepage/` and served at `/`. This
document is the measured specification that implementation was built against.

> **Binaries removed after implementation.** `assets/` and `reference/` were deleted once the
> build was verified. The runtime copies of every asset now live in
> `frontend/public/assets/homepage/` and the fonts in `frontend/src/app/fonts/`. Paths in this
> document are kept as the original extraction record and no longer resolve on disk.

| Field | Value |
|---|---|
| Figma file | https://www.figma.com/design/FBclI6hmPzrcSUOruwDjMu/CatCus-HomePage |
| Frame link | https://www.figma.com/design/FBclI6hmPzrcSUOruwDjMu/CatCus-HomePage?node-id=4-2 |
| File key | `FBclI6hmPzrcSUOruwDjMu` |
| Root node | `4:2` — "Catcus Homepage - Desktop" |
| Figma frame | 1440 × 3131 px (1 CSS px per design px); built as three scrolling sections (§1) |
| Figma page | `0:1` (Page 1) |
| Extracted | 2026-12-01 |
| Extraction session | Figma MCP session `02ef44ca-5158-4e48-b7f2-69e277d33d27` |

> **Scale.** Every number in this document is in Figma CSS pixels. The frame is 1440 px wide, so
> at a 1440 px viewport these values map 1:1. Do not halve them (the older auth frames were 2880 px
> at 2×; this file is 1×).

---

## Contents

```
frontend/design/homepage/
├── README.md                                  this document
├── assets/                                    30 static assets, downloaded one by one
│   ├── nav-logo-catcus.svg
│   ├── nav-cta-arrow.svg
│   ├── hero-sides-panel-texture.png
│   ├── hero-desert-scene.png
│   ├── hero-mascot.png
│   ├── hero-icon-unlock.svg
│   ├── hero-icon-key.svg
│   ├── hero-icon-file-dock-add.svg
│   ├── hero-icon-shield-check.svg
│   ├── hero-arrow-1.svg … hero-arrow-4.svg
│   ├── trusted-logo-1-diracai.png … trusted-logo-5.svg
│   ├── point-1-cable.svg … point-4-chart.svg
│   ├── footer-wordmark-catcus.svg
│   ├── footer-panel-texture.png
│   ├── footer-cactus-illustration.png
│   ├── footer-team-catcus.svg
│   ├── footer-social-facebook/instagram/youtube/linkedin.svg
│   └── fonts/
│       ├── CactusSandwichPlainFm-ZplK.ttf      ← the family the design uses
│       ├── CactusSandwichFm-OGo3.ttf
│       ├── CactusSandwichFillFm-E42l.ttf
│       └── license.txt
└── reference/                                 screenshots of every area
    ├── 00-full-page-1440x3131.png
    ├── 01-navigation-bar.png
    ├── 01b-nav-cta-button.png                 (crop from the nav render)
    ├── 01c-nav-items-pill.png                 (crop from the nav render)
    ├── 01d-nav-cta-button-export.png          (official export, 200 × 69)
    ├── 02-hero.png
    ├── 02b-hero-illustration-frame.png        (crop, border-aligned)
    ├── 02c-hero-illustration-frame-export.png (official export, 1030 × 704)
    ├── 03-trusted-by.png
    ├── 04-benefits.png                        (official export, 1365 × 299)
    ├── 05-points-frame.png
    ├── 06-footer.png                          (official export, 1368 × 963)
    └── section-renders/                       MCP design-context renders (see §10)
        ├── 00-full-page.png
        ├── 01-navigation-bar.png
        ├── 02-hero.png
        ├── 03-trusted-by.png
        ├── 04-benefits-frame.png
        ├── 05-points-frame.png
        ├── 06-footer-frame.png
        ├── 06b-footer-panel.png
        └── 06c-footer-wordmark-catcus.png
```

---

## 0. Agreed implementation decisions

Settled with the project owner before implementation. These override the raw Figma geometry where
the two differ.

| Decision | Agreed |
|---|---|
| Custom font | **Cactus Sandwich Plain FM** is supplied and included in `assets/fonts/` (§2.5). Self-host it — no substitution needed. |
| Page height | **Do not build a fixed 3131 px canvas.** The page is three stacked scrolling sections — Hero, Middle, Footer — each at approximately its Figma height (§1). |
| CTA label | Keep **"Action"** as a placeholder and implement it as a `<button>`. It stays unwired until the auth hand-off is built (§8). |
| Measurement precision | The values below are the Figma targets. **Approximate values are acceptable for now**; exact pixel tuning happens manually later (§4). |
| Footer overlap | The green panel overlapping the "Catcus" wordmark is **deliberate** (§4). |

---

## 1. Page composition

The page is a single centred column of three stacked sections on a `#f2f2f7` canvas. The Figma frame
is 1440 × 3131, but the build deliberately does **not** use a fixed-height canvas: the three
sections scroll, each at roughly its Figma height.

| Scrolling section | Figma node | Approx. height | Contents |
|---|---|---|---|
| **Hero** | `13:412` | ≈ 975 px | Navigation bar 70 + hero 905 |
| **Middle** | `13:411` | ≈ 962 px | Trusted By 202 + 80 gap + Benefits 299 + 80 gap + Points 301 |
| **Footer** | `14:756` | ≈ 940 px (visual content ≈ 960) | Wordmark + green panel |

Approximate total scroll height ≈ 3,080 px (sections + 100 px gaps + page padding). Treat every
height as a target, not a constraint.

```
┌──────────────────────────── 1440 ────────────────────────────┐
│ 35 px padding top                                             │
│   ┌──────────── Main Frame 1371 × 975 ─────────────┐          │ ← 32.5 px from left
│   │ Navigation Bar            1371 × 70            │          │
│   │ Frame 1                   1371 × 905           │          │
│   │   Hero text  "Security Everywhere."            │          │
│   │   Hero image 1371 × 625 (689 with overflow)    │          │
│   └────────────────────────────────────────────────┘          │
│ 100 px gap                                                    │
│   ┌──────────── Middle Frame 1365 × 962 ───────────┐          │ ← 35.5 px from left
│   │ Trusted By   1365 × 202                        │          │
│   │ 80 px gap                                      │          │
│   │ Benefits     1365 × 299                        │          │
│   │ 80 px gap                                      │          │
│   │ Points       1365 × 301                        │          │
│   └────────────────────────────────────────────────┘          │
│ 100 px gap                                                    │
│   ┌──────────── Footer Frame 1360 × 940 ───────────┐          │ ← 38 px from left
│   │ Catcus wordmark  1360 × 420 (overlaps -90)     │          │
│   │ Green panel      1360 × 630                    │          │
│   │   (content overflows the 940 frame by 20 px)   │          │
│   └────────────────────────────────────────────────┘          │
│ 19 px padding bottom                                          │
└───────────────────────────────────────────────────────────────┘
   left padding 30 px            right padding 34 px
```

The frame's total is `35 + 975 + 100 + 962 + 100 + 940 + 19 = 3131` — a reference figure only. The
build flows by content, so the real scroll height lands near it without being pinned to it.

Each section has a slightly different width (1371 / 1365 / 1360). They are **centred**, not
left-aligned to a shared column, so their left edges sit at 32.5 / 35.5 / 38 px.

Page wrapper (Figma node `4:2`):

```css
background: #f2f2f7;
display: flex;
flex-direction: column;
align-items: center;
gap: 100px;                 /* approximate; may be adjusted */
padding: 35px 34px 19px 30px;
/* no fixed height — the sections stack and the page scrolls */
```

**z-order / overflow:** the hero illustration overflows its section downward and the footer
wordmark overlaps the green panel. Keep normal document flow; the overflows are described in §3
and §7.

---

## 2. Design tokens

### 2.1 Colour

Figma exposes only two variables: `Backgrounds/Secondary` = `#f2f2f7` and a paragraph text style.
Everything else is a raw fill. These are the colours measured from the nodes and the renders.

| Token | Value | Used by |
|---|---|---|
| Page / card background | `#f2f2f7` | `4:2` root; `Backgrounds/Secondary`; point cards `13:250/372/382/392` |
| Nav pill background | `rgba(242, 242, 247, 0.2)` | `11:143` — effectively transparent on the page |
| Primary dark green | `#294936` | CTA button `11:64` |
| Ink / black | `#000000` | hero, benefits headline, nav links, point titles, wordmarks |
| Muted grey (labels) | `#6e6e6e` | "Trusted By:", "Benefits:", benefits subline |
| Muted grey (body) | `#6f6f6f` | point body copy |
| White | `#ffffff` | CTA text, footer text and socials |
| Panel green (raster) | ≈ `#1e392c` – `#213e2f` | baked into `hero-sides-panel-texture.png` / `footer-panel-texture.png`; average `#213e2f` |

The two muted greys are intentional in Figma (`#6e6e6e` vs `#6f6f6f`) — one is set on section
labels, the other on DM Sans body copy. They are indistinguishable on screen; a single `#6e6e6e`
token is acceptable, but the values are recorded exactly.

The dark panel green is **not** a CSS fill. It is a photographic texture baked into a PNG that is
used as a `background-size: cover` image in two places (§3.1 and §7).

### 2.2 Typography

Fonts in the design:

| Family | Weights used | Source |
|---|---|---|
| **Crimson Text** | Regular 400 | Google Fonts — available via `next/font/google` ✅ |
| **Plus Jakarta Sans** | Regular 400 | Google Fonts — available via `next/font/google` ✅ |
| **DM Sans** | Regular 400, optical size 14 | already loaded in `src/app/layout.tsx` ✅ |
| **Cactus Sandwich Plain FM** | Regular 400 | **supplied** — `assets/fonts/CactusSandwichPlainFm-ZplK.ttf` (§2.5) ✅ |

Measured type scale. Crimson Text is `line-height: 1.3` (Figma's "normal") everywhere except the
footer contacts and "Our Socials:" (1.4) and the point titles (1.0):

| Role | Node | Family | Size | Tracking | Line box | Colour |
|---|---|---|---|---|---|---|
| Hero headline | `6:21` | Crimson Text | 200 px | −16 px (−0.08 em) | 260 px (1.3) | `#000` |
| Benefits headline | `13:223` | Crimson Text | 150 px | −7.5 px (−0.05 em) | 195 px (1.3) | `#000` |
| Footer "Our Socials:" | `14:666` | Cactus Sandwich Plain FM | 100 px | −8 px (−0.08 em) | 140 px (1.4) | `#fff`, underlined |
| CTA "Action" | `10:58` | Crimson Text | 50 px | −2.5 px (−0.05 em) | 65 px (1.3) | `#fff` |
| Section labels | `13:194`, `13:222` | Crimson Text | 40 px | −2 px (−0.05 em) | 52 px (1.3) | `#6e6e6e` |
| Point titles | `13:369/376/386/396` | Crimson Text | 35 px | −1.05 px (−0.03 em) | 2 × 35 px (1.0) | `#000` |
| Footer contacts | `14:753` | Crimson Text | 35 px | normal | 49 px (1.4) | `#fff` |
| Nav links | `11:138…11:140` | Crimson Text | 30 px | −1.5 px (−0.05 em) | 39 px (1.3) | `#000` |
| Benefits subline | `13:224` | Plus Jakarta Sans | 25 px | normal | 32 px (≈1.28) | `#6e6e6e` |
| Point body | `13:254/377/387/397` | DM Sans, `opsz 14` | 15 px | −0.075 px (−0.5 %) | 21 px (1.4) | `#6f6f6f` |

Notes:
- Express tracking in `em` (the parenthesised value) so it scales with the relative unit.
- The DM Sans body uses `font-variation-settings: "opsz" 14`, exactly like the existing
  `.u-dm` utility in `src/app/globals.css`. Keep that utility.
- The 35 px point titles use `line-height: 1` (Figma "leading-none"); all other Crimson Text is 1.3.
- The footer "Our Socials:" carries a solid underline (`text-decoration: underline`).

### 2.3 Radii

| Radius | Nodes |
|---|---|
| 40 px | nav pill `11:143`, CTA `11:64`, footer panel top corners `14:436` |
| 35 px | hero image frame top corners `5:5` |
| 30 px | hero side panel `5:3` |
| 0 | point cards (they are flush rectangles) |

### 2.4 Spacing scale observed

`2, 10, 13, 15, 19, 20, 27, 30, 34, 35, 40, 50, 64, 69, 73, 80, 90, 100, 111, 125, 187, 194`
— there is no 4/8 grid. Sizes were hand-set in Figma; keep the exact values rather than snapping
to a token scale.

### 2.5 Custom font files

The footer display font is supplied in `assets/fonts/`:

| File | Family (from the TTF name table) | PostScript name | Size |
|---|---|---|---|
| `CactusSandwichPlainFm-ZplK.ttf` | Cactus Sandwich Plain FM | `CactusSandwichPlainFM` | 54,652 B |
| `CactusSandwichFm-OGo3.ttf` | Cactus Sandwich FM | `CactusSandwichFM` | 101,924 B |
| `CactusSandwichFillFm-E42l.ttf` | Cactus Sandwich Fill FM | `CactusSandwichFillFM` | 31,488 B |

- Only **Plain FM** is used by this design ("Our Socials:"). The other two are the regular and
  filled variants of the same family; keep them for future decorative use.
- All three are TrueType, style Regular (400), 84 glyphs, 1400 units/em.
- Licence: **freeware**, from https://www.fontspace.com/cactus-sandwich-font-f3165 — recorded in
  `assets/fonts/license.txt`. The font is a local asset supplied for this project and is cleared
  for use here; keep the licence file next to the fonts.
- Self-host with `next/font/local` (§12). With plain CSS, declare
  `font-family: "Cactus Sandwich Plain FM"` in an `@font-face` pointing at the `.ttf`.

---

## 3. Section specifications

### 3.1 Navigation Bar — `11:70` (1371 × 70)

Layout: `display:flex; align-items:center; justify-content:space-between;`

| Part | Node | Box | Details |
|---|---|---|---|
| CATCUS logo | `11:127` | 211.909 × 60.9 at (0, 4.55) | `assets/nav-logo-catcus.svg` (intrinsic 212.218 × 61.0356). Black wordmark, transparent background. Link target: `/`. |
| Nav pill | `11:143` | 630 × 70 | `border-radius: 40px; background: rgba(242,242,247,0.2); display:flex; gap:40px; align-items:center; justify-content:center; white-space:nowrap;` Crimson Text 30 px, tracking −1.5 px, `#000`, centred. |
| CTA button | `11:64` | 200 × 69 at (1171, 0.5) | `background:#294936; border-radius:40px; padding:2px 27px;` |

Nav pill contents (text widths at 30 px, measured):

| Label | Node | Width | x within pill |
|---|---|---|---|
| Benefits | `11:138` | 86 | 35.5 |
| Specifications | `11:139` | 144 | 161.5 |
| How-To | `11:141` | 92 | 345.5 |
| Contact Us | `11:140` | 117 | 477.5 |

Content = 439 px text + 3 × 40 px gaps = 559 px inside a fixed 630 px pill, so the effective side
padding is **35.5 px** on each side. (Figma stores `padding: 15px 69px`, which cannot fit the fixed
width — the frame is wider than its padding allows and the text is centred. Use centring, not the
stored padding.)

CTA button internals:

| Part | Node | Box | Details |
|---|---|---|---|
| Label wrapper | `11:63` | 145.403 × 65 | positioned at 27 px from the button's left edge |
| "Action" | `10:58` | 120 × 65, centred at x=60 | Crimson Text 50 px, tracking −2.5 px, white. **Placeholder label** — see §8. |
| Arrow | `10:61` | 25.4 × 25.5, left 82.53 % (≈120 px), `top: calc(50% − 4.75px)` | `assets/nav-cta-arrow.svg` (intrinsic 21.2071 × 16.7071), drawn rotated **−46°** and mirrored horizontally, producing a "↗" mark. |

The three groups are distributed by `space-between` in 1371 px:
logo `0–211.9`, pill `376.45–1006.45`, CTA `1171–1371` (164.55 px gaps).

Reference: `reference/01-navigation-bar.png`, `reference/01b-nav-cta-button.png`,
`reference/01c-nav-items-pill.png`, `reference/01d-nav-cta-button-export.png`.

### 3.2 Hero — `11:125` (1371 × 905)

Layout: `display:flex; flex-direction:column; justify-content:space-between;` → one 20 px gap
between the headline and the image block.

**Headline `6:21` — 1371 × 260**
Text: `Security Everywhere.` (one line, ends with a period)
Crimson Text 400, 200 px, tracking −16 px, `#000`, centred, `line-height: 1.3`, `white-space: nowrap`.
It fills the 1371 px column almost edge to edge.

**Hero image block `6:22` — 1371 × 625** (its content is 689 px tall and overflows 64 px below)

**Main Hero Frame `6:24` — 1371 × 689**, `position: relative`.

| Layer | Node | Box | Details |
|---|---|---|---|
| Side panel | `5:3` | 1375 × 500, centred (`left:50%; translateX(-50%)`), `bottom:64px` | `border-radius:30px`; background `assets/hero-sides-panel-texture.png` (1672 × 941) with `object-fit: cover`. It is 2 px wider than the column on each side, so green shows 189 px to the left and 186 px to the right of the 1000 px illustration frame. |
| Illustration frame | `6:23` | 1000 × 689 at `left:187px; top:0` | container for the layers below |
| Dessert scene | `5:5` | 1000 × 625 at (0,0) | `border: 15px solid #000` on **top/left/right only**; `border-top-left-radius:35px; border-top-right-radius:35px`; background `assets/hero-desert-scene.png` (1586 × 992), `object-fit: cover`. |
| Mascot | `5:4` | 600 × 600, centred, `bottom:0` | `assets/hero-mascot.png` (1254 × 1254 RGBA). It overlaps the scene and extends to y=689, i.e. 64 px below the dessert frame onto the page background. |
| Key icon | `5:24` | 110 × 110 at (269, 75) | `assets/hero-icon-key.svg` (110 × 110) |
| Shield icon | `6:18` | 70 × 85 at (588, 46) | `assets/hero-icon-shield-check.svg` (75.8487 × 90.6103) drawn at `inset:-3.43% -4.18% -3.17% -4.18%` of the 70 × 85 box |
| Unlock icon | `5:18` | 100 × 100 at (759, 199) | `assets/hero-icon-unlock.svg` (100 × 100) |
| File-dock icon | `5:36` | 120 × 120 at (123, 280) | `assets/hero-icon-file-dock-add.svg` (120 × 120) |

Arrows — each is an absolutely positioned, un-rotated wrapper whose inner SVG is rotated:

| Arrow | Node | Wrapper box (in `6:23`) | Inner box | Transform | Asset |
|---|---|---|---|---|---|
| Arrow 1 | `5:52` | 106.274 × 113.55 at (323, 127) | 60 × 96.967 | `rotate(-37deg)` | `hero-arrow-1.svg` (61.0014 × 97.9667) |
| Arrow 2 | `6:2` | 125.067 × 118.764 at (464, 79) | 100 × 107.969 | `rotate(-101deg) scaleY(-1)` | `hero-arrow-2.svg` (101 × 108.97) |
| Arrow 3 | `5:56` | 102.776 × 31.076 at (204.22, 257) | = wrapper | none | `hero-arrow-3.svg` (103.776 × 32.0759) |
| Arrow 4 | `5:48` | 117.185 × 132.971 at (702, 271) | 70 × 113.127 | `rotate(30deg)` | `hero-arrow-4.svg` (71.0014 × 114.127) |

Implementation note: the wrapper is a flex box that centres the rotated inner element; position the
wrapper with `left/top/width/height` and apply the rotation to the inner element. The Figma
metadata `x` for the two rotated arrows (`5:48` = 758.56, `6:2` = 589.07) is the *post-transform
bounding box*, not the CSS origin — use the wrapper values in the table above.

Reference: `reference/02-hero.png`, `reference/02b-hero-illustration-frame.png`,
`reference/02c-hero-illustration-frame-export.png`.

### 3.3 Trusted By — `13:410` (1365 × 202)

Layout: `display:flex; flex-direction:column; justify-content:space-between;` → 50 px gap.

| Part | Node | Box | Details |
|---|---|---|---|
| Label | `13:194` | 1365 × 52 | `Trusted By:` Crimson Text 40 px, tracking −2 px, `#6e6e6e`, left aligned |
| Logo row | `13:408` | 1365 × 100 | `display:flex; gap:125px; align-items:center; justify-content:center;` |

Five logos, 100 px wide, each vertically centred in the 100 px row. Positions inside the 1365 px row:
`182.5, 407.5, 632.5, 857.5, 1082.5` (225 px pitch = 100 px logo + 125 px gap).

| # | Node | Rendered box | Asset | Intrinsic |
|---|---|---|---|---|
| 1 | `13:198` | 100 × 100 | `assets/trusted-logo-1-diracai.png` | 200 × 200 RGBA |
| 2 | `13:201` | 100 × 83 | `assets/trusted-logo-2.svg` | 100 × 83 |
| 3 | `13:210` | 100.004 × 91 | `assets/trusted-logo-3.svg` | 100.004 × 91 |
| 4 | `13:213` | 100 × 73 | `assets/trusted-logo-4.svg` | 100 × 73 |
| 5 | `13:216` | 100 × 100 | `assets/trusted-logo-5.svg` | 100 × 100 |

Logos 2–5 are placeholders in the Figma file ("Demo Icon 1–4"); only logo 1 (DiracAI) is a named
brand. Replace them if real partner logos arrive.

Reference: `reference/03-trusted-by.png`.

### 3.4 Benefits — `13:406` (1365 × 299)

Layout: `display:flex; flex-direction:column; justify-content:space-between;` → two 10 px gaps
(52 + 195 + 32 = 279 px content in a 299 px box).

| Part | Node | Box | Details |
|---|---|---|---|
| Label | `13:222` | 1365 × 52 | `Benefits:` Crimson Text 40 px, tracking −2 px, `#6e6e6e`, left aligned |
| Headline | `13:223` | 1365 × 195 | `We’ve cracked it, the code.` — note the curly apostrophe U+2019. Crimson Text 150 px, tracking −7.5 px, `#000`, centred, one line, `nowrap` |
| Subline | `13:224` | 1365 × 32 | `We shifted the focus to secure auth and reusable code` — Plus Jakarta Sans 400, 25 px, `#6e6e6e`, left aligned |

Reference: `reference/04-benefits.png` (1:1 export); supplementary render at
`reference/section-renders/04-benefits-frame.png`.

### 3.5 Points — `13:405` (1365 × 301)

Layout: one row `13:413`, `display:flex; gap:73px; align-items:center; justify-content:center;`
Total row width = 4 × 285 + 3 × 73 = 1359 px, centred in 1365 px.

Each card (`13:250`, `13:372`, `13:382`, `13:392`) is **285 × 301** with
`background:#f2f2f7` — the same colour as the page, so the cards are visually invisible and only
the 73 px gaps separate the columns. No radius, no border.

Card positions: `x = 0, 358, 716, 1074` (pitch 358 = 285 + 73).

Inside each card, a 260 px-wide block is centred both axes (`left: calc(50% + 0.5px); top: 50%`),
`display:flex; flex-direction:column; gap:13px;`:

```
┌─ 260 ──────────────────────────────┐
│ [75×75 icon]            title 150  │  header row: justify-between, 35 px gap between
│                                    │
│ 13 px gap                          │
│ body copy, 15 px / 21 px line      │  9 lines → 189 px
└────────────────────────────────────┘   total 277 px, centred in 301 (12 px top)
```

Header row is `justify-between`: icon 75 px, title 150 px, leaving 35 px between them.
Titles are fixed at 150 px wide and wrap to two lines at 35 px / line-height 1.0.

| Card | Icon node / asset | Title text |
|---|---|---|
| 1 | `13:251` `point-1-cable.svg` (75 × 75) | `Amplify Insights` (Figma hard-breaks after "Amplify " → "Amplify" / "Insights") |
| 2 | `13:379` `point-2-earth.svg` (75 × 75) | `Global Presence` |
| 3 | `13:389` `point-3-account.svg` (75 × 75) | `Remove Barriers` |
| 4 | `13:399` `point-4-chart.svg` (75 × 75) | `Visual Growth` |

Body copy (identical in all four cards, node `13:254/377/387/397`):

> Lorem ipsum dolor sit amet, consectetur adipiscing elit. Proin nunc ipsum, ornare condimentum
> tincidunt quis, aliquam at libero. Nunc id velit in magna posuere malesuada eget at mi. Integer
> nec luctus dolor. Aliquam ac nunc posuere, vulputate felis facilisis, posuere risus.

DM Sans 400, 15 px, `opsz 14`, tracking −0.075 px, line-height 1.4, `#6f6f6f`.
The Figma text nodes contain a trailing space and a second empty paragraph; do not reproduce the
empty paragraph.

Reference: `reference/05-points-frame.png`.

### 3.6 Footer — `14:756` (1360 × 940)

Layout: `display:flex; flex-direction:column; align-items:center;`

| Part | Node | Box | Details |
|---|---|---|---|
| Catcus wordmark | `14:473` | 1360 × 420, `margin-bottom:-90px` | `assets/footer-wordmark-catcus.svg`. The SVG's own box is 1413.42 × 427.964, drawn inside a 1405.422 × 419.964 wrapper at `inset:-0.95% -0.28%`. Black filled wordmark. Sits **behind** the green panel, which overlaps its bottom 90 px. |
| Green panel | `14:436` | 1360 × 630 | `border-radius:40px 40px 0 0`; background `assets/footer-panel-texture.png` (1672 × 941, byte-identical to `hero-sides-panel-texture.png`), `object-fit: cover`; `display:flex; flex-direction:column; align-items:flex-end; justify-content:flex-end;` |

The panel's content is a 2 × 2 grid, `14:755`: **1270 × 550**, `gap: 111px 194px`,
`grid-template-columns: repeat(2, minmax(0,1fr))`, `grid-template-rows: repeat(2, minmax(0,1fr))`
→ cells **538 × 219.5**. Because the panel is `align-items:flex-end; justify-content:flex-end`,
the grid is flush to the panel's **right and bottom** edges, leaving 90 px on the left and 80 px
above.

| Cell | Node | Content |
|---|---|---|
| row 1, col 1 | `14:688` | `display:flex; flex-direction:column; gap:40px;` → "team Catcus" SVG + contacts |
| rows 1–2, col 2 | `14:435` | cactus illustration, `position:absolute; inset:-0.73% -0.74%` (≈ −4 px each side) |
| row 2, col 1 | `14:686` | "Our Socials:" + four 60 px icons, `width:759px` (overflows the 538 px cell), `display:flex; gap:40px; align-items:center; justify-content:flex-end;` |

Cell (1,1) contents:

| Part | Node | Box | Asset / style |
|---|---|---|---|
| Team Catcus lockup | `14:690` | 550.131 × 93.687 | `assets/footer-team-catcus.svg` (intrinsic 550.131 × 93.6871). White outlined "team Catcus". It is 12 px wider than its 538 px cell and overflows slightly. |
| Email line | `14:483` | full width | `Email: helpdesk@catcus.com` |
| Contact line | `14:482` | full width, 49 px tall | `Contact: +91 12345-12345` |

Contacts (`14:753`) are Crimson Text 35 px, white, line-height 1.4, `gap:10px`.

Cell (2, col 1) contents:

| Part | Node | Box | Details |
|---|---|---|---|
| "Our Socials:" | `14:666` | auto, 100 px type | Cactus Sandwich Plain FM 400, 100 px, tracking −8 px, white, underlined, line-height 1.4, `nowrap`. Font supplied in `assets/fonts` — see §2.5. |
| Social row | `14:684` | flex, gap 20 px | four 60 × 60 icons |
| Facebook | `14:675` | 60 × 60 | `footer-social-facebook.svg` (60 × 60) |
| Instagram | `14:535` | 60 × 60 | `footer-social-instagram.svg` — intrinsic **48 × 48**, so it must scale up to 60 |
| YouTube | `14:678` | 60 × 60 | `footer-social-youtube.svg` (60 × 60) |
| LinkedIn | `14:672` | 60 × 60 | `footer-social-linkedin.svg` (60 × 60) |

Cell (2, rows 1–2) cactus illustration:

`14:435` contains `assets/footer-cactus-illustration.png` (1092 × 1116 RGBA), rendered at about
546 × 558 (the intrinsic size) and centred in the 538 × 550 cell, bleeding ~4 px per side.

**Footer overflow:** the wordmark (420, minus the 90 px negative margin = 330) plus the 630 px
panel = 960 px of content inside a 940 px frame. The bottom 20 px of the panel therefore falls
outside the footer frame, and the page's 19 px bottom padding is almost entirely consumed. In an
implementation, let the panel define the page's end; do not clip it to 940 px.

Reference: `reference/06-footer.png` (1:1 export); supplementary renders at
`reference/section-renders/06-footer-frame.png`, `06b-footer-panel.png`, and
`06c-footer-wordmark-catcus.png`.

---

## 4. Layout rules worth repeating

The values in §3 are the Figma targets; small pixel drift is acceptable for now. These are the
relationships that visibly matter.

1. **Three different section widths, all centred.** 1371 / 1365 / 1360 px. A single shared
   container will be off by up to 11 px per section. Either keep each width or accept the
   difference deliberately.
2. **The hero tiles overflow vertically.** `6:22` is 625 px tall but its child `6:24` is 689 px;
   the mascot and the green panel's bottom edge sit at 625. Do not add `overflow:hidden` to the
   hero section — the overflow is visible in the design.
3. **The footer wordmark is overlapped, not stacked — deliberately.** `margin-bottom:-90px` pulls
   the green panel over the wordmark's bottom 90 px. This overlap is intentional and must not be
   "fixed".
4. **Point cards are invisible.** Their background equals the page background. The section reads as
   four text columns.
5. **The nav pill is effectively transparent.** `rgba(242,242,247,0.2)` over `#f2f2f7` adds ~2 %
   white; the pill is only perceptible by its shape against the hero image when scrolling.
6. **Both dark-green panels share one texture file.** `hero-sides-panel-texture.png` and
   `footer-panel-texture.png` have the same SHA-256
   (`d65a2fe2a7af206907fb926c236b84b2ab035d6b3ea8a99855d5cb6701174b45`). Use one asset and reference
   it twice; delete the duplicate if you prefer. The 1672 × 941 texture is cropped differently by
   `object-fit: cover` in each slot (2.75:1 slot vs 2.16:1 slot), so the grain scale differs —
   that is correct.

---

## 5. Asset manifest

All 30 files are in `assets/`, downloaded individually from the MCP asset URLs and verified with
`file` (SVG parses as `image/svg+xml`, every PNG is a valid RGBA/RGB PNG). Intrinsic sizes below
come from the SVG root `width`/`height` and the PNG headers.

| File | Node | Type | Intrinsic | Rendered | Role |
|---|---|---|---|---|---|
| `nav-logo-catcus.svg` | `11:127` | SVG | 212.218 × 61.0356 | 211.909 × 60.9 | Nav wordmark |
| `nav-cta-arrow.svg` | `10:61` | SVG | 21.2071 × 16.7071 | 25.4 × 25.5 box | CTA diagonal arrow |
| `hero-sides-panel-texture.png` | `5:3` | PNG RGB | 1672 × 941 | 1375 × 500 | Green side panels |
| `hero-desert-scene.png` | `5:5` | PNG RGB | 1586 × 992 | 1000 × 625 | Desert photograph |
| `hero-mascot.png` | `5:4` | PNG RGBA | 1254 × 1254 | 600 × 600 | Pixel cactus mascot |
| `hero-icon-key.svg` | `5:24` | SVG | 110 × 110 | 110 × 110 | Key doodle |
| `hero-icon-shield-check.svg` | `6:18` | SVG | 75.8487 × 90.6103 | 70 × 85 box | Shield check doodle |
| `hero-icon-unlock.svg` | `5:18` | SVG | 100 × 100 | 100 × 100 | Unlock doodle |
| `hero-icon-file-dock-add.svg` | `5:36` | SVG | 120 × 120 | 120 × 120 | File-add doodle |
| `hero-arrow-1.svg` | `5:52` | SVG | 61.0014 × 97.9667 | inner 60 × 96.967, −37° | Squiggle arrow |
| `hero-arrow-2.svg` | `6:2` | SVG | 101 × 108.97 | inner 100 × 107.969, −101° + flip Y | Squiggle arrow |
| `hero-arrow-3.svg` | `5:56` | SVG | 103.776 × 32.0759 | 102.776 × 31.076, none | Curved arrow |
| `hero-arrow-4.svg` | `5:48` | SVG | 71.0014 × 114.127 | inner 70 × 113.127, 30° | Curved arrow |
| `trusted-logo-1-diracai.png` | `13:198` | PNG RGBA | 200 × 200 | 100 × 100 | DiracAI logo |
| `trusted-logo-2.svg` | `13:201` | SVG | 100 × 83 | 100 × 83 | Placeholder logo 2 |
| `trusted-logo-3.svg` | `13:210` | SVG | 100.004 × 91 | 100.004 × 91 | Placeholder logo 3 |
| `trusted-logo-4.svg` | `13:213` | SVG | 100 × 73 | 100 × 73 | Placeholder logo 4 |
| `trusted-logo-5.svg` | `13:216` | SVG | 100 × 100 | 100 × 100 | Placeholder logo 5 |
| `point-1-cable.svg` | `13:251` | SVG | 75 × 75 | 75 × 75 | Amplify Insights icon |
| `point-2-earth.svg` | `13:379` | SVG | 75 × 75 | 75 × 75 | Global Presence icon |
| `point-3-account.svg` | `13:389` | SVG | 75 × 75 | 75 × 75 | Remove Barriers icon |
| `point-4-chart.svg` | `13:399` | SVG | 75 × 75 | 75 × 75 | Visual Growth icon |
| `footer-wordmark-catcus.svg` | `14:473` | SVG | 1413.42 × 427.964 | 1360 × 420 | Giant footer wordmark |
| `footer-panel-texture.png` | `14:436` | PNG RGB | 1672 × 941 | 1360 × 630 | Footer panel background (duplicate of hero panel texture) |
| `footer-team-catcus.svg` | `14:690` | SVG | 550.131 × 93.6871 | 550.131 × 93.687 | "team Catcus" lockup |
| `footer-cactus-illustration.png` | `14:435` | PNG RGBA | 1092 × 1116 | ≈546 × 558 | Cartoon cactus |
| `footer-social-facebook.svg` | `14:675` | SVG | 60 × 60 | 60 × 60 | Facebook |
| `footer-social-instagram.svg` | `14:535` | SVG | 48 × 48 | 60 × 60 | Instagram (scales up) |
| `footer-social-youtube.svg` | `14:678` | SVG | 60 × 60 | 60 × 60 | YouTube |
| `footer-social-linkedin.svg` | `14:672` | SVG | 60 × 60 | 60 × 60 | LinkedIn |

Asset handling rules:

- **Do not edit, recolor, redraw or inline the SVGs.** Their fills (black wordmarks, white footer
  lockups, social marks) are baked in and are what the design uses.
- **Do not override SVG root `width`/`height`.** Size the wrapper, let the SVG scale — except the
  Instagram mark, which is 48 px and must render at 60.
- `hero-mascot.png` is RGBA with fully transparent pixels storing magenta RGB. Keep the alpha
  channel; never flatten it onto white.

---

## 6. Page-level CSS skeleton

A faithful, framework-neutral starting point. Adapt to CSS Modules and the project's relative
unit (§9.2).

```css
.page {
  background: #f2f2f7;
  color: #000;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 100px;                    /* approximate */
  padding: 35px 34px 19px 30px;
  /* no fixed height — the page scrolls through the three sections */
}

/* Three scrolling sections, each roughly its Figma height */
.hero-section   { width: 1371px; display: flex; flex-direction: column; }              /* ≈975px */
.middle-section { width: 1365px; display: flex; flex-direction: column; gap: 80px; }   /* ≈962px */
.footer-section { width: 1360px; display: flex; flex-direction: column; align-items: center; } /* ≈940px */

.nav          { height: 70px; display: flex; align-items: center; justify-content: space-between; }
.hero         { height: 905px; display: flex; flex-direction: column; justify-content: space-between; }
.hero-block   { position: relative; height: 625px; }
.hero-inner   { position: relative; height: 689px; }
.hero-scene   { position: absolute; inset: 0 auto auto 0; width: 1000px; height: 625px; left: 187px; }

.footer-wordmark { margin-bottom: -90px; }
.footer-panel    { width: 1360px; height: 630px; border-radius: 40px 40px 0 0; overflow: hidden;
                   display: flex; align-items: flex-end; justify-content: flex-end;
                   background: url(...) center / cover no-repeat; }
.footer-grid     { width: 1270px; height: 550px; display: grid;
                   grid-template-columns: repeat(2, minmax(0, 1fr));
                   grid-template-rows: repeat(2, minmax(0, 1fr));
                   gap: 111px 194px; }
```

Behaviour notes:

- The hero needs no `overflow` clipping.
- The footer panel's `overflow:hidden` is what produces the rounded top corners on the texture.
- Use `<img>`/background for the texture panels; do not attempt a flat `#294936` fill — the grain
  and swirls are part of the design.

---

## 7. Stacking and overflow summary

| Area | Behaviour |
|---|---|
| Hero green panel | behind the illustration frame; visible 187 px on each side; rounded 30 px |
| Hero dessert scene | 15 px black border on top/left/right, 35 px top corner radii, no bottom border |
| Mascot | above the scene, overlaps the bottom border, hangs 64 px below the scene onto the page |
| Hero icons/arrows | top layer, absolutely positioned over the scene and mascot |
| Footer wordmark | painted first; the green panel (next sibling) overlaps its bottom 90 px |
| Footer cactus illustration | inside the panel, column 2, spans both rows |
| Footer panel | 20 px taller than its 940 px frame → let it define the page bottom |

---

## 8. Interaction and routing

The design is a destination page: the homepage is the public entry point and hands off to the
existing auth screens (`/login`, `/signup`) and the dashboard.

| Element | Suggested destination | Notes |
|---|---|---|
| CTA button `11:64` ("Action") | **not wired yet** | Agreed: implement as a `<button type="button">` labelled "Action" — a deliberate placeholder. Wire it to `/login` or `/signup` in a later step. |
| Nav logo `11:127` | `/` | Current page |
| Nav "Benefits" `11:138` | `#benefits` | Section `13:406` |
| Nav "Specifications" `11:139` | — | **No such section exists in the design.** Point it at `#benefits`, disable it, or plan a section. |
| Nav "How-To" `11:141` | — | **No such section exists in the design.** Same choice as above. |
| Nav "Contact Us" `11:140` | `#contact` / footer | Footer holds email and phone. |
| Email `14:483` | `mailto:helpdesk@catcus.com` | |
| Contact `14:482` | `tel:+911234512345` | |
| Social icons | external URLs | Undesigned hrefs — placeholders. |

States not present in Figma: hover, active, focus, disabled. Use the project's existing accessible
focus convention (`:focus-visible` in `src/app/globals.css`) and record any hover styling in
`DEVIATIONS.md`, as Phase 0 did for the auth screens.

**Wiring into this repo:** `src/app/page.tsx` is currently a redirect-only server component. The
homepage replaces it and should not require a session. The CTA is a `<button>` with no action yet;
when the hand-off is built it should navigate to `/login` or `/signup`. The auth proxy
(`src/proxy.ts`) must continue to leave `/` public.

---

## 9. Deviations and implementation risks

### 9.1 Footer display font — resolved

"Our Socials:" (`14:666`) is live text in **Cactus Sandwich Plain FM Regular**. The font has been
supplied and copied into `assets/fonts/` (§2.5), so the design can be reproduced exactly.

- Use `CactusSandwichPlainFm-ZplK.ttf` (Regular). The regular and filled family variants are also
  present for future decorative use.
- Self-host it with `next/font/local` (§12) or a CSS `@font-face`.
- Keep `assets/fonts/license.txt` with the files. The font is a local asset supplied for this
  project and is cleared for use.
- Do not substitute Crimson Text — the letterforms are entirely different.

The "team Catcus" lockup remains a vector SVG (`footer-team-catcus.svg`), so it does not depend on
the font.

### 9.2 The existing `--u` unit does not fit a scrolling page

`src/app/globals.css` defines
`--u: max(0.35px, min(calc(100vw / 1440), calc(100vh / 900), 2px))`. The `100vh / 900` term exists
so the **fixed 1440 × 900 auth cards** fit short windows. The homepage is 3131 px tall and scrolls,
so tying the unit to viewport height would shrink the entire page on short windows for no benefit.

For the homepage use a width-only unit, e.g. `--u: clamp(0.35px, calc(100vw / 1440), 2px)`, and
keep the `100vh` behaviour scoped to the auth layout.

### 9.3 Other points to decide

| # | Item | Detail |
|---|---|---|
| 1 | CTA label | Figma says "Action". Agreed: keep it, render a `<button>`, wire later. |
| 2 | Missing sections | "Specifications" and "How-To" nav items have no target section in the design. |
| 3 | Floating-point sizes | 211.909, 550.131, 100.004, 106.274… Round to whole pixels or keep fractional; rounding is invisible at 1× but keep the SVG intrinsic sizes. |
| 4 | Nav pill padding | Stored padding (69 px) contradicts the fixed 630 px width. Centre the items; effective padding is 35.5 px. |
| 5 | Placeholder logos | Trusted-by logos 2–5 are unnamed demo marks. |
| 6 | Body copy | Point cards use lorem ipsum; replace with product copy when available (not a visual deviation). |
| 7 | Hover/focus | Undesigned. Follow the auth-screen convention and record it. |
| 8 | Responsive behaviour | **No mobile/tablet frame exists in the Figma file.** Any breakpoint behaviour is an implementation decision, not a design reproduction. |
| 9 | Duplicate texture | `hero-sides-panel-texture.png` and `footer-panel-texture.png` are the same bytes; keep one if you prefer. |
| 10 | Footer 20 px overflow | The footer frame is 20 px shorter than its content; reproduce the panel at full height. |
| 11 | Page structure | Three scrolling sections (Hero / Middle / Footer); no fixed 3131 px canvas — see §1. |
| 12 | Measurement tolerance | Exact pixels may drift; approximations are accepted for now (§0). |

---

## 10. References

Screenshots of every important area, in `reference/`.

**Official Figma exports** — saved at their rendered resolution. The four marked "manual" were
exported from Figma's export panel with **Export → PNG 1×**; the rest came from `get_screenshot`.

| File | Node | Size | What it shows |
|---|---|---|---|
| `00-full-page-1440x3131.png` | `4:2` | 1012 × 2200 (0.70× of 1440 × 3131) | Whole page, for overall rhythm |
| `01-navigation-bar.png` | `11:70` | 1372 × 70 (1:1) | Logo, nav pill, CTA |
| `01b-nav-cta-button.png` | crop of above | 201 × 70 (1:1) | CTA button and arrow at full size |
| `01c-nav-items-pill.png` | crop of above | 630 × 70 (1:1) | Nav pill spacing at full size |
| `01d-nav-cta-button-export.png` | `11:64` | 200 × 69 (1:1, manual) | Clean CTA button export |
| `02-hero.png` | `11:125` | 1375 × 969 (1:1) | Headline + hero image with the green side panels |
| `02b-hero-illustration-frame.png` | crop of above | 1000 × 689 (1:1) | Illustration frame, border-aligned; 64 px of page background below |
| `02c-hero-illustration-frame-export.png` | `6:23` | 1030 × 704 (manual) | Illustration frame including the 15 px stroke bleed |
| `03-trusted-by.png` | `13:410` | 1365 × 202 (1:1) | Label and five logos |
| `04-benefits.png` | `13:406` | 1365 × 299 (1:1, manual) | Label, headline, subline |
| `05-points-frame.png` | `13:405` | 1365 × 301 (1:1) | Four benefit columns |
| `06-footer.png` | `14:756` | 1368 × 963 (manual) | Whole footer, including the deliberate wordmark overlap and the 20 px content overflow |

Notes on the manual exports: Figma includes stroke/effect bleed, which is why `6:23` exports at
1030 × 704 (1000 + 15 px each side, 689 + 15 px top) and `14:756` at 1368 × 963 instead of
1360 × 940. Those extra pixels are the 15 px hero border and the wordmark/panel overflow — not a
different layout.

**Design-context renders** — low-resolution renders returned with `get_design_context`, kept as
supplementary quick-reference images. The Starter plan's per-call limit blocked four
`get_screenshot` requests, which is why those four official exports above were produced manually:

| File | Node | Size | What it shows |
|---|---|---|---|
| `section-renders/00-full-page.png` | `4:2` | — | Whole page |
| `section-renders/01-navigation-bar.png` | `11:70` | 1024 × 53 | Nav bar |
| `section-renders/02-hero.png` | `11:125` | 1024 × 722 | Hero |
| `section-renders/03-trusted-by.png` | `13:410` | 1024 × 152 | Trusted-by |
| `section-renders/04-benefits-frame.png` | `13:406` | 1024 × 224 | **Benefits label, headline, subline** |
| `section-renders/05-points-frame.png` | `13:405` | 1024 × 226 | Points |
| `section-renders/06-footer-frame.png` | `14:756` | 1024 × 721 | **Full footer incl. wordmark overlap** |
| `section-renders/06b-footer-panel.png` | `14:436` | 1024 × 559 | **Green panel, grid, socials** |
| `section-renders/06c-footer-wordmark-catcus.png` | `14:473` | 1024 × 312 | **Catcus wordmark** |

All four sections that were missing official exports are now present (`01d`, `02c`, `04`, `06`), so
the reference set is complete and every measurement in §3 can be checked 1:1 against an export.

---

## 11. Coverage checklist

| Section | Node | Design context | Assets | Reference |
|---|---|---|---|---|
| Root frame | `4:2` | ✅ | — | ✅ |
| Navigation bar | `11:70` | ✅ | 2 | ✅ 1:1 + close-ups + export |
| Hero headline | `6:21` | ✅ | — | ✅ |
| Hero image | `6:22/6:24/6:23` | ✅ | 11 | ✅ 1:1 + aligned crop + export |
| Trusted By | `13:410` | ✅ | 5 | ✅ 1:1 |
| Benefits | `13:406` | ✅ | — | ✅ 1:1 export |
| Points | `13:405` | ✅ | 4 | ✅ 1:1 |
| Footer | `14:756` | ✅ | 8 | ✅ 1:1 export |
| Design variables | `4:2` | `get_variable_defs` | — | — |
| Fonts | — | — | 3 TTFs + licence (§2.5) | — |

Everything visible in the frame is accounted for: 30 static assets + 3 font files, 0 unresolved
image URLs.

---

## 12. Font loading reference

For the two public fonts (add to `src/app/layout.tsx` alongside the existing four):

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

For the supplied display font (the `src` path is relative to the declaring file):

```ts
import localFont from "next/font/local";

const cactusSandwich = localFont({
  src: "../../design/homepage/assets/fonts/CactusSandwichPlainFm-ZplK.ttf",
  weight: "400",
  style: "normal",
  variable: "--font-cactus-sandwich",
  display: "swap",
});
```

```css
.u-cactus-sandwich { font-family: var(--font-cactus-sandwich), serif; }
```

Recommended: copy the fonts into the app (e.g. `public/fonts/cactus-sandwich/`) and point `src`
there. `next/font/local` fingerprints and self-hosts the file; keep `license.txt` alongside it.