---
name: CATCUS
description: Warm cream-and-green project and task management — a desert herbarium of calm, bordered surfaces and sage ink.
colors:
  primary: "#294936"
  primary-deep: "#203d30"
  primary-on: "#f2f2f7"
  sandstone: "#e9e3d6"
  morning-haze: "#f2f2f7"
  sun-bleached-cream: "#fff4e0"
  field: "#fffefa"
  ink: "#18271f"
  text: "#000000"
  muted: "#657068"
  line: "#b8b8b8"
  badge: "#e3ebe3"
  table-head: "#e9ebed"
  error: "#ab0000"
typography:
  display:
    fontFamily: "Crimson Text, Georgia, serif"
    fontSize: "200px"
    fontWeight: 400
    lineHeight: 1.3
    letterSpacing: "-0.08em"
  headline:
    fontFamily: "Crimson Text, Georgia, serif"
    fontSize: "120px"
    fontWeight: 400
    lineHeight: 1.3
    letterSpacing: "-0.05em"
  title:
    fontFamily: "Crimson Text, Georgia, serif"
    fontSize: "35px"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "-0.03em"
  title-ui:
    fontFamily: "DM Sans, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 500
    lineHeight: "24px"
    letterSpacing: "-0.36px"
  body:
    fontFamily: "DM Sans, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: "20px"
    letterSpacing: "-0.3px"
  label:
    fontFamily: "DM Sans, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 500
    lineHeight: "16px"
    letterSpacing: "-0.26px"
  auth-title:
    fontFamily: "DM Sans, system-ui, sans-serif"
    fontSize: "25px"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "-0.05em"
  nav-display:
    fontFamily: "Crimson Text, Georgia, serif"
    fontSize: "30px"
    fontWeight: 400
    lineHeight: 1.3
    letterSpacing: "-0.05em"
rounded:
  xs: "2px"
  sm: "3px"
  md: "6px"
  lg: "10px"
  pill: "13px"
  sheet: "20px"
  hero: "30px"
  nav: "40px"
spacing:
  xxs: "6px"
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "20px"
  xl: "28px"
  xxl: "32px"
  section: "40px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-on}"
    rounded: "{rounded.sm}"
    typography: "{typography.auth-title}"
    height: "59px"
    width: "100%"
  button-primary-compact:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-on}"
    rounded: "{rounded.md}"
    typography: "{typography.label}"
    padding: "0 20px"
    height: "40px"
  button-secondary:
    backgroundColor: "{colors.morning-haze}"
    textColor: "{colors.primary}"
    rounded: "{rounded.md}"
    typography: "{typography.label}"
    padding: "0 16px"
    height: "40px"
  button-social:
    backgroundColor: "transparent"
    textColor: "{colors.text}"
    rounded: "{rounded.xs}"
    width: "250px"
    height: "60px"
  input-field:
    backgroundColor: "{colors.morning-haze}"
    textColor: "{colors.text}"
    rounded: "{rounded.sm}"
    padding: "0 20px"
    height: "60px"
  input-stacked:
    backgroundColor: "{colors.morning-haze}"
    textColor: "{colors.text}"
    rounded: "{rounded.md}"
    padding: "0 16px"
    height: "60px"
  badge:
    backgroundColor: "{colors.badge}"
    textColor: "{colors.primary}"
    rounded: "{rounded.pill}"
    typography: "{typography.label}"
    padding: "0 11px"
    height: "26px"
  panel:
    backgroundColor: "{colors.field}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "20px"
  nav-item-active:
    backgroundColor: "{colors.sun-bleached-cream}"
    textColor: "{colors.primary}"
    rounded: "4px"
    padding: "0 16px"
    height: "48px"
  back-link:
    backgroundColor: "{colors.field}"
    textColor: "{colors.primary}"
    rounded: "{rounded.md}"
    typography: "{typography.body}"
    padding: "0 12px"
    height: "34px"
---

# Design System: CATCUS

## Overview

**Creative North Star: "The Desert Herbarium"**

CATCUS looks like a warm paper herbarium for small teams: Sandstone (`#e9e3d6`) and Morning Haze (`#f2f2f7`) paper, Prickly Sage (`#294936`) ink, and a sun-bleached cream (`#fff4e0`) that marks where the eye should rest. The cactus mascot and the dry, restrained copy set the tone; the interface stays quiet around the work. Public pages carry a large Crimson Text voice and textured panels; the signed-in product uses DM Sans at small sizes, thin warm lines and soft, low-contrast lift.

