# CONVENTIONS.md — Code Style and Patterns

Normative guide for code in this portfolio. Read before writing new UI architecture or components.

---

## Universal Rules

- No secrets in source. Use `.env.local` only if environment variables are added later.
- No orphaned code. Remove dead code instead of commenting it out.
- No old design carryover. The brutalist/Stitch layout is deprecated.
- Prefer small, focused components organized around the desktop OS metaphor.
- Keep docs current when behavior, architecture, or conventions change.

---

## Frontend (TypeScript / React / Next.js)

### Language and Types

- TypeScript is required for all app code.
- Prefer explicit domain types for window state, app registry entries, geometry, and actions.
- Avoid `any` in new code; use `unknown` with narrowing when needed.
- React components use PascalCase filenames and exports.
- Hooks use `useCamelCase`.

### Module and File Organization

- App routes live under `src/app/`.
- Desktop shell components belong under `src/app/components/Desktop/`.
- Window state and reducer code belongs under `src/app/components/WindowManager/`.
- Window chrome belongs under `src/app/components/Window/`.
- Menu bar components belong under `src/app/components/MenuBar/`.
- Dock components belong under `src/app/components/Dock/`.
- Keep shared app metadata in a registry module (`src/app/components/appMetadata.ts`) instead of duplicating route titles, icons, default sizes, positions, or app IDs. The `APPS` array is the canonical source for id, route, label, title, icon, defaultSize, defaultPosition, and showInDock.
- `showInDock: false` on an `AppMetadata` entry keeps the app in `DesktopShortcuts` but excludes it from the Dock. Use this for project-specific windows that are not promoted navigation destinations. The Dock filters `APPS` to entries where `showInDock !== false`; `DesktopShortcuts` renders only entries where `showInDock === false`. Cloo is the explicit project exception: it appears in the Dock and has no desktop shortcut.
- **Adding a new app window requires five coordinated changes:**
  1. Create the page component at `src/app/<slug>/page.tsx`.
  2. Add an entry to `APPS` in `src/app/components/appMetadata.ts` (new `AppId`, route, label, title, icon, defaultSize, showInDock).
  3. Add an entry to `WINDOW_CONTENT` in `src/app/components/WindowManager/WindowRenderer.tsx` mapping the new `AppId` to the imported component.
  4. Add its artwork to `public/app-icons/` and to the map in `src/app/components/AppIcon.tsx`.
  5. Add its sections to `src/app/components/Guide/guideRegistry.ts`, give each a place in `src/app/components/Page/pagePlaces.ts`, and add what each says to `SECTION_LINES` in `src/app/components/Guide/guideContent.ts`.
- App window page components must be self-contained: no `useParams`, `useSearchParams`, `useRouter`, or other route-context hooks. Content is always mounted independently of the active URL.
- **App window pages** use the shared kit in `src/app/components/WindowContent/`: `AppFrame` for the toolbar, tabs and scrolling, and `parts.tsx` for everything inside. Do not build a page-specific sidebar, card, or lightbox.
  - Each page keeps a typed `Section` union and a sections array in its data file. The ids must match `guideRegistry.ts`; when a label changes, change it there too.
  - Order a project as: what it is, what it did, what was hard, then the detail. Open with one thing to use or look at, and say so when it was drawn for the page.
  - Every control must work. No decorative toolbar buttons, mailboxes, or search fields.
  - Facts come from `resume.json` or the page's data file. A newer figure may replace one in `resume.json` when its source is public or in the project's own repository; say where it came from in the data file. Numbers that will age show their date.
  - Never publish private detail from a private project: anti-cheat or security internals, participant data, unreleased plans, or cost figures.
  - Waypoint is private and has no link: `Project.link` is optional for it. Never show its address, its repository's name, the real trip's dates or travellers, or where its prices come from. Its pictures come from the demo with the made-up trip.
  - Use `win-*` variants inside windows, never `sm:`/`md:`/`lg:`, and check at 1000, 900, 780, 460 and 340px. A narrow window must still offer a way between sections.
  - Cloo's simulator has its own contract in [`CLOO.md`](CLOO.md).
