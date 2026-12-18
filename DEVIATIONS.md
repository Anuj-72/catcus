# DEVIATIONS

Every place where the build differs from, or adds to, Figma. The homepage is a scrolling page
with its own `--hu` unit; the login (`45:234`), create account (`82:673`) and dashboard
(`144:125`) frames are all 1440×1024 at 1×, so their Figma px are CSS px as written.

## Added for usability / accessibility (not in Figma)

| Change | Why | Where |
|---|---|---|
| `:focus-visible` outline: 2px `--brand`, 2px offset, on inputs, buttons, links and the custom checkbox | Figma has no focus state at all; keyboard users need one that is not colour-only | `frontend/src/app/globals.css`, `Checkbox.module.css` |
| Hover/active: `filter: brightness(1.08 / 0.94)` on the primary CTA, `brightness(0.97)` on Logout, `#F7F4EC` fill on social buttons | No hover states exist in the file; brightness keeps layout fixed | `PrimaryButton.module.css`, `LogoutButton.module.css`, `SocialButton.module.css` |
| `aria-busy` on the submitting button; the button is also disabled while the Server Action runs | Prevents a silent double submit while the Server Action runs without altering the resting design | `SignupForm.tsx`, `LoginForm.tsx` |
| Placeholder colour uses `#657068` (`--auth-placeholder`) rather than Figma's `#B8B8B8` | Figma's placeholder is 1.78:1 on `#F2F2F7`; the darker token reaches 4.62:1 for AA contrast (stacked management labels make placeholders supplementary there) | `frontend/src/app/globals.css` |
| Project table header text is darkened with `color-mix(70% --dash-muted, 30% --auth-ink)` | `--dash-muted` on `--dash-head` was 4.32:1; the mix reaches 5.27:1 | `ProjectTable.module.css` |
| Floating label: focus or a typed value raises the 2px `--auth-ink` border and lifts the placeholder onto it, over 120 ms | The design shows only the resting state; a placeholder disappears on the first keystroke, so the field needs a persistent name | `TextField.tsx` / `.module.css` |
| Password fields carry a working show/hide eye button | The frame draws the eye as a static glyph; hiding a password is the only thing it can sensibly do | `TextField.tsx` / `.module.css` |
| The revealed eye is dimmed to 55% opacity | The file has one eye glyph and no "hidden" variant, so state needs some cue | `TextField.module.css` |
| Themed browser surfaces: `color-scheme: light`, `accent-color` and `caret-color` from `--auth-ink`, `::selection` in `--auth-ink` / `--auth-on-ink` | Figma has no selection or caret state; matching the palette avoids the UA defaults while keeping the single light design | `frontend/src/app/globals.css` |
| Compact layout at `max-width: 1024px`: fixed frames reflow into scrolling columns with a top-bar sidebar, stacked management columns, single-column auth without the decorative panel, and single-column homepage; controls are at least 44px and text at least 13px | No mobile or tablet Figma frame exists; scaling the desktop frames made text 5–11px and controls under 24px | `Workspace.module.css`, `AuthLayout.module.css`, `homepage/*.module.css`, `Projects.module.css`, `Tasks.module.css` |

## Behavioural differences

