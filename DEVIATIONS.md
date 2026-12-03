# DEVIATIONS

Every place where the build differs from, or adds to, Figma. The dashboard frame is 2×
(so CSS px = Figma px ÷ 2); the homepage and the auth frames (`45:234`, `82:673`) are 1×,
so their Figma px are CSS px as written.

## Added for usability / accessibility (not in Figma)

| Change | Why | Where |
|---|---|---|
| `:focus-visible` outline: 2px `--brand`, 2px offset, on inputs, buttons, links and the custom checkbox | Figma has no focus state at all; keyboard users need one that is not colour-only | `frontend/src/app/globals.css`, `Checkbox.module.css` |
| Hover/active: `filter: brightness(1.08 / 0.94)` on the primary CTA, `brightness(0.97)` on Logout, `#F7F4EC` fill on social buttons | No hover states exist in the file; brightness keeps layout fixed | `PrimaryButton.module.css`, `LogoutButton.module.css`, `SocialButton.module.css` |
| `aria-busy` on the submitting button (no visual change, no disabled state) | Prevents a silent double submit while the Server Action runs without altering the design | `SignupForm.tsx`, `LoginForm.tsx` |
| Floating label: focus or a typed value raises the 2px `--auth-ink` border and lifts the placeholder onto it, over 120 ms | The design shows only the resting state; a placeholder disappears on the first keystroke, so the field needs a persistent name | `TextField.tsx` / `.module.css` |
| Password fields carry a working show/hide eye button | The frame draws the eye as a static glyph; hiding a password is the only thing it can sensibly do | `TextField.tsx` / `.module.css` |
| The revealed eye is dimmed to 55% opacity | The file has one eye glyph and no "hidden" variant, so state needs some cue | `TextField.module.css` |

## Requested layout changes (deliberate departures from Figma)

| Change | Why | Where |
|---|---|---|
| The signup subtitle is live DM Sans copy reading "Create an account with us to continue to Dashboard" | The frame's vector reads "Dashboard]", a typo; rendering it as text also keeps the string editable. The wordmark and "Welcome" stay the supplied vectors | `AuthHeader.tsx`, `SignupForm.tsx` |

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

## Reproduction limits