- **CV content lives in `src/data/resume.json`** (JSON Resume v1 schema). Do not hardcode resume sections in `src/app/cv/page.tsx` or `ResumeRenderer`. To update CV content, edit `resume.json` directly. After edits, run `npm run publish:resume` (= `export:cv` + `sync:resume`) — this regenerates `public/cv.pdf` for the download button **and** pushes the resume to the downstream Waunder app. Use `npm run export:cv` alone only when you intentionally do not want to sync (see the Resume Sync to Waunder discovery in `AGENTS.md`).
- Iframe pages hardcode their `src` URL, except Waypoint, whose demo address comes from [`ENV_VARS.md`](ENV_VARS.md). Pass `fill` to `AppFrame` so the frame does its own scrolling, and put something useful behind it for when it is slow or blocked.

### Styling

- Prefer Tailwind utilities for component styling.
- Keep `src/app/globals.css` limited to resets, CSS custom properties, theme tokens, and global motion rules.
- Use the macOS system font stack only; do not import Google Fonts.
- Dark mode is canonical. Light mode should be implemented through token overrides.
- Use frosted glass treatments for menu bar, dock, and window chrome.
- Wallpaper components may use inline dynamic CSS variables for user-selected color settings. These values are interactive wallpaper inputs, not hardcoded UI chrome colors.

### App Router client boundary

- Shell components that use state, effects, event handlers, or framer-motion must include `"use client"` at the top of the file. This applies to: `MenuBar`, `Dock`, `DockIcon`, `Window`, `TrafficLights`, `DesktopIcon`, `StartupSequence`, and any component using `useWindowManager`.
- Prefer pushing `"use client"` to leaf components so parent layouts remain server components where possible.
- Never add `"use client"` to layout.tsx itself — mount client shell components as children instead.

### Interaction Patterns

- Window state changes should go through deterministic reducer actions. The canonical state types (`WindowState`, `WindowEntry`, `WindowAction`, `WindowGeometry`, `SnapState`) and `windowReducer` are defined in `src/app/components/WindowManager/windowReducer.ts`.
- Opening an already-open app focuses and restores it.
- Dragging and resizing use `react-rnd`.
- **Snap geometry** — `snapLeft`/`snapRight` actions accept `desktopWidth`, `desktopHeight`, and `desktopTop` (pixels from viewport top to the desktop area, i.e. the menu bar height). The snap geometry is set as `{ x: 0|half, y: desktopTop, width: half|remainder, height: desktopHeight }` so snapped windows align with the safe desktop area (below menu bar, above dock). `restoreGeometry` is saved only when the window is currently in the unsnapped state (`snapped === "none"`).
- **Maximize geometry** — `maximize` saves the current geometry to `restoreGeometry`, then renders the window as a `position:fixed` overlay covering the desktop area (top: 28px to bottom: 80px) via `WindowRenderer` — no geometry values are stored in reducer state for the maximized position.
- **Green traffic light behavior** — left-click maximizes an unmaximized, unsnapped window; left-click on a maximized or snapped window restores it. Right-click opens a context menu with Snap Left, Snap Right, Maximize, and Restore options. The menu hangs over the app, so the title bar has `z-index: 1` and the content area is isolated: no layer inside an app can cover it.
- Animations use `framer-motion`. Use `AnimatePresence` for any component that needs an exit animation (window close, boot screen fade-out, inner window page transitions) — CSS transitions cannot animate unmounting.
- Inner window page transitions use a short opacity/y motion and must skip animation when `prefers-reduced-motion` is active.
- Menu bar dropdowns use `@radix-ui/react-dropdown-menu`.
- **`lucide-react` is for UI chrome glyphs only** (status bar icons, toolbar buttons, decorative controls). App icons always come from `AppIcon`. Never substitute a lucide icon for one, or reference `public/app-icons/` directly.

### Simulated Terminal Patterns

- Browser terminal simulations use semantic React DOM and a native input unless a real VT/ANSI
  stream is an explicit product requirement. Do not add xterm.js or another terminal dependency for
  a finite local command demo.
- Commands come from a typed allowlist and return trusted text or React elements. Never use `eval`,
  `new Function`, `innerHTML`, executable user input, user-derived dynamic imports, WebSockets, or
  shell APIs.
- Cloo command behavior remains declarative in `clooData.ts`; the simulator may interpret only the
  typed text, link, clear, and reset result descriptors. Preserve its 80-entry transcript,
  30-command history, and 120-character input bounds when extending workspace behavior.
- Cloo workspace state is reducer-owned and bounded to four tabs with four panes per tab. Preserve
  valid tab/pane focus and the complete workspace across simulated detach/reattach; `reset` must
  rebuild the same initial tab, pane, transcript, focus, and zoom state.