| Change | Why | Where |
|---|---|---|
| Banner paragraph keeps the design's **manual** line break (`<br>`, `white-space: nowrap`) | Re-wrapping at 331.5 CSS px produced three lines with the web font's metrics | `WelcomeBanner.tsx` |
| Typed input text uses `--auth-text` at the placeholder's size/weight | No filled/typed state exists in the design | `TextField.module.css` |
| Signup validation messages reuse the login error style (`--error`, 18px DM Sans) and sit in the 25px gap above the footer | Error states only exist for Login in Figma | `SignupForm.tsx` / `.module.css` |
| Terms & Conditions is a link with `href="#"` | No destination exists; the frame draws it as a link | `SignupForm.tsx` |
| Google / GitHub buttons are `type="button"` no-ops | OAuth is out of scope | `SocialButton.tsx` |
| `/login?state=error` renders the error state without submitting (development only) | Keeps the error styling previewable now that no error frame exists | `frontend/src/app/(auth)/login/page.tsx` |
| Error message sits in the block gap above the footer, right edge flush with the form, so no designed element moves | No error frame exists; the message has to live somewhere that does not reflow the frame | `LoginForm.module.css`, `SignupForm.module.css` |
| Password rules: min 8 characters, plus an email-format check and a duplicate-email rejection | No signup validation is designed | `lib/auth/validation.ts` |
| Dashboard keeps the locally verified session when `/auth/me` is unreachable | A backend outage should not sign every user out; revocation cannot be checked until the API returns. A 401 still clears the cookie and redirects to `/login` | `frontend/src/app/dashboard/page.tsx` |
| Pre-Phase-3 session cookies are rejected | Tokens now require `iss`, `aud`, a UUID `sub` and `jti`; there is no cookie migration, so users sign in again | `frontend/src/lib/auth/jwt.ts` |
| Sidebar identity row places the 50×50 initials disc to the left of the name and email | Cleaner left-to-right reading order for the profile block; the frame draws the disc on the right | `frontend/src/components/dashboard/Sidebar.tsx` / `.module.css` |
| Account bar bottom rule is drawn in `--auth-line` | The muted line token makes the top bar read as its own header; the frame uses the lighter `--dash-line` | `frontend/src/components/dashboard/AccountBar.module.css` |

## Reproduction limits

| Item | Detail |
|---|---|
| **Borders** | On the dashboard (2× frame) Figma's 1px black strokes are drawn as `1px` CSS so browsers do not drop or double them; its input borders use `calc(0.5835 * var(--u))` and snap to a device pixel. The auth frames are 1×, so their 1px strokes are `calc(1 * var(--u))`. |
| **Divider rule** | The auth "OR" rules are CSS borders (`1px` in `--auth-text`) rather than an exported line asset. |
| **Half-pixel stroke snap** | Figma centres a 1px stroke on the node edge, so the exported render covers 719.5–720.5 for the form box; a CSS border sits inside the box, covering 720–721. The build keeps the **content** on the design's coordinates (the 514 column stays centred on the frame) and accepts the 0.5 CSS px shift of the stroke itself, which is a single device pixel at 2×. |
| **Auth mascot noise** | The exported `panel-mascot.svg` filter (`feTurbulence` + `luminanceToAlpha` + a discrete `feComponentTransfer`) renders as flat dark grey in Chromium. The filter is retuned to a continuous alpha-noise chain (`baseFrequency 1`, `numOctaves 1`, alpha slope 0.95) so the paper, cactus and pot means match the reference (189.6/113.9/169.4 against 187.1/112.3/167.0); the grain is slightly softer than Figma's (std 10.4 against 19.3). |
| **Footer cactus noise** | Same cause, same fix, on the footer cactus: `baseFrequency 1.5`, `numOctaves 1` and an alpha-slope `feColorMatrix` in place of the luminance/discrete pair, keeping the design's own `rgba(0, 0, 0, 0.25)` flood. As exported the cactus renders completely flat. Retuned, the body matches the reference to within 0.3/255 on the mean (94.7 against 94.4) and 0.09 on the standard deviation (62.07 against 61.98), and the cell's diff falls from 12.88 % to 0.55 % of pixels over 24/255; the grain reads a little finer than Figma's (horizontal gradient 6.31 against 7.25). These two filters are the only edits made to a supplied asset. |
| **Auth panel texture** | The contour artwork is shared with the homepage panels, but each slot crops it differently, so the auth panel ships its own 690 × 986 export (`auth/panel-texture.svg`) instead of referencing a homepage file. |
| **Sidebar noise** | No longer applicable. While the sidebar was a flat fill, Figma's `NOISE` effect was reproduced by a generated `frontend/public/assets/grain.svg` tile; the panel has been drawn from the shared contour artwork since, and the grain arrives with the artwork, so that tile was retired with the dashboard's other assets. |
| **DM Sans tracking** | Figma's DM Sans tracks about -5% relative to the Google variable font at `opsz` 14, which otherwise renders ~9% wider. `.u-dm` applies `letter-spacing: -0.05em`, so the tracking scales with `--u`. The auth frames are the same story: placeholders track -3%, name fields and the checkbox labels track -5% and 0 respectively. |
| **Logout icon size** | Rendered at 22.5 CSS px (45 Figma px, per `STYLE.md`). The task brief said 30 CSS px; `STYLE.md` won. |
| **`Cactus` vs `Catcus`** | Dashboard copy says "Cactus", the brand/email say "Catcus". Both kept exactly as designed. |

