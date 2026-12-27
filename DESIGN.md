---
name: CATCUS
description: Warm cream-and-green project and task management — a desert herbarium of textured sage rails, bordered Field surfaces and sage ink.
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
  avatar-ink: "#2f2f2f"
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
  rail-nav:
    fontFamily: "DM Sans, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: "20px"
    letterSpacing: "-0.3px"
  rail-meta:
    fontFamily: "DM Sans, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: "17px"
    letterSpacing: "-0.1px"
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
  rail:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.sun-bleached-cream}"
    width: "232px"
  rail-control:
    backgroundColor: "transparent"
    textColor: "{colors.sun-bleached-cream}"
    rounded: "8px"
    padding: "0 10px"
    height: "40px"
  nav-item-active:
    backgroundColor: "{colors.sun-bleached-cream}"
    textColor: "{colors.primary}"
    rounded: "8px"
    padding: "0 12px"
    height: "42px"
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

CATCUS looks like a warm paper herbarium for small teams: Sandstone (`#e9e3d6`) and Morning Haze (`#f2f2f7`) paper, Prickly Sage (`#294936`) ink, and a sun-bleached cream (`#fff4e0`) that marks where the eye should rest. The cactus mascot and the dry, restrained copy set the tone; the interface stays quiet around the work. Public pages carry a large Crimson Text voice and textured panels; the signed-in product uses DM Sans at small sizes, a textured sage rail, thin warm lines and soft, low-contrast lift.

The palette is fixed: cream, sage green and the error red, with no second accent. The auth screens are drawn from 1440×1024 Figma frames and measured in design pixels through the `--u` scale unit; the signed-in product replaced its scaled frame with a fluid shell — a slim sage rail beside a centred content column — that pins `--u` to 1 px; the scrolling homepage uses its own `--hu` unit. Nothing is rebuilt with Tailwind: every screen stays as CSS Modules over the tokens in `frontend/src/app/globals.css`.

Depth is softly layered. Paper surfaces are flat; only panels and raised cards receive the soft warm shadow; controls signal state with border darkening and faint sage tints. On the sage rail, cream replaced sage as the ink: controls use a 48% cream border for at least 3:1 non-text contrast, with cream tint fills for hover and press, and a 2 px cream focus ring. Motion is restrained: short 120–160 ms color and border transitions on controls, one scripted rise for the homepage hero card, and full `prefers-reduced-motion` support.

**Key Characteristics:**
- Warm cream paper, sage-green ink, one error red; no other accents.
- Two type voices: Crimson Text for public display, DM Sans for product UI.
- Bordered, softly lifted cards on a tinted stage; flat paper everywhere else.
- Fluid signed-in shell: a 232 px sticky sage rail, reflowing into a compact top bar at 1024 px and a three-row bar at 560 px, beside a content column capped at 1112 px.
- One scaling unit per surface (`--u` viewport fit on auth, `--u: 1px` on the signed-in shell, `--hu` on the homepage).
- Explicit states: hover tints, 2 px focus ring, disabled opacity, pending `aria-busy`, real error styling and a skip link.

## Colors

Sage and sandstone: three neutrals (Sandstone, Morning Haze, Field), one brand green and one error red.

### Primary
- **Prickly Sage** (`#294936`, `--auth-ink`, `--home-accent`): the single brand accent. Carries primary button fills, labels, links, active nav text, borders on focused fields and the 2 px `:focus-visible` outline. On the rail it is the field the cream ink sits on.
- **Deep Prickly Sage** (`#203d30`, `--brand`): global focus outline and the darkest green step.
- **On Prickly Sage** (`#f2f2f7`, `--auth-on-ink`): text on primary fills and inbox labels; homepage footer copy uses `#ffffff` (`--home-on-accent`).
- **Sage Tints**: `rgba(41, 73, 54, 0.04)` hover, `0.06` active, `0.12` press and focus ring.