- Keyboard handlers stay scoped to the focused simulator. Never steal document-wide editing,
  browser, menu bar, or window-manager shortcuts.
- Mounted simulator content behind the `md` page view must begin inactive, disable its
  controls, blur focus when crossing below `md`, and suppress live announcements and motion.
  Responsive pane selection comes from a `ResizeObserver` on the simulator container, not viewport
  width; narrow containers render only the focused pane instead of compressing the multipane grid.
- Provide visible command discovery, bounded history, ordinary text selection, reduced-motion
  behavior, and labelled button equivalents for terminal-only key chords.
- Keep project facts available through semantic controls so terminal commands are an enhancement,
  not the only navigation path.

### The Page View

- Never write a fact or a sentence into both a window and a page section. Put it in the app's data file and render it in both. Removing a figure there must remove it from both views without breaking either layout, so map over lists instead of picking entries by position.
- Each section is one `Sheet`: self-contained, and about one laptop screen tall when its folds are closed. Put longer detail in a `SheetFold`.
- Let sheets differ through what they hold and how it is arranged, not through bigger type or louder colour. About, the CV and Contact are not projects, so give them no facts column or demo.
- Write to inform, not to sell. Headings name their subject; figures sit in a sentence, a table or a caption, with their date; links are plain and stand with the facts.
- A project's optional `why` in `projectsData.ts` opens its account on the page. Only Aden writes it. Leave it out rather than guess; nothing shows in its place.
- Publish no money amounts, and no ratio that would let a reader work one out. Usage counts are fine.
- Mark the start of each part with `placeProps(app, section)`. The switch, the guide, links and the section list all depend on it.
- Shared demos size themselves with `win-*` variants, so wrap them in `win-container` on the page. Page layout itself uses `md:`, `lg:` and `xl:`.
- Read the view with `useView()` or `getView()`; never add a second piece of state for it. Go somewhere with `useOpenApp` or `useSiteNavigator`, never by changing the hash by hand.
- Do not put the phone number on the page.

### Guide Actions

