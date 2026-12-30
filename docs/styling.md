# Styling

Reference this guide when working on any CSS or Tailwind styles. It defines the visual contract for macOS 26 Tahoe (Liquid Glass design language).

---

## Tailwind rules

- Do not use stock Tailwind colors for any surface, chrome, or UI element
- Use only colors defined in `tailwind.config.js` and CSS variables in `globals.css`
- Dark mode is canonical; light mode is token inversion via CSS vars — rarely need `dark:` prefix
- Never write raw `backdrop-filter` inline; always use a `.glass-*` utility class

```tsx
// Correct
<div className="bg-window text-label-primary border-glass-edge" />

// Wrong — stock colors for UI chrome
<div className="bg-zinc-900 text-white border-white/10" />
```

---

## Material system (Liquid Glass)

macOS Tahoe replaces flat dark surfaces with translucent glass panels. Four named materials cover all chrome surfaces:

| Class | Used for | Background (dark) | Blur |
|---|---|---|---|
| `.glass` | Window panels, sheets, popovers | `var(--color-window)` | `blur(28px) saturate(180%)` |
| `.glass-chrome` | Window title bars, toolbars | `var(--color-chrome)` | `blur(28px) saturate(180%)` |
| `.glass-dock` | Dock background | `var(--color-dock)` | `blur(28px) saturate(180%)` |
| `.glass-menubar` | Menu bar | `var(--color-menubar)` | `blur(28px) saturate(180%)` |

All glass surfaces use the same blur stack: `backdrop-filter: blur(28px) saturate(180%)`. The inset top-edge highlight `inset 0 1px 0 rgba(255,255,255,N)` varies by surface weight (see shadow specs below).

These are defined in `src/app/globals.css` as `@layer utilities`. Use the class — never reconstruct the `backdrop-filter` stack ad hoc.

```tsx
// Correct
<div className="glass rounded-xl" />

// Wrong — manual reconstruction
<div className="bg-black/30 backdrop-blur-xl backdrop-saturate-150" />
```

---

## Color tokens

All semantic colors are Tailwind utilities backed by CSS variables. The variables flip between dark (canonical) and light via `.light` class on `<html>`.

**Surfaces:**

| Token | Class | Purpose |
|---|---|---|
| `--color-desktop` | `bg-desktop` | Desktop wallpaper fallback |
| `--color-window` | `bg-window` | Window panel background |
| `--color-chrome` | `bg-chrome` | Title bar / toolbar background |
| `--color-dock` | `.glass-dock` | Dock material background |
| `--color-menubar` | `.glass-menubar` | Menu bar material background |
| `--color-glass-edge` | `border-glass-edge` | Glass border / edge highlight |

**Text:**

| Token | Class | Purpose |
|---|---|---|
| `--color-label-primary` | `text-label-primary` | Primary body text |
| `--color-label-secondary` | `text-label-secondary` | Secondary / muted text |
| `--color-label-tertiary` | CSS var | Status-icon and tertiary chrome text |
| `--color-accent` | `text-accent` / `bg-accent` | Links, focus rings, active state |

**macOS system colors (fixed, no CSS var needed):**

| Token | Class | Purpose |
|---|---|---|
| `#0A84FF` / `#007AFF` | `text-system-blue` / `bg-system-blue` | Links, selection, active (dark/light via next-themes) |
| `#FF453A` / `#FF3B30` | `text-system-red` | Destructive actions |
| `#30D158` / `#34C759` | `text-system-green` | Success, positive states |
| `#FFD60A` / `#FFCC00` | `text-system-yellow` | Warnings |

**Traffic lights (fixed hex — never deviate):**

| Token | Class |
|---|---|
| `#FF5F57` | `bg-traffic-red` |
| `#FEBC2E` | `bg-traffic-yellow` |
| `#28C840` | `bg-traffic-green` |

---

## Typography

The macOS system font stack is set on `body` in `globals.css`. Never add a `font-*` Tailwind utility to chrome or shell components.

```css
font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", sans-serif;
```

SF Pro size reference (use Tailwind equivalents):

| Use | Size | Weight | Tailwind |
|---|---|---|---|
| Window title | 13px | 500 | `text-[13px] font-medium` |
| Menu bar items | 13px | 400 | `text-[13px]` |
| Body / content | 15px | 400 | `text-[15px]` |
| Caption / label | 11px | 400 | `text-[11px]` |
| Large title | 22px | 600 | `text-[22px] font-semibold` |