| Item | Detail |
|---|---|
| **Borders** | On the dashboard (2× frame) Figma's 1px black strokes are drawn as `1px` CSS so browsers do not drop or double them; its input borders use `calc(0.5835 * var(--u))` and snap to a device pixel. The auth frames are 1×, so their 1px strokes are `calc(1 * var(--u))`. |
| **Divider rule** | The auth "OR" rules are CSS borders (`1px` in `--auth-text`) rather than an exported line asset. |
| **Half-pixel stroke snap** | Figma centres a 1px stroke on the node edge, so the exported render covers 719.5–720.5 for the form box; a CSS border sits inside the box, covering 720–721. The build keeps the **content** on the design's coordinates (the 620 column stays centred on the frame) and accepts the 0.5 CSS px shift of the stroke itself, which is a single device pixel at 2×. |
| **Auth mascot noise** | The exported `panel-mascot.svg` filter (`feTurbulence` + `luminanceToAlpha` + a discrete `feComponentTransfer`) renders as flat dark grey in Chromium. The filter is retuned to a continuous alpha-noise chain (`baseFrequency 1`, `numOctaves 1`, alpha slope 0.95) so the paper, cactus and pot means match the reference (189.6/113.9/169.4 against 187.1/112.3/167.0); the grain is slightly softer than Figma's (std 10.4 against 19.3). This is the only edit to a supplied asset. |
| **Auth panel texture** | The panel's Figma image fill is byte-identical to the homepage side panel's, so the build shares `homepage/hero-sides-panel-texture.png` instead of shipping a second copy. |
| **Sidebar noise** | Figma's `NOISE` effect on the dashboard sidebar is reproduced by `frontend/public/assets/grain.svg`, a generated `feTurbulence` tile (12.5% mean black coverage) tiled at 80 CSS px and clipped to the sidebar box. It is an authored asset, not a Figma export: it was tuned against the reference screenshots so the mean and grain contrast match. |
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
| The hero illustration rises from 32 px below and fades in over 900 ms | Requested subtle entrance; not in the frame | `Hero.module.css` |
| The footer wordmark's `t` bobs ±5 px on a 3 s loop | Requested; Figma models the `t` as a component with this animation | `SiteFooter.module.css` |
| The wordmark SVG is split into a base (five letters) and a separate `footer-wordmark-catcus-t.svg`, both sharing the same viewBox | The `t` cannot be animated through an `<img>`. This departs from the design package's "do not edit the SVGs" rule; at rest the two layers composite pixel-identically | `frontend/public/assets/homepage/` |
| Both animations are disabled under `prefers-reduced-motion: reduce` | Accessibility, and it keeps screenshot checks deterministic | `Hero.module.css`, `SiteFooter.module.css` |
| The nav pill is a floating glass pill: `position: fixed` pins it to the top of the viewport while the page scrolls under it | The Figma pill carries a Glass effect, which only reads over moving content; the supplied Glass settings have no exported CSS | `SiteNav.module.css` |
| The logo and CTA still scroll with the header; only the pill is pinned | The pill is the element with the glass backing; the logo has no backdrop and would lose contrast over the hero artwork | `SiteNav.tsx`, `SiteNav.module.css` |
| The page scrollbar is hidden app-wide | Requested; the design shows no scrollbar. Wheel, trackpad, keyboard and touch scrolling still work | `globals.css` |
| Responsive behaviour is the desktop layout scaled proportionally with a width-only `--hu = min(100vw / 1440, 1px)` | The Figma file has no mobile or tablet frame; no breakpoint was designed. The 1 px cap stops the page growing past its native size | `HomePage.module.css` |
| "Specifications" and "How-To" are non-interactive labels; social icons are `href="#"`; point copy is lorem ipsum; trusted logos 2–5 are placeholders | No target sections or destinations exist in the design | `SiteNav.tsx`, `SiteFooter.tsx`, `Points.tsx` |

| Reproduction limit | Detail |
|---|---|
| **Page height** | Scroll height is ~3151 px against the frame's 3131 px: the footer panel defines the page bottom (design package §3.6), so the extra 20 px is expected. |
| **Nav label widths** | Google's Crimson Text renders the four nav labels ~2 px narrower each than Figma's cut, so the centred pill redistributes them by up to 4 px. The auth screens record the same class of difference for DM Sans. |
| **Nav pill dimensions** | The current Figma node measures 631 × 71 (16 px vertical padding around the 39 px line box); the design package recorded 630 × 70. The build follows the node. |
| **Glass effect** | Figma's Glass effect (Light −45° at 80 %, Refraction 80, Depth 20, Dispersion 50, Frost 4, Splay 0) has no CSS equivalent for refraction, depth or dispersion. It is approximated with a `--hu`-scaled 4 px `backdrop-filter: blur()`, a −45° 80 % white sheen, a white rim and faint red/blue inner edges. Browsers without `backdrop-filter` get a 65 % tint fallback. |
| **Pill pinning** | The pill is fixed from first paint rather than becoming sticky after a scroll threshold; at the top of the page its position is unchanged, so the two states are visually identical until the page moves. |

## Auth screens (`/login`, `/signup`)

Both routes reproduce their own Figma frame (`45:234`, `82:673`) at 1× and share one left
panel component, since the panel is identical in the two frames. Points worth recording:

- The left panel is not an exported image: its texture is the shared homepage asset, and the
  logo, mascot and tagline are placed from their Figma nodes on top of it.
- The mascot's noise filter is retuned (see **Reproduction limits**), and the panel's 1px
  strokes sit half a pixel off Figma's centred strokes.
- No error frame exists in the current design, so the failed-login treatment is the red border
  plus a message placed in the block gap above the footer.
- `next start` does not render `/login?state=error`; that shortcut is development-only.

## Config changes

| Change | Why |
|---|---|
| `next.config.ts`: dropped the template's `cacheComponents` / `partialPrefetching` | Every route here is session-dependent; the defaults are what we want |
| `devIndicators: false` | Keeps the Next dev badge out of the 2880×1800 screenshots |