### Neutral
- **Sandstone** (`#e9e3d6`, `--page`): the signed-in shell canvas and the app background behind framed screens; also the base the soft surface lines are mixed from.
- **Morning Haze** (`#f2f2f7`, `--auth-bg`, `--home-bg`): auth stage, field interiors, secondary button fills, homepage backgrounds.
- **Field** (`#fffefa`, `--field`): signed-in panels and surfaces that sit on the canvas.
- **Sun-bleached Cream** (`#fff4e0`, `--dash-cream`): rail ink for wordmark, nav labels, identity, select and Log out; active rail nav fill; avatar disc fill; homepage nav CTA borders and dashboard button fills.
- **Ink** (`#18271f`, `--ink`): global body ink and panel text; `#000000` (`--auth-text`, `--home-ink`) for auth field text and homepage headings.
- **Muted** (`#657068`, `--dash-muted`, `--auth-placeholder`): body, label and caption copy, placeholders; homepage muted greys are `#6e6e6e` (section labels) and `#6f6f6f` (point body). On the rail, muted is 82% cream mixed with sage.
- **Line** (`#b8b8b8`, `--auth-line`): field, social button and checkbox borders; warm derivatives `--surface-line` (48% line + Sandstone) and `--surface-line-strong` (72% + Sandstone) for management surfaces. Rail controls use `--rail-line` (48% cream over sage, measured 3.4:1 or more) and a decorative `--rail-divider` (28% cream) for the identity rule.
- **Avatar ink** (`#2f2f2f`, `--dash-avatar-ink`): initials inside the cream avatar disc.
- **Badge / Table Head**: `#e3ebe3` (`--dash-badge`) for status badges, `#e9ebed` (`--dash-head`) for table headers.

### Error
- **Signal Red** (`#ab0000`, `--error`): error text, invalid field borders and error glow. Tints at 6% and 12%; soft line at 40% opacity.

### Named Rules

**The Green Is Ink Rule.** Prickly Sage `#294936` is the only brand accent and behaves like ink: it carries borders, labels, links, active states and primary fills. Nothing else introduces a hue. The sage rail inverts this relationship — sage is the field and cream is the ink.

**The Warm Paper Rule.** Auth frames stand on Morning Haze inside a Sandstone canvas; the signed-in product stands on Sandstone; panels and raised cards use Field `#fffefa` with a warm `--surface-line` border. No pure-white surfaces on management screens.

## Typography

**Display / Body / Label-Mono Fonts:** Crimson Text (`Georgia, serif`) for the homepage's display voice, DM Sans (`system-ui, sans-serif`, `opsz` 14, tracking −5%) for the signed-in product and auth frames, Plus Jakarta Sans for footer contact lines, and the custom Cactus Sandwich face for the homepage footer wordmark (never used for UI text).

### Hierarchy
- **Display** (Crimson Text 400, 200 px `--hu`, line-height 1.3, tracking −0.08em): the single homepage hero title; clamps to `clamp(40px, 11vw, 84px)` on compact screens.
- **Headline** (Crimson Text 400, 120 px `--hu`, line-height 1.3, tracking −0.05em): homepage section statements; 40 px section labels.
- **Title** (Crimson Text 400, 35 px `--hu`, line-height 1, tracking −0.03em): homepage point cards.
- **UI Title** (DM Sans 500, 18 px, line-height 24 px, tracking −0.36 px): panel and section headings; page titles run to 30–50 design px, scales down to 28 px on compact screens.
- **Body** (DM Sans 400, 15 px, line-height 20 px, tracking −0.3 px): management copy, descriptions, hints; muted `#657068` for secondary copy. Homepage point body is 15 px `--hu` at −0.005em.
- **Label** (DM Sans 500, 13 px, line-height 16 px, tracking −0.26 px): stacked field labels, badges, meta, filters; table cells and row titles use 14 design px.
- **Rail Nav** (DM Sans 400, 15 px, line-height 20 px, tracking −0.3 px): the rail's Overview and Projects links; drops to 14 px on the compact bar, where every control is 44 px tall.
- **Rail Meta** (DM Sans 400, 13 px, line-height 17 px, tracking −0.1 px): the email and rail secondary text; the name above it is 14 px weight 500 at −0.2 px. The email wraps at the `@` rather than ellipsising.
- **Auth Title / CTA** (DM Sans 400, 25 px, line-height 1.4, tracking −0.05em): primary CTA label and auth headings; compact CTA drops to 14 px weight 500 at −0.28 px.
- **Nav Display** (Crimson Text 400, 30 px `--hu`, line-height 1.3, tracking −0.05em): homepage nav links and CTA.

## Layout

Auth screens fit a fixed 1440×1024 design frame via `--u` and letterbox in the frame's own Morning Haze on other aspect ratios. The right-hand auth box is 690×986 at (720, 19) with 24/19/30/19 insets; the compact auth layout centres a single-column card.