---

## Shadow specs

| Surface | Shadow |
|---|---|
| Window | `0 22px 70px rgba(0,0,0,0.55)` + `inset 0 1px 0 rgba(255,255,255,0.06)` |
| Dock | `inset 0 1px 0 rgba(255,255,255,0.35)`, `inset 0 -1px 0 rgba(0,0,0,0.2)`, `0 30px 80px rgba(0,0,0,0.5)` |

Glass borders use `1px solid rgba(255,255,255,0.10)` for windows and `1px solid rgba(255,255,255,0.22)` for the dock.

---

## Wallpaper

The wallpaper system is rendered by `src/app/components/Desktop/Wallpaper.tsx` and selected through `WallpaperProvider`. It supports multiple full-viewport desktop themes while preserving the macOS shell layering: wallpaper at the back, menu bar and dock above it, and window chrome using independent glass tokens.

The canonical animated wallpaper remains the Canvas simplex-noise flow field. It uses `simplex-noise` to steer particles through a dark abstract field, caps device pixel ratio for predictable paint cost, and fades the canvas in only after the first frame has painted so there is no blank flash.

The `tahoe-dawn` CSS gradient remains underneath the canvas as the server-rendered static fallback for SSR, no-JS, and initial canvas startup. Keep this fallback in the `.wallpaper-fallback` class in `globals.css`; do not move it back into inline component styles.

| Theme | Basis | Character | Custom controls |
|---|---|---|---|
| `flow-field` | Canvas + `simplex-noise` particles | Dark abstract motion field | Background and line colors |
| `tahoe-dawn` | CSS radial gradient, drifting blobs, grain | Warm orange/pink/purple | Background, dawn, and glow colors |
| `spooky-smoke` | WebGL2 fragment shader adapted from 21st.dev Spooky Smoke Animation | Dense cinematic smoke with tinted highlights | Smoke color |
| `gradient-dots` | Three.js fragment shader adapted from the Cybernetic Grid reference | Animated grid field with subtle cursor warp | Background, grid, and pulse colors |

The `tahoe-dawn` fallback uses `radial-gradient(...)` with fallback desktop bg `#0a0a0f` and the following stops: `#ff8a3c -> #ff5b8a -> #a15bff -> #2b3bd6 -> #0a0a18` at `120% 90% at 80% 10%`.

**21st.dev translation notes**:

- `spooky-smoke` should adapt the referenced React/WebGL2 renderer and its `smokeColor` uniform rather than treat it as a third-party runtime dependency. Keep the shader isolated in the wallpaper component, cap DPR, fade in after first paint, clean up RAF loops/listeners/programs, and fall back to `.wallpaper-fallback` if WebGL2 is unavailable.
- `gradient-dots` now renders a Three.js-backed cyber grid shader adapted from the provided grid reference. Keep the wallpaper id for compatibility, but expose it as Cyber Grid in UI. The grid color control drives line color, ripple drives pulse/glow color, and cursor warp should stay restrained rather than rubbery.

**Color customization**: wallpaper color controls are exploratory only. They live in the existing menu bar wallpaper picker, render only for the active customizable theme, update the active wallpaper live, and do not persist across visits. Each wallpaper owns its own settings shape; do not force all themes through a shared palette.

Default transient colors live in `WallpaperProvider`: flow field starts with background `#0a0a0f` and lines `#7dd3fc`; Tahoe Dawn starts with background `#0a0a18`, dawn `#ff5b8a`, and glow `#788cff`; spooky smoke starts with `#a78bfa`; cyber grid starts with background `#080b14`, grid lines `#f8fafc`, and pulse/glow `#38bdf8`. These defaults are in-memory React state and reset on full page reload.

**Grain overlay**: SVG `feTurbulence` filter, opacity `0.06`, static — applied as a full-viewport pseudo-element.

**Reduced motion**: when `prefers-reduced-motion: reduce` is active, animated wallpapers keep the same visual language but sharply throttle or pause movement. Cursor-aware dot interactions should reduce to a subtle opacity or color response without ripple travel or drag motion.

---

## Layout / sizing reference