- The guide changes the desktop only through the action set in [`ARCHITECTURE.md`](ARCHITECTURE.md#the-guide). Add a new ability by adding an action type and its validation, never by giving the model a general-purpose hook.
- Run actions through `windowReducer` on the desktop and `scrollToPlace` on the page. The guide keeps no window state of its own.
- When adding an app, a section, or a tab, update the guide registry in the same change. When adding a section to a page, connect it with the section hook.
- An answer that mentions windows or tabs needs wording for the page too, because the same reply can be given there.
- Mark places worth pointing at with `data-guide-spot="<id>"` on the smallest element that makes sense alone.
- Keep a page's sentences in its data file, not in its JSX, so the published [content file](ARCHITECTURE.md#the-content-file) can use them. When a page gains text, add it to `SECTION_LINES` too.
- Suggested questions, their answers and tours go in `guideAnswers.ts`. Say only what a page says; a test checks the figures. An address goes in `guideLinks.ts` only once a page links to it.
- Render reply text with `GuideText`, which only makes React elements. Never inject it as HTML. An address from a reply goes through `getAllowedUrl`.
- Load `guideApi.ts` with `import()`, so visitors who never ask don't download it.
- Do not move keyboard focus into a window the guide opens. The visitor is usually still typing; announce the change through the conversation's live region instead.

### Scroll Containers in App Windows

`WindowRenderer` renders window content inside a `position: relative; overflow: auto`
div. A page that manages its own scrolling must make that scroll container
`position: relative`, or any absolutely positioned descendant inside it — including
Tailwind's **`sr-only`, which is `position: absolute`** — resolves against the window
content div instead. Such an element escapes the page's scroll clip, is laid out at
its in-flow position deep inside the scrolled content, and inflates the window
content div's scroll height, producing a **second scrollbar** on the window itself.

The symptom is two scrollbars where the outer one scrolls the whole app chrome
(toolbar, sidebar) by the offset of the stray element. `overflow: hidden` on an
intermediate ancestor does **not** fix it — an absolutely positioned box is only
clipped by an ancestor that is also its containing block. Add `relative` to the
scrolling element.

To audit, open a window and confirm exactly one element satisfies
`overflowY in (auto, scroll) && scrollHeight > clientHeight`.

### Screenshots

Use `WindowContent/Screenshot.tsx` for every screenshot in a window. It takes the real pixel `width` and `height`, an `alt`, and a caption. Say in the caption when an image is a design study or a prototype.

- The enlarged view is portalled to the `[data-app-window]` element with `absolute inset-0`. That element is positioned and never scrolls, so the overlay always covers exactly the window. Rendering it inside the scroll container would stretch it over the whole page.
- Escape, the close button, or a click on the backdrop closes it and returns focus to the thumbnail. Clicking the image zooms.

### Wallpaper Patterns

- `WallpaperProvider` owns selected wallpaper and transient per-wallpaper settings. Do not persist wallpaper selection or custom colors unless a future task explicitly changes that product behavior.
- Keep customizable wallpaper settings typed per theme instead of sharing one palette object across unrelated renderers.
- Menu bar wallpaper controls stay inside the existing wallpaper dropdown and should render only for the active customizable theme. Prefer compact swatches and native color inputs for color values; use sliders only for numeric wallpaper settings.
- Keep wallpaper renderers isolated by theme so canvas, WebGL, and CSS-gradient code do not accumulate in one large branch.
- Canvas and WebGL wallpaper renderers must clean up requestAnimationFrame loops, resize listeners, shader/program resources, and any pointer listeners they create.
- Wallpaper animation must respect `prefers-reduced-motion`: throttle, pause, or simplify motion while preserving a recognizable static visual.

### Accessibility Patterns

- All interactive icon-only controls (dock buttons, traffic lights, theme toggle) must have `aria-label` describing their action.
- Purely decorative status icons in the menu bar (ControlCentre, Battery, Wi-Fi SVGs) must have `aria-hidden="true"`.
- Focus rings use `focus-visible:` variants only — not plain `focus:` — to avoid showing rings on mouse click.
  - Dock buttons and desktop shortcut buttons: `focus-visible:ring-2 focus-visible:ring-accent`.
  - Traffic light buttons: `focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white/70`.
  - MenuBar dropdown triggers: `focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-1`.
- App windows use `role="dialog" aria-label={title}` and are **not** `aria-modal`: several are open at once, and marking one modal hides the dock, menu bar, other windows, and the guide from screen readers.
- The green traffic light snap context menu uses `role="menu"` on the container and `role="menuitem"` on items. On open it auto-focuses the first enabled item and supports ArrowUp/ArrowDown navigation and Escape to close.

---

## Testing

- Run `npm run test` for code and content changes. Vitest covers plain logic; put a test beside its file as `<name>.test.ts`.
- Run `npm run lint` for code changes.
- Run `npm run build` for route, dependency, TypeScript, or production-sensitive changes.
- Use browser or Playwright screenshots for major desktop shell and responsive fallback changes when practical.

Full testing guide: [`TESTING.md`](TESTING.md)

---

## Never

- Never follow deprecated `styleguide.md` or `design-plan.md` guidance for new work.
- Never add a new styling framework without explicit approval.
- Never introduce backend, database, or auth complexity for static portfolio content without explicit approval.
- Never duplicate app metadata across desktop icons, dock items, menu labels, and routes.
- Never bulk-rewrite `docs/workboard.json`.
- Never reconstruct the `.glass-*` backdrop-filter stack inline in component files — always use the named utility class.
- Never let the guide open an external site, submit anything, or close a window without the visitor asking.
- Never use inline hex values for UI surface backgrounds or text colors in component files. Traffic light colors must use `bg-traffic-red`, `bg-traffic-yellow`, `bg-traffic-green`. SVG design-handoff artwork (icons) is exempt.

## Always

- Always read [`macos-redesign.md`](macos-redesign.md) before redesign implementation.
- Always treat `src/data/resume.json` as the CV source of truth. Edit it directly; do not hand-edit `public/cv.pdf`.
- Regenerate `public/cv.pdf` via `npm run export:cv` after CV content changes — or `npm run publish:resume` to regenerate **and** sync the resume to Waunder in one step (preferred when the resume content itself changed). If Next starts on a non-3000 port, pass `CV_EXPORT_ORIGIN=http://localhost:<port>` to the export command. The export script must use `/cv/print`, not `/cv?print=1`, because route handlers bypass the persistent desktop shell and produce parser-safe PDF text.
- After regenerating `public/cv.pdf`, verify text extraction with `pdftotext -layout public/cv.pdf -` when available. Empty output usually means the PDF was exported as an image and is not ATS-safe.
- Always keep `CLAUDE.md` as a symlink to root `AGENTS.md`.
- Always update [`INDEX.md`](INDEX.md) when docs change.