## Homepage (`/`)

The homepage reproduces the `Catcus Homepage — Desktop` frame (`4:2`) and is the public
entry point. Measurements come from `frontend/design/homepage/README.md`.

| Change | Why | Where |
|---|---|---|
| Hover/active/focus added: nav links underline on hover, CTA uses the auth screens' brightness convention, and the footer panel gets a white focus ring | The frame defines no interaction states | `SiteNav.module.css`, `SiteFooter.module.css` |
| The CTA is a `<Link href="/login">`, not the placeholder `<button>` the design package proposed | It is the homepage's sign-in entry point | `SiteNav.tsx` |
| The hero's card rises 70 px out of the green base on open, over 1 s | Not a deviation from the design so much as a reading of it: `223:20642` holds two states differing only in the card's y, and the instance in `4:2` carries the prototype reaction that plays one into the other (`AFTER_TIMEOUT` ~0 ms → `CHANGE_TO`, smart animate, 1 s, ease in and out back). The file records only the preset's name, so it is reproduced as the standard back curve, `cubic-bezier(0.68, -0.6, 0.32, 1)` | `Hero.module.css` |
| That curve's outgoing overshoot is dropped (`0.32, 1.6` → `0.32, 1`) | The prototype's preset overshoots the target by a tenth. The card starts flush with the block's top edge and the block clips its contents — as the component does in Figma — so the overshoot slices the card's top border and its rounded corners off at the peak, which reads as a glitch rather than a bounce. Ending the curve at 1 keeps the wind-up (the card dips ~9 px before it rises) and lands the card exactly in place. The border band then matches the design render to 0.00 % of pixels over 48/255 | `Hero.module.css` |
| The footer wordmark's `t` bobs ±5 px on a 3 s loop | Requested; Figma models the `t` as a component with this animation | `SiteFooter.module.css` |
| The wordmark SVG is split into a base (five letters) and a separate `footer-wordmark-catcus-t.svg`, both sharing the same viewBox | The `t` cannot be animated through an `<img>`. This departs from the design package's "do not edit the SVGs" rule; at rest the two layers composite pixel-identically | `frontend/public/assets/homepage/`, produced by `frontend/design/homepage/split-wordmark.py` |
| Both animations are disabled under `prefers-reduced-motion: reduce` | Accessibility, and it keeps screenshot checks deterministic | `Hero.module.css`, `SiteFooter.module.css` |
| "Our Socials:" sets an explicit `text-decoration-thickness: 1.5 × --hu` and `text-underline-offset: 10 × --hu` rather than `from-font` | The supplied Cactus Sandwich cut carries a hairline underline metric, so `from-font` paints a ~0.3 px wash 60 px into the 140 px line box; the design draws a 1.5 px rule centred 69.9 px below the cap top. The explicit pair lands it at 69.5 with the same thickness | `SiteFooter.module.css` |
| The nav bar scrolls with the page; nothing on the homepage is `position: fixed` | The design places the bar in normal flow inside the Main frame. A pinned pill was correct for the 2026-12-01 frame, which sat over the hero artwork; the bar no longer does | `SiteNav.module.css` |
| The nav pill is centred rather than left-aligned at the design's stored 36 px padding | In Figma the labels plus gaps come to exactly `631 − 72`, so the two are identical there. Centring halves the drift from Google's narrower Crimson Text | `SiteNav.module.css` |
| The pill keeps its CSS glass approximation | The Figma node still carries `{ type: GLASS, radius: 4 }`, so the effect is still in the design even though the bar no longer floats over the hero | `SiteNav.module.css` |
| The benefits headline's `text-underline-offset` is an explicit `15 × --hu` rather than `from-font` | Chromium draws the font's own underline at y = 117 of the 156 px line box; the design draws it at 129 | `Benefits.module.css` |
| The points card content reserves `min-height: 277 × --hu` | The design's copy node carries a trailing blank line, and that line box is what holds the visible text 6 px above the card's centre | `Points.module.css` |
| The two section gaps are carried as per-section `margin-top` (80 px then 13 px) instead of one page `gap` | The refreshed frame gaps its sections unevenly, so a single `gap` can no longer express it. This replaces the earlier hand-applied 50 px trim, which the new frame's own 13 px footer gap makes unnecessary | `HomePage.module.css`, `SiteFooter.module.css` |
| The page scrollbar is hidden app-wide | Requested; the design shows no scrollbar. Wheel, trackpad, keyboard and touch scrolling still work | `globals.css` |
| Responsive behaviour is the desktop layout scaled proportionally with a width-only `--hu = min(100vw / 1440, 1px)` above 1024px, and the single-column compact layout at 1024px and below | The Figma file has no mobile or tablet frame; above 1024px the 1 px cap stops the page growing past its native size, and below it the compact layout keeps text >= 13px and targets >= 44px | `HomePage.module.css`, `Hero.module.css`, `SiteNav.module.css`, `TrustedBy.module.css`, `Points.module.css`, `SiteFooter.module.css` |
| "Specifications" and "How-To" are non-interactive labels; social icons are `href="#"`; point copy is lorem ipsum; trusted logos 2–5 are placeholders | No target sections or destinations exist in the design | `SiteNav.tsx`, `SiteFooter.tsx`, `Points.tsx` |