| Element | Spec |
|---|---|
| Menu bar height | `28px` |
| Desktop sidebar column width | `88px` |
| Desktop sidebar left offset | `16px` from viewport left |
| Desktop sidebar top offset | `48px` (clears menu bar) |
| Desktop icon gap | `12px` |
| Desktop icon slot / artwork | `56×56px` / `50×50px` |
| Desktop icon label | `11px` system font, below icon |
| Window default size | `760×520px` |
| Window border radius | `12px` |
| Window title bar height | `40px` |
| Window toolbar height | `40px` |
| Dock padding | `8px 12px` |
| Dock border radius | `22px` |
| Dock icon base size | `56px` |
| Dock icon magnified max | `86px` |
| Dock icon artwork | 70% of its slot (39px at rest, 60px magnified). Any larger and the magnified icon covers its tooltip |
| Dock bottom offset | `12px` from viewport bottom |
| Traffic light button diameter | `12px` |
| Traffic light gap | `8px` |

## The guide pane

It is a native part of both views, so it borrows from Messages and uses the portfolio's own materials. Do not carry over Glass Atlas's colours or type.

| Element | Spec |
|---|---|
| Open pane | `.glass`, 12px radius, 340px wide, 16px from the bottom right corner |
| Closed button | `.glass`, pill, same corner. On the page it is shorter and gives way; see [The page view](#the-page-view) |
| Visitor's message | `bg-accent-strong` bubble, right aligned |
| Reply | `bg-chrome` bubble, left aligned. Bold, italic, lists, code, tables and links; headings are bold lines |
| Waiting | A reply bubble one line high with three 6px dots that fade in turn, as in Messages. The first words take its place. No cursor at the end of the text |
| Arriving | The question, and a reply that is there at once, rise 8px and fade in over 0.22s. Only when they are new. Text that streams in has no effect of its own |
| Action line | Centred, 11px; it is a button that repeats the action |
| Links and suggestions | Hairline pills, 12px. Links sit under their reply with an arrow; at most four suggestions |
| Something went wrong | Plain 12px text without a bubble or a warning colour, then "Try again" and up to three suggestions as pills |
| Send button | Turns into Stop, a small square, while a reply arrives. One icon fades into the other in the same button |
| Header | Always says the answers are AI and kept for 24 hours. "Start over" appears once there is a conversation |
| Spotlight | 2px accent ring around the spot, fading after about two seconds; a still ring under reduced motion |
| On the page | Same corner and width, 430px tall, so what it points at fits above it |
| Phone | Sheet over the bottom 52% of the screen, on solid paper, 15px messages, 44px controls, 16px input text so iOS does not zoom |

The window's own opening animation is the feedback for an action. Do not add a second effect on top of it.

## Window contents

The title bar and window frame belong to the desktop. Everything below them follows this section. The parts live in `src/app/components/WindowContent/`.

### Surfaces and text

| Token | Class | Purpose |
|---|---|---|
| `--color-paper` | `bg-paper` | Opaque page behind all reading text |
| `--color-paper-raised` | `bg-paper-raised` | Sidebars, rows, and wells on the page |
| `--color-ink` / `--color-ink-soft` | `text-ink` / `text-ink-soft` | Main and supporting text |
| `--color-rule` | `border-rule` / `divide-rule` | Hairlines |
| `--color-bar` | `bg-bar` | The toolbar under the title bar |

- Window contents look like macOS: neutral surfaces, grouped rows with hairlines between them, and system-style controls. A project's colour comes from its icon, its links and main action, its charts, and what it shows. Never from a coloured band behind the page.
- `GROUP` in `parts.tsx` is the one grouped box: 10px corners, a hairline border, `bg-paper-raised`. `Facts`, `LinkRows`, `DisclosureGroup`, and every interactive pane use it.
- Contents are opaque, so contrast never depends on the wallpaper. Text meets 4.5:1 in both themes. Do not use `text-label-secondary` for reading text; it is a shell colour and falls short on white.
- `text-white` belongs on `bg-tint` or `bg-accent-strong`, never on `bg-accent`.

### App colours

`AppFrame` sets `data-app-tint`, which gives each app colours taken from its icon (defined in `globals.css`):

| Token | Use |
|---|---|
| `tint` | Fill behind white text, such as the main action |
| `tint-ink` | Links and marks on paper; differs per theme |

### Layout

- Size by the **window**, never the browser. `win-container` marks the window's content; `win-sm:` (440px), `win-md:` (560px), `win-lg:` (720px) and `win-xl:` (860px) are container-query variants from `tailwind.config.js`. Do not use `sm:`, `md:` or `lg:` inside a window.
- Every section hangs off one axis: its name right-aligned in a 10rem column, its content on the right, at most 66 characters wide. Below 720px the name moves above the content.
- A project opens with `AppHeader`: the icon, the name, one sentence on what it is, and something to use or look at. Then what it does, what it did, and what was hard. Depth sits in native `<details>` disclosures.
- No uppercase eyebrow labels, no pills, no grids of identical cards, and no control that does nothing.
- A pane that imitates a project says, in a caption, which parts are real and which are made up. Numbers that will age carry their date.
- Sliders and checkboxes are native inputs with `accent-accent-strong` and a visible focus ring.
- Title 22px (28px from 560px), body 14px, captions 12px, nothing under 11px.

### App icons

- All fourteen come from `AppIcon` and live in `public/app-icons/` as hand-written SVG, 3–4 KB each. Twelve are apps. `desktop` and `page` are the two views and only appear on the entrance: they are not in `APPS`, so never in the Dock, on the desktop, or in anything the assistant can open.
- They follow current macOS icons: **one simple, front-on symbol in a few layers, on a plain or softly graded tile**. Not a realistic object, and not a white glyph on a saturated gradient.
- Mix the tiles, so the set doesn't read as a row of coloured squares. Home, Contact, and PigeonCoop are white, Desktop is indigo, Page is pink, Cloo is near-black, Waypoint is a lighter ink, and the rest have a colour.
- One outline (a superellipse, exponent 5, filling the canvas), light from above, a thin lit edge, and one soft shadow under each layer (`dy` 12, blur 14, 20%). The tile has no shadow in the file; the desktop and Dock add it.
- It must read at 50px: one large shape and few parts. To add one, start from an existing file and keep its `<defs>` for the outline, edge, and shadow.
- Do not reproduce a real app's icon, Apple artwork, or any Brave Frontier art.

### Project-branded simulations

- A product simulation may preserve a project's own visual system inside the app content area while
  the surrounding title bar and window chrome continue to use portfolio Liquid Glass tokens.
- The Cloo workspace and its small demos remain dark in both portfolio themes; the page around them follows the theme. They use named `cloo-*` Tailwind
  tokens derived from its Storm palette. Do not scatter Storm hex values through components or use
  stock Tailwind colors as substitutes.
- Cloo focus and attention treatments retain text or glyph signals in addition to color. Motion for
  focus, split, zoom, detach, and overlays must be interruptible and simplify under reduced motion.
- Full Cloo visual and responsive requirements live in [`CLOO.md`](CLOO.md).

---

## The entrance

The choice on a first visit. It uses the wallpaper, the app icons and the system font, and no window chrome.

| Element | Spec |
|---|---|
| Veil | `.entrance-veil` over the wallpaper: darker in the middle, and in light mode whiter towards the foot. Words keep 4.5:1 |
| Mark and name | Round mark, `clamp(64px, 10vh, 92px)`; name 28px semibold |
| Choices | Three equal columns in one row, 264px at most, at every width from 768px |
| Icon | `clamp(88px, 14vh, 128px)`, with the desktop's icon shadow. Darkens while pressed, as in the Dock |
| Words | Label 17px semibold; one or two lines at 14px, always there. The blog also shows its address with an arrow, so it is clear before pressing that it is another site |
| Pointer and focus | `--color-entrance-over` behind the choice; focus adds a 2px `--tint-ink` outline |
| Clock | Top right, 13px, as in the menu bar |
| Keyboard | Tab, arrows, Enter and Space |

**Motion**, in `viewTransition.ts`, each under a second:

- Arriving: the wallpaper is there first, then the choice settles onto it (420ms).
- Desktop: the choice fades, the veil clears, the menu bar and Dock slide in, and Home fades up, as after signing in on a Mac.
- Page: it grows out of its icon until it fills the screen (460ms).
- Blog: the screen clears to `--color-glass-atlas` while the blog loads.
- Reduced motion: a 120ms fade for each.

---

## The page view

The desktop opened up for reading: an opening on the wallpaper, then ten bounded sheets. It uses the same tokens, icons, `[data-app-tint]` colours and system font stack, and none of the window chrome except in the opening.

| Element | Spec |
|---|---|
| Opening column | `BAND` in `pageParts.tsx`: 20px margins on phones, 40px from `md`, clear of the section list from `lg`, 1520px at most |
| Name | As wide as its column (`20.5cqi`, no taller than 30% of the screen), bold, tight |
| Sheets | `SHEET_BAND`: 12px margins on phones, 24px from `md`. From `lg` they line up with the opening and stay 112px clear of the right edge, where the assistant's button sits. `bg-paper`, a hairline border and a soft shadow |
| Sheet heading | 21px beside a 32px icon |
| Text | 16px at 1.6, 62ch wide at most; facts and piece titles 14px; captions 12px |
| Section list | `.glass`, 216px, floating from `lg`. Below that it is the Contents menu in the bar |
| Bar | `.glass-menubar`, 44px |
| Backgrounds | The wallpaper throughout, under an even `.page-veil` behind the sheets |
| Assistant button | "Ask" beside the sheets, with the full label from 1840px. Below `lg` it steps aside while reading down, and returns on scrolling up or at the end |

- `.page-veil` sits between the wallpaper and any text on it. Its strength is set so every wallpaper keeps text at 4.5:1; check by sampling pixels if it changes. Use `text-ink` there, never `text-ink-soft`.
- The opening's windows are real demos, marked `aria-hidden` and inert. A click goes to the section.
- Only the opening uses display-size type. In the sheets, character comes from what each one holds. Do not add a display face, uppercase labels, pills or card grids.
- One transition: the front window opens out into the page, and the page folds into its window (460ms). Nothing animates in on scroll.

---

## Dock magnification algorithm

Applied via `useMotionValue` + `useTransform` in `Dock.tsx`. For each icon on `mousemove`:

```ts
const dist = Math.abs(mouseX - iconCenterX)
if (dist < 100) {
  const f = 1 - dist / 100
  const eased = Math.cos((1 - f) * Math.PI / 2) // cosine falloff
  size = 56 + (86 - 56) * eased
  lift = -8 * eased // translateY upward at peak
}
// implemented with a 220ms exit transition and spring { stiffness: 600, damping: 35 }
```

---

## Motion

Use `framer-motion`. Do not use CSS transitions for window open/close/minimize — they must be motion-animated for correct macOS feel.

**Canonical spring configs:**

```ts
// Window open / restore
const windowSpring = { type: 'spring', stiffness: 240, damping: 32, mass: 0.95 }

// Window minimize (genie-style travel into dock/desktop icon)
const minimizeSpring = { type: 'spring', stiffness: 300, damping: 28 }

// Dock magnification
const dockMagnify = { type: 'spring', stiffness: 600, damping: 35 }

// Page / content transitions
const contentFade = { duration: 0.15, ease: 'easeOut' }
```

Window open/restore/minimize animations resolve the matching icon with
`data-window-animation-target`. Prefer dock targets when available, and fall
back to desktop shortcut targets for shortcut-only project windows. The
classic macOS `genie` feel is approximated with non-uniform `scaleX`/`scaleY`,
travel keyframes, and a small skew toward the target icon; reduced motion keeps
the state change functional with opacity only.

---

## Theming

- `next-themes` manages dark/light via a `[data-theme="light"]` attribute on `<html>`
- CSS variables in `:root` are the dark (canonical) values; `[data-theme="light"]` overrides them
- `.glass-*` utilities must reference CSS variables so light mode flips material colors without component-level overrides
- Tailwind `dark:` prefix is almost never needed — token classes handle both modes automatically

```tsx
// Correct — tokens handle both modes
<div className="bg-window text-label-primary" />

// Wrong — explicit dark: prefix for surfaces
<div className="bg-white dark:bg-zinc-900 text-black dark:text-white" />
```

---

## What agents must not do

- No inline hex values for surfaces or chrome (`bg-[#1c1c1e]`, etc.)
- No raw `backdrop-filter` / `backdrop-blur-*` outside the `.glass-*` classes
- No Google Fonts — system font stack only
- No Heroicons — use `lucide-react`
- No stock Tailwind grays (`gray-*`, `zinc-*`, `neutral-*`) for UI chrome
- No hardcoded opacity variants for window backgrounds — use the token

## Overflow prevention

All text-bearing shell elements must guard against overflow at 1280px and 1440px widths:

- Menu bar left nav: `min-w-0 flex-1 overflow-hidden` on the nav container; `max-w-[120px] truncate` on the focused-app name span.
- Menu bar right status area: `shrink-0` so icons are never pushed off-screen.
- Dock tooltips: `max-w-[120px] truncate` on the tooltip `<span>`.
- Desktop shortcut labels: `max-w-full truncate` on the label `<span>`.
- Window title bar: `overflow: hidden; textOverflow: ellipsis; whiteSpace: nowrap` with `padding: 0 80px` to clear traffic lights on both sides.