The palette is fixed: cream, sage green and the error red, with no second accent. Framed screens (auth, dashboard, projects, tasks, requests) are drawn from 1440×1024 Figma frames and measured in design pixels through the `--u` scale unit; the scrolling homepage uses its own `--hu` unit. Nothing is rebuilt with Tailwind: every screen stays as CSS Modules over the tokens in `frontend/src/app/globals.css`.

Depth is softly layered. Paper surfaces are flat; only panels and raised cards receive the soft warm shadow; controls signal state with border darkening and faint sage tints. Motion is restrained: short 120–160 ms color and border transitions on controls, one scripted rise for the homepage hero card, and full `prefers-reduced-motion` support.

**Key Characteristics:**
- Warm cream paper, sage-green ink, one error red; no other accents.
- Two type voices: Crimson Text for public display, DM Sans for product UI.
- Bordered, softly lifted cards on a tinted stage; flat paper everywhere else.
- One scaling unit per surface (`--u` for framed screens, `--hu` for the homepage).
- Explicit states: hover tints, 2 px green focus ring, disabled opacity, real error styling.
- Compact layout at 1024 px and below with 44 px hit targets and stacked columns.

## Colors

Sage and sandstone: three neutrals (Sandstone, Morning Haze, Field), one brand green and one error red.

### Primary
- **Prickly Sage** (`#294936`, `--auth-ink`, `--home-accent`): the single brand accent. Carries primary button fills, labels, links, active nav text, borders on focused fields, panel headings and the 2 px `:focus-visible` outline.
- **Deep Prickly Sage** (`#203d30`, `--brand`): global focus outline and the darkest green step.
- **On Prickly Sage** (`#f2f2f7`, `--auth-on-ink`): text on primary fills and inbox labels; homepage footer copy uses `#ffffff` (`--home-on-accent`).
- **Sage Tints**: `rgba(41, 73, 54, 0.04)` hover, `0.06` active, `0.12` press and focus ring.

### Neutral
- **Sandstone** (`#e9e3d6`, `--page`): the app canvas behind framed screens; also the base the soft surface lines are mixed from.
- **Morning Haze** (`#f2f2f7`, `--auth-bg`, `--home-bg`): auth stage, dashboard and management stage, field interiors, secondary button fills, homepage backgrounds.
- **Field** (`#fffefa`, `--field`): signed-in panels and surfaces that sit on Morning Haze.
- **Sun-bleached Cream** (`#fff4e0`, `--dash-cream`): active sidebar nav fill, inactive nav borders and dashboard button fills.
- **Ink** (`#18271f`, `--ink`): global body ink and panel text; `#000000` (`--auth-text`, `--home-ink`) for auth field text and homepage headings.
- **Muted** (`#657068`, `--dash-muted`, `--auth-placeholder`): body, label and caption copy, placeholders; homepage muted greys are `#6e6e6e` (section labels) and `#6f6f6f` (point body).
- **Line** (`#b8b8b8`, `--auth-line`): field, social button and checkbox borders; warm derivatives `--surface-line` (48% line + Sandstone) and `--surface-line-strong` (72% + Sandstone) for management surfaces.
- **Badge / Table Head**: `#e3ebe3` (`--dash-badge`) for status badges, `#e9ebed` (`--dash-head`) for table headers.

### Error
- **Signal Red** (`#ab0000`, `--error`): error text, invalid field borders and error glow. Tints at 6% and 12%; soft line at 40% opacity.

### Named Rules

**The Green Is Ink Rule.** Prickly Sage `#294936` is the only brand accent and behaves like ink: it carries borders, labels, links, active states and primary fills. Nothing else introduces a hue.

**The Warm Paper Rule.** Framed products stand on Morning Haze inside a Sandstone canvas; panels and raised cards use Field `#fffefa` with a warm `--surface-line` border. No pure-white surfaces on management screens.

## Typography

**Display / Body / Label-Mono Fonts:** Crimson Text (`Georgia, serif`) for the homepage's display voice, DM Sans (`system-ui, sans-serif`, `opsz` 14, tracking −5%) for the signed-in product and auth frames, Plus Jakarta Sans for footer contact lines, and the custom Cactus Sandwich face for the homepage footer wordmark (never used for UI text).