| Reproduction limit | Detail |
|---|---|
| **Page height** | Scroll height is exactly 2970 px, matching the frame: the three sections stack at the design's own gaps (80 px, then 13 px) with a 15 px top padding and no bottom padding. |
| **Nav label widths** | Google's Crimson Text renders the four nav labels ~2 px narrower each than Figma's cut, so the centred pill redistributes them by up to 4 px. The auth screens record the same class of difference for DM Sans. |
| **Footer contact widths** | Google's Plus Jakarta Sans renders the two contact lines ~2 px wider than Figma's cut, which pushes the socials row's label ~7 px right. The four social icons themselves land pixel-identically. |
| **Glass effect** | Figma's Glass effect (Light −45° at 80 %, Refraction 80, Depth 20, Dispersion 50, Frost 4, Splay 0) has no CSS equivalent for refraction, depth or dispersion. It is approximated with a `--hu`-scaled 4 px `backdrop-filter: blur()`, a −45° 80 % white sheen, a white rim and faint red/blue inner edges. Browsers without `backdrop-filter` get a 65 % tint fallback. |
| **Hero scene card** | The card's 15 px black stroke, its 51.29 px top radii and its square bottom edge are painted into `hero-scene.svg`. No `border`, `border-radius` or clipping wrapper is involved. The export is 1030 × 639, taken from `223:20720` — the variant that holds the card at y 0. Exporting `223:4495` instead returns the same artwork already cut to the visible 1030 × 569, which would leave nothing to reveal as the card rises. |
| **Footer label underline** | The "Our Socials:" rule is set explicitly rather than read from the font (see the table above), so its position is tied to the design rather than to the font's metrics. |
| **Wordmark filter** | The wordmark's `feTurbulence` + `feDisplacementMap` outline renders slightly softer in Chromium than in Figma. The split base/overlay pair composites pixel-identically to the export, so the difference is the filter alone. |
| **Nav logo bleed** | The mark is drawn at `inset: -0.12%`, i.e. 0.068 px past its 200 × 57 box on the top and bottom. Kept for exactness. |