The signed-in product is fluid, not a fixed frame: `Workspace` pins `--u` to 1 px and fills the viewport with a 232 px sticky sage rail (22/16/18 px padding, 16 px gaps, full scroll height) beside a content column capped at 1112 px and padded 32 / clamp(20–40) / 56 px with 28 px gaps. Inside that column the dashboard is a single column: the "Needs you" queue panel on top, then the two-column project-card grid (`minmax(0, 1fr)` pairs, 16 px gap); management screens use a main column plus a 330 px side column, and the task and request detail screens use a content column plus a 330 px rail. Panels pad 20 px with 16 px gaps. The rail stacks wordmark, project switcher, nav, then pins identity and Log out to the bottom.

The homepage is a scrolling page: content is measured in `--hu = min(100vw / 1440, 1px)` and centred in a 1404 px frame.

At **1024 px and below** the rail becomes a static compact top bar you can't scroll away from: brand and project switcher share row one; nav and identity share row two; row one is `brand switch`, row two `nav identity logout`; bar is 118 px tall. At **560 px and below** it reflows to three rows — `brand switch`, `nav nav`, `identity logout` — with the identity's divider restored. DOM order matches that visual order in both layouts (no positive `tabindex`). Columns stack, padding drops to 16–20 px, controls grow to 44 px hit targets, and design-px radii become 8/10 px. The 1024 px breakpoint is the primary one; 560 px refines the compact rail and footer.

Spacing rhythm uses one design-px scale through `--u`: 6, 8, 12, 16, 20, 24, 28, 32, 40. On the signed-in shell `--u` is 1 px so these are plain pixels; auth screens compose `calc(N * var(--u))` against the viewport fit and the homepage uses `calc(N * var(--hu))`.

## Elevation & Depth

Softly layered, never dramatic. Paper surfaces and form controls are flat; lift is reserved for panels and raised rows. The sage rail is flat texture with no shadow; it stays sticky on desktop and static in the compact bar.

**Shadow Vocabulary**
- **Panel lift** (`--surface-shadow`: `0 1px 2px` muted 5% + `0 10px 28px` muted 8%): management panels and raised cards on the canvas.
- **Row lift** (`--surface-shadow-sm`: `0 1px 2px` muted 6%): task rows, compact cards, homepage point cards on mobile.
- **CTA lift** (`0 1px 2px` Prickly Sage 20%, hover `0 2px 6px` 22%): compact primary button only.
- **Focus ring** (`--field-ring`: `0 0 0 3px rgba(41, 73, 54, 0.12)`): stacked fields on focus; error fields swap to `0 0 4px 0 #ab0000`.
- **Glass nav** (`backdrop-filter: blur(4px)` over `rgba(242, 242, 247, 0.2)` with a gradient tint, falling back to `rgba(242, 242, 247, 0.65)`): homepage navigation pill only.
- **Textured panels**: the rail (`panel-texture.svg`), homepage hero base (`hero-panel-texture.svg`) and footer (`footer-panel-texture.svg`) carry grain as background images, not CSS filters. Texture assets are used as exported; never run SVGO on them.

On the sage rail, depth comes from tint and border instead: 12% cream hover, 18% press, 48% cream resting control border, 50–55% on hover; no shadow.

### Named Rules

**The Paper Stays Flat Rule.** A surface earns `--surface-shadow` only if it is a panel or lifted card. Controls, inputs and the rail use borders and the Sage Tint scale instead of shadow.

## Shapes

Corner radius follows the medium: auth-frame controls are crisp (3 px fields and primary button, 2 px social buttons, 3 px checkbox); the signed-in management product softens to 6 px controls and links, 8 px rows and rail controls, 10 px panels and 13 px badge pills. Larger shapes belong to the homepage: 30 px hero panel, 40 px nav pill and footer cap, 18–24 px on compact screens. Borders are always 1 design px; focused fields add an inset ring so the box never changes size. Hit targets stay at least 40 px on desktop (rail controls 40 px, nav items 42 px) and 44 px on compact screens (all rail controls and nav items).

## Components

**Buttons** are compact, bordered or sage-filled, 40 px tall on management screens. Primary (`PrimaryButton`): Prickly Sage fill, Morning Haze label, 6 px radius, 0 20 px padding, weight 500; hover lightens toward Field, active darkens, disabled 40% opacity. The auth-width variant is 59 px tall, 3 px radius, 25 px label. Secondary (`SecondaryButton`): Morning Haze fill, 1 px `#b8b8b8` border, green label, 6 px radius; hover darkens border to green with a 4% sage tint; disabled 45% opacity. Social buttons: 250×60, 2 px radius, 15 px side padding, 25 px icon.