### Hierarchy
- **Display** (Crimson Text 400, 200 px `--hu`, line-height 1.3, tracking −0.08em): the single homepage hero title; clamps to `clamp(40px, 11vw, 84px)` on compact screens.
- **Headline** (Crimson Text 400, 120 px `--hu`, line-height 1.3, tracking −0.05em): homepage section statements; 40 px section labels.
- **Title** (Crimson Text 400, 35 px `--hu`, line-height 1, tracking −0.03em): homepage point cards.
- **UI Title** (DM Sans 500, 18 px, line-height 24 px, tracking −0.36 px): panel and section headings; page titles run to 30–50 design px, scales down to 28 px on compact screens.
- **Body** (DM Sans 400, 15 px, line-height 20 px, tracking −0.3 px): management copy, descriptions, hints; muted `#657068` for secondary copy. Homepage point body is 15 px `--hu` at −0.005em.
- **Label** (DM Sans 500, 13 px, line-height 16 px, tracking −0.26 px): stacked field labels, badges, meta, filters; table cells and row titles use 14 design px.
- **Auth Title / CTA** (DM Sans 400, 25 px, line-height 1.4, tracking −0.05em): primary CTA label and auth headings; compact CTA drops to 14 px weight 500 at −0.28 px.
- **Nav Display** (Crimson Text 400, 30 px `--hu`, line-height 1.3, tracking −0.05em): homepage nav links and CTA.

## Layout

Framed screens fit a 1440×1024 design frame that letterboxes on other aspect ratios. The signed-in frame is a 300×1004 textured sidebar plus a 1114×1004 main box with a 6 px gap and 10 px side insets; the main box has a 60 px account bar and a scrollable `.content` column padded 32/40 design px with 28 px gaps. The dashboard splits into a 681 px projects column and a 330 px requests column with a 16 px gap. Management screens use a main column plus a 330 px side column on the same grid; panels pad 20 px with 16 px gaps.

Auth frames centre a 690×986 right-hand box (24/19/30/19 insets) beside a left card. The homepage is a scrolling page: content is measured in `--hu = min(100vw / 1440, 1px)` and centred in a 1404 px frame.

At **1024 px and below** the fixed frames reflow: stages become block flow, sidebars collapse into a compact header, columns stack, padding drops to 16–20 px, controls grow to 44–56 px hit targets, and design-px radii become 8/12/16 px. The 1024 px breakpoint is the only breakpoint.

Spacing rhythm uses one design-px scale through `--u`: 6, 8, 12, 16, 20, 24, 28, 32, 40. Compose every value as `calc(N * var(--u))` (framed screens) or `calc(N * var(--hu))` (homepage); raw px is reserved for the compact breakpoint.

## Elevation & Depth

Softly layered, never dramatic. Paper surfaces and form controls are flat; lift is reserved for panels and raised rows.

**Shadow Vocabulary**
- **Panel lift** (`--surface-shadow`: `0 1u 2u` muted 5% + `0 10u 28u` muted 8%): management panels and raised cards on Morning Haze.
- **Row lift** (`--surface-shadow-sm`: `0 1u 2u` muted 6%): task rows, compact cards, homepage point cards on mobile.
- **CTA lift** (`0 1u 2u` Prickly Sage 20%, hover `0 2u 6u` 22%): compact primary button only.
- **Focus ring** (`--field-ring`: `0 0 0 3u rgba(41, 73, 54, 0.12)`): stacked fields on focus; error fields swap to `0 0 4u 0 #ab0000`.
- **Glass nav** (`backdrop-filter: blur(4u)` over `rgba(242, 242, 247, 0.2)` with a gradient tint, falling back to `rgba(242, 242, 247, 0.65)`): homepage navigation pill only.
- **Textured panels**: sidebar (`panel-texture.svg`), homepage hero base (`hero-panel-texture.svg`) and footer (`footer-panel-texture.svg`) carry grain as background images, not CSS filters. Texture assets are used as exported; never run SVGO on them.

### Named Rules

**The Paper Stays Flat Rule.** A surface earns `--surface-shadow` only if it is a panel or lifted card. Controls and inputs use borders and the Sage Tint scale instead of shadow.

## Shapes

Corner radius follows the medium: auth-frame controls are crisp (3 px fields and primary button, 2 px social buttons, 3 px checkbox); the signed-in management product softens to 6 px controls and links, 8 px rows, 10 px panels and 13 px badge pills. Larger shapes belong to the homepage: 30 px hero panel, 40 px nav pill and footer cap, 18–24 px on compact screens. Borders are always 1 design px; focused fields add an inset ring so the box never changes size. Hit targets stay at least 40 px on the framed product and 44 px on compact screens.