## Auth screens (`/login`, `/signup`)

Both routes reproduce their own Figma frame (`45:234`, `82:673`) at 1× and share one left
panel component, since the panel is identical in the two frames. Points worth recording:

- The left panel's texture is its own 690×986 export of the shared contour artwork
  (`auth/panel-texture.svg`), and the logo, mascot and tagline are placed from their Figma nodes
  on top of it. The 548×174 tagline
  is three vectors — the top line, the word "that", and the "matter..." scribble at (171,101) —
  because the frame now draws the lockup that way.
- The instruction under "Welcome" is the supplied vector, not live text: the two frames set it
  at different sizes (350×19 login, 408.435×14.867 signup), which one live type size cannot
  reproduce. The frame's copy no longer carries the pre-refresh "Dashboard]" typo, so the
  earlier text-substitution reason is gone.
- The checked box keeps the earlier supplied tick, rendered at 20×20.333 so its own rounded
  square lines up with the new 20×20 box. The refreshed frame draws only the resting box
  (radius 3), so the tick's 5.3px radius is a carry-over from the previous design.
- The 18px checkbox labels are nudged down 1px. The frames set them at `leading: normal`
  (23.4px), and Google's DM Sans lands the ink 1px above Figma's cut at that size.
- The Create Account box's 2px, 8% grey halo is applied with `:has(form input[name="firstName"])`,
  because both routes share one layout and the login box has no halo.
- The mascot's noise filter is retuned (see **Reproduction limits**), and the panel's 1px
  strokes sit half a pixel off Figma's centred strokes.
- No error frame exists in the current design, so the failed-login treatment is the red border
  plus a message placed in the 30px block gap above the footer.
- `next start` does not render `/login?state=error`; that shortcut is development-only.

## Config changes

| Change | Why |
|---|---|
| `next.config.ts`: dropped the template's `cacheComponents` / `partialPrefetching` | Every route here is session-dependent; the defaults are what we want |
| `devIndicators: false` | Keeps the Next dev badge out of the 2880×1800 screenshots |

## Dashboard (`/dashboard`)

The dashboard reproduces the `Catcus Dashboard - Desktop` frame (`144:125`), 1440×1024 at 1×.
Measurements come from `frontend/design/dashboard/README.md`. It replaces the earlier `33:186`
frame entirely; no asset, token or component from that build survives.