**Fields** come in two skins sharing one input. Auth fields (`TextField`) are 60 px tall with 1 px `#b8b8b8` border, 3 px radius, 20 px text at weight 300 and a floating green label that rises onto the border on focus or when filled. Stacked management fields sit under a 13 px green label, use Morning Haze fill, 1 px border, 6 px radius, 15 px text, and swap to the green border plus `--field-ring` on focus. Invalid fields take the error border and red glow; placeholders use `#657068`.

**Badge** (`Badge`): 26 px pill, `#e3ebe3` fill, Prickly Sage 13 px medium text, 0 11 px padding; aligns to the start beside titles and rows.

**Arrow** (`components/ui/Arrow.tsx`): the one arrow mark on signed-in links — a 14 px stroked arrow (1.5 px stroke, round caps and joins, `currentColor`), right by default and left inside `BackLink`. Decorative (`aria-hidden`), so the link label carries the action; replaces Unicode arrow glyphs everywhere in the signed-in app.

**PipelineStrip** (`components/dashboard/PipelineStrip.tsx`): the four-segment task pipeline used on the dashboard project cards, the project detail and the task list — one link per status (To-Do, In-Progress, In-Review, Done) in a `repeat(4, minmax(0, 1fr))` grid, 8 px gap, each segment a 60 px-min Field tile with 1 px `--surface-line` border, 8 px radius, a 22 px/300 tabular count above a 13 px/500 label. Hover darkens the border to Prickly Sage and adds `--auth-ink-tint`; active uses `--auth-ink-tint-strong`; the active segment fills Prickly Sage with Sun-bleached Cream text and `aria-current="page"`. At 560 px and below the grid becomes 2×2 with 64 px-min tiles. Each link goes to `/projects/[id]/tasks?status=<status>`.

**CactusSpine** (`components/ui/CactusSpine.tsx`): the cactus checkpoint spine — one 4×12 px rounded slot per checkpoint the task actually has (1–5; nothing at 0), 3 px gap, `height: 14 px`, `aria-hidden`. Empty slots are `color-mix(in srgb, var(--auth-ink) 22%, transparent)`; filled slots are full `--auth-ink` and transition over 160 ms. Decorative, single colour, small; the numeric `complete of total` text always sits beside it. It replaces the old checkpoint meter on the task list and task detail.

**MascotEmpty** (`components/dashboard/MascotEmpty.tsx`): the shared signed-in empty state — the cat-cactus mascot (`public/assets/dashboard/mascot-cat-cactus.svg`, 290×280 viewBox, shown 132 px wide, 112 px at compact), one 16 px sentence in `--dash-muted` capped at 44 ch, and one 40 px Prickly Sage link button (44 px min-height and full-width up to 320 px at compact) with hover/active sage tints. Used on the dashboard (empty queue and no projects), the task list (no tasks, no filter match), the request list (no requests, no filter match) and the project list (no projects). The mascot is derived from `auth/panel-mascot.svg` — illustration paths and the four paint gradients only, without the panel background, wordmark or grain filter (`viewBox="60 60 290 280"`); it is the app's one playful element.

**Detail rails** (task detail, request detail): the desktop `sideColumn` holds a Details panel (`<dl>` rows: muted 13 px/500 term left, 14 px/400 right-aligned value, Project as an underlined link that thickens on hover), the Admin-only Assignment panel on tasks and an Actions panel. On the task detail the Actions panel carries the allowed status transitions (or a one-line hint when none apply). At 1024 px and below the rail stacks under the content and the Actions panel, when it has actions, becomes a fixed bottom bar (`position: fixed; inset-inline: 0; bottom: 0; z-index: 30`, Field background, 1 px `--surface-line-strong` top border, 12/16 px padding plus `safe-area-inset-bottom`, shadow `0 -8px 24px` 12% sage, actions in a wrapping row as `flex: 1 1 160px` buttons); the Details panel's heading stays visible above the form. The rail reserves `padding-bottom` for the bar (200 px on task detail; `60vh + 24px` on request detail where the review form reaches the 60vh cap) so its details are never hidden behind it. The top bar is static, so the two never collide. The bar has hover, active, disabled (`opacity: 40%` on the disabled approve), pending (`aria-busy`) states from the shared button primitives; the action hint text is `--dash-muted`.

**Panel** (`.panel` in management modules): Field background, 1 px `--surface-line` border, 10 px radius, 20 px padding, `--surface-shadow`, with a 16 px gap column; panel headers separate with a 1 px `--surface-line` rule and 12 px bottom padding.