## Components

**Buttons** are compact, bordered or sage-filled, 40 px tall on management screens. Primary (`PrimaryButton`): Prickly Sage fill, Morning Haze label, 6 px radius, 0 20 px padding, weight 500; hover lightens toward Field, active darkens, disabled 40% opacity. The auth-width variant is 59 px tall, 3 px radius, 25 px label. Secondary (`SecondaryButton`): Morning Haze fill, 1 px `#b8b8b8` border, green label, 6 px radius; hover darkens border to green with a 4% sage tint; disabled 45% opacity. Social buttons: 250×60, 2 px radius, 15 px side padding, 25 px icon.

**Fields** come in two skins sharing one input. Auth fields (`TextField`) are 60 px tall with 1 px `#b8b8b8` border, 3 px radius, 20 px text at weight 300 and a floating green label that rises onto the border on focus or when filled. Stacked management fields sit under a 13 px green label, use Morning Haze fill, 1 px border, 6 px radius, 15 px text, and swap to the green border plus `--field-ring` on focus. Invalid fields take the error border and red glow; placeholders use `#657068`.

**Badge** (`Badge`): 26 px pill, `#e3ebe3` fill, Prickly Sage 13 px medium text, 0 11 px padding; aligns to the start beside titles and rows.

**Panel** (`.panel` in management modules): Field background, 1 px `--surface-line` border, 10 px radius, 20 px padding, `--surface-shadow`, with a 16 px gap column; panel headers separate with a 1 px `--surface-line` rule and 12 px bottom padding.

**Navigation**: the sidebar is a textured Prickly Sage block with 28/24 px padding; items are 48 px tall, 4 px radius, Morning Haze text, active item filled Sun-bleached Cream with 20 px medium green text, hover 12% cream tint. The homepage nav is a glass pill (59 px, 40 px radius) with Crimson Text links. `BackLink` is a 34 px Field chip with a soft border that tints on hover. Filter chips for task and request lists are 30 px pills with radius 15 px; active chips take the sage fill.

**Checkbox** (`Checkbox`): 20×20 box, 3 px radius, 1 px `#b8b8b8` border, 10 px gap; checked state draws the supplied tick asset, focus shows the 2 px green outline on the box.

**Form errors** (`FormError`): 14 px red text, line-height 18 px, `overflow-wrap: anywhere`.

**Motion**: control transitions use `120ms`/`140ms`/`160ms ease` for background, border, color and box-shadow only. The homepage hero card rises once on load (`catRise`, 1 s, `cubic-bezier(0.68, -0.6, 0.32, 1)`), the footer wordmark drifts in a 3 s loop, and both stop under `prefers-reduced-motion: reduce`. Do not add page-level or scroll-triggered animation.

## Do's and Don'ts

### Do:
- **Do** compose every framed size with the project's existing scale unit and tokens (`calc(N * var(--u))` on framed screens, `calc(N * var(--hu))` on the homepage) so the 1440×1024 frame stays exact at 1×.
- **Do** keep `#294936` as the only accent and `#ab0000` for errors only.
- **Do** use Morning Haze fill and a 1 px border for management controls, moving to the green border plus `--field-ring` on focus.
- **Do** raise hit targets to at least 44 px and stack columns at the 1024 px breakpoint.
- **Do** keep the 2 px `:focus-visible` outline (2 px offset) on every interactive element, and any state clear without colour alone.
- **Do** name lanes honestly in copy: Task Request, checkpoint, To-Do, In-Progress, In-Review, Done.

### Don't:
- **Don't** add Tailwind, a UI kit, or new colour, spacing or radius literals outside `globals.css` tokens.
- **Don't** add a second accent hue, gradients beyond the nav tint, or hard shadows; depth comes from the soft warm `--surface-shadow` family.
- **Don't** use Crimson Text inside the signed-in product or the Cactus Sandwich face anywhere except the footer wordmark.
- **Don't** run SVGO on exported texture or grain assets, and don't replace supplied Figma assets with CSS equivalents.
- **Don't** put `backdrop-filter` anywhere but the homepage nav pill, and always keep its opaque fallback.
- **Don't** introduce page transitions, springy control motion or looping animation outside the existing hero and footer motions; respect `prefers-reduced-motion`.