| Change | Why | Where |
|---|---|---|
| The two identity lines carry **−0.63px** tracking instead of the frame's −2% | The frame's own account address is 23 characters and fills 99% of its 170px block; Google's DM Sans runs ~4% wider than Figma's cut, so the designed string would ellipsise. −0.63px reproduces the frame's rendered ink (name 126.5, address 168.5) — the only calibrated value in the frame | `Sidebar.module.css` |
| `text-overflow: ellipsis` on the identity lines, project names and URLs, and activity text | The frame draws one demo value per slot; a longer real name, address or project has to stay inside its box rather than spill into the avatar or the neighbouring column | `Sidebar.module.css`, `ProjectTable.module.css`, `ActivityList.module.css` |
| The account bar's 1px bottom rule is an **inset box-shadow**, not a border | A border takes 1px out of the bar's flex content box and pulls both children up 0.5px, whereas the frame centres them in the full 60px. The shadow keeps the content box at 60 and draws the rule in the last pixel row, which is where the frame's own stroke lands | `AccountBar.module.css` |
| The account bar stays 1114 wide inside the main's 1112 content box | That is what the frame draws: the bar overflows 1px and the main clips it, so its own right padding lands at x 1391 while every sibling section ends at 1389. Left as drawn rather than re-aligned to 1389 | `AccountBar.module.css` |
| Hover states added: `brightness(1.08)` / `0.94` on the two filled buttons, a 4% `#294936` tint on Log out | The frame defines no interaction states; brightness keeps the layout fixed, matching the auth CTA's convention | `ActionButton.module.css`, `LogoutButton.module.css` |
| The five nav rows, "View all projects", "View all activity", "New project" and "Review access" are inert | They are drawn but have no destinations, deliberately, for the demo — see `docs/LIMITATIONS.md` | `Sidebar.tsx`, `ActionButton.tsx`, `ProjectTable.tsx`, `ActivityList.tsx` |
| `role="table"` / `row` / `columnheader` / `cell` on the project list, and a real `<ul>` for the activity list | The project list is tabular data and the activity list is a list; Figma's layer names carry no semantics. Divs with explicit roles keep the column geometry exact | `ProjectTable.tsx`, `ActivityList.tsx` |
| `<h1>` for the headline, `<h2>` for the two column headings and the reminder title, `aria-current="page"` on Overview, `aria-hidden` on the avatar's initials | The frame has no heading semantics and its landmarks are ambiguous; the initials would otherwise be read twice next to the name | `WelcomeHeader.tsx`, `SectionHeading.tsx`, `SecurityReminder.tsx`, `Sidebar.tsx` |
| The metric row is a labelled `<section>` (`aria-label="Summary"`) | Three unlabelled figures read as loose text to a screen reader | `page.tsx` |
| The sidebar and the Security reminder are drawn from the shared contour artwork's existing vector crops, not from the frame's 1672 × 941 bitmap | Requested: the frame's bitmap is the same drawing the homepage and auth panels carry as vectors, and it is the last raster on the site. The sidebar takes the auth panel's crop (the only portrait one, so `cover` scales it 1.8 % past 1:1) and the reminder takes the hero panel's at its intrinsic size, i.e. a 1:1 window. That drops `sidebar-texture.png` (1.9 MB) and the ~2.1× upscale the frame's 1672 px source forced on the sidebar. The panels therefore show the redrawn artwork's palette — ~2/255 greener, 1.6 less red — where the frame still shows the older bitmap | `Sidebar.module.css`, `SecurityReminder.module.css` |
| The New project button is a flat `var(--auth-ink)`, not a texture fill | Requested: the homepage's "Action" button fill. On a 140 × 46 box the texture was a 17 %-wide crop of it, at a grain four times finer than the panel it sits on, so the fill read as plain green with noise. Flat, it is `#294936` against the frame's rendered `#254332` — the same green family, a few levels brighter | `ActionButton.module.css` |

### Reproduction limits

| Item | Detail |
|---|---|
| **Font-metric residual** | With the frame's own per-element tracking applied, rendered advance widths sit within ±3px of Figma's text nodes with no consistent sign — the same class of difference between Figma's DM Sans cut and Google's variable font that the homepage records. Two long strings exceed it: "Small steps. Stronger security." (365 → 354.5) and the welcome subline (438 → 431). Neither is layout-constrained; the full table is in `frontend/design/dashboard/README.md` §6 |
| **Texture scale** | The frame paints one 1672 × 941 bitmap into three slots with `FILL`, so each slot showed it at its own scale (1.07×, 0.62×, 0.08×) — and the sidebar, needing 600 × 2008 device px at 2×, upscaled it ~2.1× on top of that. The build draws all three from the shared contour vector instead, at the scale the rest of the site draws it, so no slot is upscaled any more |
| **Half-pixel stroke snap** | As elsewhere, Figma centres its 1px strokes on the node edge while CSS draws them inside the box. On this frame that leaves the account bar's rule one device pixel off at 2×; every other border lands on the design's row exactly |