**Navigation**: the signed-in shell is a 232 px sticky sage rail with a textured background, 22/16/18 px padding and 16 px gaps. From top to bottom it holds the Catcus wordmark link (148 px wide; 116 px compact, 96 px below 560 px), the project switcher, the Overview and Projects links, the signed-in identity and Log out. Nav items are 42 px tall on desktop (44 px compact), 8 px radius, 12 px side padding (14 px compact), 15 px cream text (14 px compact) with a 12% cream hover and 18% press tint; the active item fills Sun-bleached Cream with sage medium text and `aria-current="page"`. The project switcher is a native select: 200 px wide on desktop (164 px compact, 150 px below 560 px), 40 px tall (44 px compact), 8 px radius, 6% cream fill with a 48% cream border (50% on hover), and each option reads `Project name (Admin)` or `(Team Member)`; a failed or empty project list shows plain rail copy instead of the select. The identity block is a two-column grid — 36 px cream avatar disc (34 px compact) with `#2f2f2f` initials beside the 14 px name, and the 13 px email on its own full-width row that wraps at the `@` instead of ellipsising. Log out is a full-width 40 px outlined control below the identity on desktop (auto-width 44 px compact) with the same 48% border and a disabled, `aria-busy` state while the Server Action is pending. A visually hidden "Skip to main content" link is the first focusable element and moves focus to `#workspace-content`. The homepage nav is a glass pill (59 px, 40 px radius) with Crimson Text links. `BackLink` is a 34 px Field chip with a soft border that tints on hover. Filter chips for task and request lists are 30 px pills with radius 15 px; active chips take the sage fill.

**Checkbox** (`Checkbox`): 20×20 box, 3 px radius, 1 px `#b8b8b8` border, 10 px gap; checked state draws the supplied tick asset, focus shows the 2 px green outline on the box.

**Form errors** (`FormError`): 14 px red text, line-height 18 px, `overflow-wrap: anywhere`.

**Motion**: control transitions use `120ms`/`140ms`/`160ms ease` for background, border, color and box-shadow only. The homepage hero card rises once on load (`catRise`, 1 s, `cubic-bezier(0.68, -0.6, 0.32, 1)`), the footer wordmark drifts in a 3 s loop, and both stop under `prefers-reduced-motion: reduce`. Do not add page-level or scroll-triggered animation.

## Do's and Don'ts

### Do:
- **Do** compose auth sizes with `calc(N * var(--u))` against the viewport fit, compose homepage sizes with `calc(N * var(--hu))`, and keep `--u: 1px` on the fluid signed-in shell so it never scales like a frame.
- **Do** keep `#294936` as the only accent and `#ab0000` for errors only.
- **Do** use Morning Haze fill and a 1 px border for management controls, moving to the green border plus `--field-ring` on focus.
- **Do** keep rail controls at 3:1 or better against sage with `--rail-line` (48% cream) and cream ink, reserving the 28% `--rail-divider` for the decorative identity rule.
- **Do** keep the compact rail's DOM order equal to its visual order so keyboard focus follows the layout, and keep every compact rail control at 44 px.
- **Do** raise hit targets to at least 44 px and stack columns at the 1024 px breakpoint.
- **Do** show pending work with `aria-busy` and a disabled state, and show a distinct error for a failed project load rather than an empty state.
- **Do** keep the 2 px `:focus-visible` outline (2 px offset) on every interactive element, and any state clear without colour alone.
- **Do** name lanes honestly in copy: Task Request, checkpoint, To-Do, In-Progress, In-Review, Done.

### Don't:
- **Don't** add Tailwind, a UI kit, or new colour, spacing or radius literals outside `globals.css` tokens.
- **Don't** add a second accent hue, gradients beyond the nav tint, or hard shadows; depth comes from the soft warm `--surface-shadow` family.
- **Don't** use Crimson Text inside the signed-in product or the Cactus Sandwich face anywhere except the footer wordmark.
- **Don't** run SVGO on exported texture or grain assets, and don't replace supplied Figma assets with CSS equivalents.
- **Don't** put `backdrop-filter` anywhere but the homepage nav pill, and always keep its opaque fallback.
- **Don't** introduce page transitions, springy control motion or looping animation outside the existing hero and footer motions; respect `prefers-reduced-motion`.
- **Don't** use positive `tabindex` to repair focus order, and don't hide the signed-in user's email behind an ellipsis.
