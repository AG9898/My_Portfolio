# Architecture

Canonical source for runtime topology, component responsibilities, routing, and state boundaries. Detailed design direction lives in [`macos-redesign.md`](macos-redesign.md).

---

## Overview

This is a frontend-only Next.js 14 App Router portfolio. The root layout owns a persistent macOS-style desktop shell, while route pages provide app-window content for Home, Projects, About, Contact, and CV.

---

## System Topology

- **Frontend:** Next.js 14, React 18, TypeScript, Tailwind CSS.
- **Client interaction layer:** `framer-motion`, `react-rnd`, `next-themes`, Radix dropdown menus, `lucide-react`, canvas wallpaper using `simplex-noise`, optional WebGL2 wallpaper rendering, and a dependency-free React simulator for Cloo.
- **Static assets:** served from `public/`, including `cv.pdf` (generated artifact for CV download).
- **Static data:** `src/data/resume.json` — JSON Resume v1 schema file; agent-editable source of truth for all CV content.
- **Backend/database/auth:** none. The approved guide calls the chat API hosted by Glass Atlas.

---

## Component Responsibilities

### App Router

- `src/app/layout.tsx` sets metadata and the three inline scripts (the guide's handoff code, and two for the view), and mounts `components/View/SiteShell.tsx`, which holds the providers, the shared wallpaper, both views and the guide.
  - `html` element carries `suppressHydrationWarning` (required by `next-themes`).
  - `ThemeProvider` uses `attribute="data-theme"` to match the CSS selector `[data-theme="light"]` in `globals.css`; `defaultTheme="dark"`, `enableSystem={false}`.
  - `WindowManagerProvider` wraps both views, so windows are still open after a visit to the page. It follows the address only while the desktop shows, and changes the address only when a different window comes forward.
  - The desktop is unmounted while the page shows, and never shows below the `md` breakpoint.
  - `#desktop-root` div is `position: fixed; inset: 0; overflow: hidden`. The wallpaper sits behind it, outside the view, because the page uses it too.
  - Font is set via inline `style` on `body` using the macOS system font stack (`-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', sans-serif`); no Google Fonts import.
  - Inside `#desktop-root`, from back to front: `<DesktopSurface />` (`z-index: 5`, empty-desktop interaction layer for marquee select + context menu), `<MenuBar />` (`z-50`, `h-7`), `<DesktopShortcuts />` (`z-10`, top: 48px), a desktop-sized `[data-desktop-layer="windows"]` wrapper containing `<WindowRenderer />` (window z-index 21+), `<Dock />` (`z-40`, `bottom-3`), and `<DesktopMenuLayer />` (renders the active context menu at `z-index: 10000` and the Get Info panel at `z-index: 9000`). The shell content is wrapped in `<DesktopProvider>` (inside `WallpaperProvider`) which owns icon selection, context-menu, and Get Info state.
  - `<WindowRenderer />` takes no children — it resolves content from the `WINDOW_CONTENT` registry internally.
- App window content is decoupled from Next.js routing. `WindowRenderer` imports every page component directly and maps them to their `AppId` in a static `WINDOW_CONTENT` registry. Each open window always mounts its own component instance, so multiple windows are simultaneously visible regardless of which window has focus.
- Route changes dispatch `syncRoute` so direct browser entry to `/`, `/projects`, `/about`, `/contact`, `/cv`, `/glass-atlas`, `/weather`, `/waypoint`, `/pigeoncoop`, `/buddy`, `/bfr`, or `/cloo` opens and focuses the matching app window without unmounting wallpaper, menu bar, dock, desktop icons, or other open windows.

### Desktop Shell

- Owns the desktop icon column, menu bar, and dock.
- There is no boot or loading screen: it is on screen from the first paint, and the window for the address opens once React is ready.
- Does not own per-window content state beyond shell-level navigation affordances.

#### MenuBar (`src/app/components/MenuBar/MenuBar.tsx`)

- Static 28px bar using `.glass-menubar` with `borderBottom: 1px solid rgba(255,255,255,0.08)`.
- Left: portfolio logo Radix dropdown → focused-app name Radix dropdown (updates live as window focus changes, falls back to "Finder") → app-specific Radix dropdowns (File / Edit / View / Window / Help).
- Right: Desktop / Page switch → theme toggle button → Control Centre SVG → Battery visual (24×12px rect, 78% fill, decorative) → Wi-Fi SVG → date (from 900px) → live clock.
- Includes a right-side icon button that toggles the `next-themes` theme between dark and light.
- Includes a wallpaper picker in the right-side status cluster. The picker selects the active wallpaper theme and exposes compact color controls only for the active customizable theme inline inside the existing dropdown; it does not open a separate settings window.
- Dropdown menus are implemented in `src/app/components/MenuBar/MenuDropdown.tsx` using `@radix-ui/react-dropdown-menu`. Popovers use `.glass-chrome` styling and Radix animation state attributes for open/close transitions. Menus are keyboard accessible (arrow keys, Enter, Escape).
- Clock uses `useState<Date | null>(null)` initialised null on the server; `useEffect` populates it on the client and starts a 1000ms interval. Date and time strings are only rendered once non-null, eliminating SSR/client hydration mismatch. Requires `"use client"` directive.

#### Wallpaper (`src/app/components/Desktop/Wallpaper.tsx`)

- Renders the active full-viewport desktop wallpaper behind the shell chrome.
- Routes the selected wallpaper type to focused renderer components such as `FlowField`, `TahoeDawn`, `SpookySmoke`, and `GradientDots`.
- Keeps `.wallpaper-fallback` underneath animated/canvas renderers so SSR, no-JS, and unsupported-renderer states never show a blank desktop.
- Canvas and WebGL renderers own their own RAF loops, resize listeners, DPR caps, first-frame readiness state, and cleanup.
- `spooky-smoke` is a WebGL2 shader wallpaper adapted from the 21st.dev Spooky Smoke Animation source. It uses a smoke color uniform controlled by `WallpaperProvider` and falls back gracefully if WebGL2 is unavailable.
- `gradient-dots` is exposed as Cyber Grid in the UI and renders a Three.js fragment shader adapted from the provided grid reference. It keeps transient background, grid-line, and pulse/glow colors, and uses a toned-down cursor warp so interaction feels smooth without bending the whole desktop.

#### WallpaperProvider (`src/app/components/Desktop/WallpaperProvider.tsx`)

- Owns the selected wallpaper type and transient per-wallpaper settings.
- Exposes setters for the active wallpaper and the active theme's color settings to `Wallpaper`, `MenuBar`, and the page view.
- Does not persist wallpaper selection or custom colors to `localStorage`, `sessionStorage`, URL state, or cookies; selections reset on a full reload.
- Keeps each wallpaper's settings independent. For example, flow field background and line colors do not share state with Tahoe Dawn gradient colors, smoke color, or cyber grid colors.
- Supported wallpaper ids are `flow-field`, `tahoe-dawn`, `spooky-smoke`, and `gradient-dots`. Customizable settings are currently `flowFieldSettings.backgroundColor` and `lineColor`; `tahoeDawnSettings.backgroundColor`, `dawnColor`, and `glowColor`; `spookySmokeSettings.smokeColor`; and `gradientDotsSettings.backgroundColor`, `dotColor` for grid lines, and `rippleColor` for pulse/glow.

#### Dock (`src/app/components/Dock/Dock.tsx`)

- Static bottom dock using `.glass-dock`, absolutely positioned at `bottom-3`, centered horizontally.
- Dock border: `1px solid rgba(255,255,255,0.22)`. Dock shadow: inset top/bottom highlights + `0 30px 80px rgba(0,0,0,0.5)`.
- Dock padding: `8px 12px`, border radius: `22px`. Icon base size: `56px`.
- Renders one button per app from `APPS` filtered to `showInDock !== false` — the five core apps (Home, Projects, About, Contact, CV) plus Cloo as the sixth item. Project-specific apps normally set `showInDock: false` and appear only in `DesktopShortcuts`; Cloo is the deliberate exception. Artwork comes from the shared `AppIcon`.
- Clicking a dock icon dispatches the `open` action; if the app is already open, focuses and restores it without duplicating.
- Magnification uses a cosine-falloff algorithm: 100px radius, 56px base, 86px max, -8px lift at peak. Implemented with `framer-motion` `useTransform`/`useSpring` reading a `useMotionValue` tracking `clientX`.
- Spring config: `{ stiffness: 600, damping: 35, duration: 0.22 }`.
- Tooltip labels appear above icons when pointer is within 30px; uses `useSpring` on `tooltipOpacity`.
- A 4×4px dot appears below each icon while the app has a window open, also a minimized one.
- **Minimized windows.** One whose app has no Dock icon waits at the end past a line, as a small window with the app's icon, or as the phone's thumbnail. They stand in the order they were minimized, and a click brings one back. A window of an app with a Dock icon comes back through that icon.
- `--dock-width` on the root element gives the Dock's width at rest. The guide's pane uses it to move above a Dock that would run into it.
- Requires `"use client"` directive.

#### Desktop Shortcuts (`src/app/components/Desktop/DesktopShortcuts.tsx`)

- 88px-wide left sidebar column, positioned `left: 16px; top: 48px` (clears menu bar).
- Renders one shortcut item for every `APPS` entry with `showInDock === false` — six project apps (Glass Atlas, Weather & Wellness, Waypoint, PigeonCoop, buddy, BFR). Core Home, Projects, About, Contact, and CV apps remain Dock-only.
- Each shortcut shows its icon at 50px in a 56×56px slot. `AppIcon` (`src/app/components/AppIcon.tsx`) maps every `AppId` to its artwork in `public/app-icons/` and is the only source of app icons: desktop, Dock, Get Info (through `ShortcutFileIcon`), Home, Projects, and project headers.
- File labels are mapped via the `ICON_LABELS` record (`"glass_atlas/"`, `"weather.dash"`, `"waypoint.trip"`, `"pigeoncoop.app"`, `"buddy.cli"`, and `"bfr.game"`); route/id come from `APPS`.
- Single click: selected state — `rgba(10,132,255,0.28)` background + `1px solid rgba(10,132,255,0.55)` border; label becomes `rgba(10,132,255,0.95)` pill.
- Double click: dispatches `open` action to the window manager; focuses and restores the window if already open.
- Right click: selects the icon and opens a context menu (`Open`, `Get Info`).
- Requires `"use client"` directive. Selection is multi-select and lives in `DesktopProvider` (`Set<AppId>`), shared with `DesktopSurface` (marquee). Each item carries `data-desktop-icon` + `data-app-id` so the marquee can hit-test it. `ShortcutFileIcon` and `ICON_LABELS` are exported for reuse by the Get Info panel.

#### Desktop interaction layer (`DesktopProvider`, `DesktopSurface`, `ContextMenu`, `GetInfoPanel`, `DesktopMenuLayer`)

- `DesktopProvider` (`src/app/components/Desktop/DesktopProvider.tsx`): context holding icon selection, the open context menu (`{x, y, items}`), and the open Get Info app id. Wraps the shell inside `WallpaperProvider`.
- `DesktopSurface` (`DesktopSurface.tsx`): transparent `position: fixed; inset: 0; z-index: 5` layer that only handles events whose target is the surface itself (empty desktop). Click-hold drag draws a marquee and live-selects icons via `getBoundingClientRect` hit-testing against `[data-desktop-icon]`; a plain click clears selection. Right click opens the desktop context menu (Change Wallpaper — cycles `flow-field → tahoe-dawn → spooky-smoke → gradient-dots` via `WallpaperProvider`; light/dark toggle via `next-themes`; Open Projects/About/CV).
- `ContextMenu` (`ContextMenu.tsx`): reusable glass menu rendered at the cursor, flips at viewport edges, dismisses on outside click / Escape / scroll / resize / blur. Mirrors the `WindowChrome` snap dropdown styling.
- `GetInfoPanel` (`GetInfoPanel.tsx`): draggable (`react-rnd`, resize disabled) macOS-style inspector. Content per icon comes from `desktopInfo.ts` (`DESKTOP_INFO`), including a playful "Comments" easter egg. Carries `data-info-panel`.
- `DesktopMenuLayer` (`DesktopMenuLayer.tsx`): mounted last in the shell; renders the active `ContextMenu` and `GetInfoPanel` from provider state above all other layers.

#### App Metadata (`src/app/components/appMetadata.ts`)

- Shared registry of all portfolio apps: Home, Projects, About, Contact, CV, Glass Atlas, Weather & Wellness, Waypoint, PigeonCoop, buddy, BFR, and Cloo.
- Exports `AppId` union type, `AppSize` and `AppPosition` helper types, `AppMetadata` interface (id, route, label, title, icon, defaultSize, defaultPosition, showInDock), and `APPS` array.
- `AppId` is `"home" | "projects" | "about" | "contact" | "cv" | "glass-atlas" | "weather" | "waypoint" | "pigeoncoop" | "buddy" | "bfr" | "cloo"`.
- `AppMetadata.route` is a string literal union covering `/`, `/projects`, `/about`, `/contact`, `/cv`, `/glass-atlas`, `/weather`, `/waypoint`, `/pigeoncoop`, `/buddy`, `/bfr`, `/cloo`.
- `defaultSize` provides the window's initial `{width, height}` in pixels; runtime open paths center the window in the desktop safe area with `getOpeningGeometry()`. An app with `fitsWidth` (Waypoint) opens narrower on a narrow screen, so the button at the right of its toolbar is never cut off. `defaultPosition` remains a fallback for non-browser contexts.
- `title` is the full window title bar string; `label` is the short dock/shortcut label.
- `showInDock?: boolean` — when explicitly `false`, the app appears in `DesktopShortcuts` only and is excluded from the Dock. When omitted or `true`, the app appears in the Dock and not in `DesktopShortcuts`. The five core apps (Home, Projects, About, Contact, CV) and Cloo omit this field; Glass Atlas, Weather, Waypoint, PigeonCoop, buddy, and BFR set it to `false`. Cloo is the first project-showcase exception promoted into the Dock.
- `COMPANIONS` lists second windows that belong to an app; today that is only `waypoint-phone`. `WindowId` is an `AppId` or a companion's id, and `getWindowApp()` gives the app a window belongs to. A companion has no icon, route, project or place on the page of its own.
- No state, no hooks, no reducer logic — pure static metadata consumed by the window manager and shell components.

### Window Manager

- Owns open window records, focused app, z-index order, geometry, minimized/maximized/snapped state, and restore geometry.
- Enforces one window per app/route, plus any companion window the app has.
- Handles open, focus, close, minimize, restore, maximize, snap, drag, and resize actions deterministically.

#### Window State Reducer (`src/app/components/WindowManager/windowReducer.ts`)

- Pure TypeScript module — no React hooks or side effects. Wired into `useReducer` by the WindowManagerProvider.
- **`WindowState`**: `openWindows: WindowEntry[]`, `focusedId: WindowId | null`, `zIndexMap: Partial<Record<WindowId, number>>`.
- **`WindowEntry`**: `id`, `route`, `geometry` (`x, y, width, height`), `restoreGeometry`, `minimized`, `maximized`, `snapped: "none" | "left" | "right"`.
- **`WindowAction`** union: `open`, `focus`, `close`, `minimize`, `putBack`, `restore`, `maximize`, `snapLeft`, `snapRight`, `drag`, `resize`, `syncRoute`.
- `open` action: if the app is already in `openWindows`, it focuses and unminimizes that entry without duplicating. Otherwise appends a new `WindowEntry` using `defaultSize`/`defaultPosition` from the caller.
- `syncRoute` action: maps the current pathname to the `APPS` registry, then opens/focuses/restores the matching app window at the size and position the provider passes, or its default metadata. Existing windows are updated in place, so hydration and route changes do not create duplicates. Returns state unchanged if the focused window is already at that address, which a companion shares with its app, preventing spurious z-index increments on URL-push feedback cycles.
- `close` and `minimize` actions: take `ids`, so several windows go in one change and the address changes once. Focus stays where it is if that window remains. Otherwise the reducer selects the next highest z-index **visible (non-minimized)** open window as `focusedId`, or null if none remain. Minimized windows are excluded from this selection to avoid `focusedId` pointing at a non-rendered window.
- `putBack` action: takes window entries from back to front and brings back the closed and minimized ones as they were. One that is on screen again keeps its place and only comes forward. Order is kept.
- `maximize` action: saves current geometry to `restoreGeometry` and sets `geometry` to a zero-size sentinel — the WindowRenderer fills the desktop area using viewport dimensions. Toggling maximize again calls `restore`.
- `snapLeft`/`snapRight` actions: accept `desktopWidth`/`desktopHeight` from the caller and compute exact half-screen geometry.
- `drag`/`resize` actions: update geometry and `restoreGeometry` together; clear snapped and maximized flags.
- z-index is a monotonically incrementing counter (`nextZ = max(zIndexMap values) + 1`); every focus/open/snap/maximize/restore increments it.

#### WindowManagerProvider (`src/app/components/WindowManager/WindowManagerProvider.tsx`)

- `"use client"` component that wraps the app tree via `WindowManagerContext`.
- Owns the single `useReducer(windowReducer, initialWindowState)` call; provides `{ state, dispatch, exitModes }` via context.
- `dispatch` is the only way to change windows. For `close` and `minimize` it first sets `exitModes` with `flushSync`, because `AnimatePresence` doesn't draw a leaving window with new props. So the buttons, the menus and the guide all move a window alike. It also keeps how far a minimized window was scrolled (`windowScroll.ts`), and `WindowRenderer` puts that back.
- Observes the current pathname and dispatches `syncRoute` so direct browser entry opens the corresponding app window.
- Observes `focusedId` and the focused window route, then calls `router.push(route)` when the focused window changes and the browser URL is stale. If every window is minimized, the current URL is left unchanged.
- When the last window closes, the address becomes `/`. That is also Home's address, so the entry in the browser's history is marked with `emptyDesktop`, and a reload there opens nothing. Opening Home removes the mark.
- `useWindowManager()` hook returns context value; throws if called outside the provider.
- Mounted in `layout.tsx` wrapping the desktop root so all shell components (Dock, DesktopShortcuts, MenuBar) and window components share one state instance.
- Focus-driven URL sync uses `router.push(route, { scroll: false })` so opening, focusing, closing, and restoring windows does not trigger browser or App Router scroll restoration jumps inside the fixed desktop shell. Offline it uses `history.pushState` instead, because a route that can't be fetched makes the router leave the site.
- Dock opens, desktop shortcut opens, and direct route entry pass centered default positions into the reducer so new windows appear centered by default.

#### WindowRenderer (`src/app/components/WindowManager/WindowRenderer.tsx`)

- `"use client"` component that reads `state.openWindows` from `useWindowManager()` and renders one `AppWindow` shell per entry.
- Accepts no children prop. A static `WINDOW_CONTENT: Record<AppId, React.ComponentType>` maps every `AppId` to its page component. Each `AppWindow` always renders `<WindowContent />` for its id — content is never conditionally suppressed based on focus state.
- Skips rendering for minimized windows (returns null).
- Uses `react-rnd` (`<Rnd>`) for drag and resize; `onDragStop` dispatches `drag` action, `onResizeStop` dispatches `resize` action.
- The layout wrapper around `WindowRenderer` must remain `position:absolute; inset:0` because `react-rnd` uses `bounds="parent"` for draggable window limits.
- Clicking any part of a window dispatches a `focus` action via `onMouseDown`.
- z-index: each window's `zIndexMap[id]` value is added to `WINDOW_Z_BASE = 20`. That counter only ever grows, so the `windows` layer carries its own `z-20` stacking context. Without it, windows rise above the dock (z-40) and menu bar (z-50) after a few dozen clicks.
- Maximized windows bypass `react-rnd` and render as a `position: fixed` div filling the desktop area (top: 28px, bottom: 80px). While the guide's pane is open they stop at it, through `--maximized-right` and `--maximized-bottom` in `globals.css`.
- Each window is wrapped in a `framer-motion` `motion.div` inside `AnimatePresence`; open/restore use a macOS-style source animation from the matching dock icon or desktop shortcut, close uses a quick 150ms ease-out exit, and minimize uses a classic `genie`-style non-uniform scale/travel animation into the matching icon. `prefers-reduced-motion` collapses all exit/enter to a plain opacity transition.
- Dock buttons and desktop shortcuts expose `data-window-animation-target` attributes so `WindowRenderer` can resolve the correct icon rectangle at animation time. Dock targets are preferred when present. For apps excluded from the Dock, a window opens from its desktop shortcut and minimizes to the end of the Dock, where its thumbnail appears.
- Window drag handle is scoped to the `.window-drag-handle` title bar class, not the reusable `.glass-chrome` material class. Toolbar chrome can use `.glass-chrome` without becoming a drag surface.
- `exitModes` from the provider says whether the windows that left last were closed or minimized, which picks the exit movement.

### App Windows

- Render macOS-style chrome, traffic lights, optional toolbar, and the route app content.
- Use `react-rnd` for drag and resize behavior.
- Use `framer-motion` for opening, closing, minimizing, restoring, and inner page transitions.

#### App window routes (project showcases and About)

Project windows and About share a small kit in `src/app/components/WindowContent/`. Each page owns its active section (`useState` plus `useWindowSection` from `View/SiteNavigator`) and passes it to `AppFrame`.

| File | Responsibility |
|---|---|
| `AppFrame.tsx` | Toolbar with the section tabs and one main action, the `win` container, and the window's only scroll container. Tabs become a pop-up menu when the window is too narrow for them |
| `SectionNav.tsx` | `SourceList` sidebar (from 720px) and `SectionMenu` pop-up, used by Projects and CV |
| `parts.tsx` | `AppHeader`, `GROUP`, `PageTitle`, `Section`, `Facts`, `Disclosure`, `Route`, `StackList`, `LinkRows`, `CommandLine`, `CopyButton`, button styles |
| `Screenshot.tsx` | Thumbnail that opens to fill its own window |

`useOpenApp` (`WindowManager/useOpenApp.ts`) opens another app from inside its contents: a window on the desktop, a scroll on the page. Page content and typed data sit beside each page (`bfrData.ts`, `weatherData.ts`, `waypointData.ts`, `pigeonData.ts`, `glassAtlasData.ts`, `buddyData.ts`, `clooData.ts`, `projectsData.ts`). Section ids are a contract with `guideRegistry.ts`; change a label in both places. Words and figures used by both views live in these data files, never in a page or a section.

Each project opens with something of its own to use:

- **`/bfr`**: Overview, Battle, Activity, Scaling, How it's built, Links. `ServicesDiagram` draws the browser, Cloudflare and Supabase and what travels between them; a part or an arrow can be selected, and all the explanations are listed when scripts are off. It uses public names only: no Worker names, preview addresses, function names or cheat detection. `ActivityChart` draws two weeks of BFR's public daily totals (`https://data.rebornbf.com/v1/stats/`), copied in with their date and never fetched live. Scaling keeps the first month as a snapshot dated 22 October 2026, and `BFR_CHANGES` is one dated list of what changed since launch. `MainChanges` shows the few marked `isMain`, `ChangeList` shows them all, and `HostingUsage` draws a month's use against the plan. A result carries a `basis` (measured, estimate or target), left out only where the result isn't a figure: a number that was estimated or aimed for is never shown as measured. `ReplayDemo` is a small seeded model of the server's reward check. `GameplayVideo` plays the clip in `public/bfr/`, which Aden approved on 23 December 2026. It is the only game art shown. The still comes first, and nothing plays or downloads until a visitor asks.
- **`/weather`**: Overview, Try a task, How a study runs, How it's built, Links. `DigitSpan` is a four-trial sample of the backwards digit span; it stores and sends nothing. Three labs use the platform. `LabList` shows `WEATHER_LABS` as rows, in both views: UBC, Yonsei, and the Interhemispheric Transfer Time (IHTT) lab, whose university and participant numbers haven't been confirmed and stay out. The misokinesia count is the study's total across UBC and Yonsei, never one lab's own, and counts from different studies are never added together. `LabClocks` (Vancouver and Seoul) appears only in the page's opening. Screenshots keep their covered values. Live at `https://ubcpsych.com`.
- **`/waypoint`**: Overview, What's in it, Design, How it's built, with the phone in a window of its own. See "Waypoint's phone" below.
- **`/pigeoncoop`**: Overview, Inspector, Features, How it's built, Links. The project is meant to be a game-like workspace for coding agents, which isn't built yet. Lead with that purpose, then say what works today: the session recorder (its DEC-014 and DEC-017). `SessionReplay` is a made-up session that can be scrubbed, labelled as such. `RecordInspector` shows sample records under the project's own field names. Features separates what works in the source from what is planned. The three images in `public/PigeonCoop/` named `*-study.png` and `*-prototype.png` come from the project's repository and must keep their "design study" and "prototype" captions.
- **`/cloo`**: see below.
- **`/glass-atlas`**: Live site (a full-size frame), About, Note map, How it's built, Links. `NoteMap` draws the published notes and their links, copied from `/api/note-graph` with the date. `EvidenceGate` shows what the chat does when the notes do or don't cover a question. The site only allows framing from this portfolio's own domains, so the frame is blocked on localhost.
- **`/buddy`**: Overview, Features, How it's built, Install. The pet stands on a terminal demo; buttons play each agent event, and it can be swapped or resized. `PetSprite` reads `spritesheet.webp` (ragdoll) or `penguin.webp` from `public/buddy/`, both 8 columns by 9 rows.
- **`/about`**: About Aden, My Path, How I Work, Interface Craft, What I Value. My Path renders work and education from `resume.json`.
- **`/`**: who Aden is, the seven projects, and skills from `resume.json`. **`/projects`**: a Finder with working search, views, and categories. **`/contact`**: a compose sheet whose Send is a `mailto:` link; nothing is stored or sent by the page.
- Content is typed data in the repo. No backend, no CMS.

#### Waypoint's phone (`/waypoint`)

Waypoint is a private app. The portfolio frames a separate demo of it with a made-up trip, and never links to the real app or its repository.

| File | Responsibility |
|---|---|
| `PhoneBody.tsx` | The phone, drawn in SVG around a 393 by 852 screen: body, camera cut-out and home bar. No maker's logo or name |
| `WaypointPhone.tsx` | The picture, the demo in its frame, and its buttons. Used by the window (`layout="window"`) and the page (`layout="sheet"`) |
| `WaypointPhoneWindow.tsx` | The phone's own window: focus coming back, and presses inside the frame |
| `phoneRequest.ts` | Opening the phone from another window, on a screen or theme if asked |
| `PhoneThumbnail.tsx` | The phone in the Dock while minimized |
| `ThemeRow.tsx` | One screen in all four themes. In the window each opens the phone on that theme |
| `waypointData.ts` | Every word, the demo's address, its screens and themes |

- **Address.** `NEXT_PUBLIC_WAYPOINT_DEMO_URL`, or `http://localhost:3130` in development. With none, the phone steps through the pictures in `public/waypoint/` and nothing offers to start.
- **Nothing loads first.** The frame is only added after "Try it" on the page, or "Open the phone" in the window. Without an address that button says "See the screens". No preconnect, prefetch or hidden frame may be added for it.
- **States.** `still`, `loading`, `running`, `failed`. A frame on another address can't be asked whether it worked, and an error page counts as loaded, so the demo reports itself: `postMessage({ source: "waypoint", path, theme })` when it is ready and after each move. Only messages from the demo's own origin and frame are read. Without a report the phone goes back to the picture, 8 seconds after the frame loads or 20 seconds after starting.
- **Links.** `?frame=1` tells the demo it is inside the phone, and `?theme=` picks a theme. A button replaces the frame instead of changing its address, which would add to the browser's Back.
- **Frame permissions.** `sandbox` allows scripts, its own origin, forms and new tabs. It can't move this page. The demo decides who may frame it.
- **Keyboard.** Starting it from the phone moves focus into the frame once it is ready. "Skip past the app" comes before it, and the buttons after.
- **On a phone,** "Try it" opens the demo in a new tab at full size, without `?frame=1`.
- **Two windows.** `/waypoint` opens a normal 900 by 600 window to read. Its button opens the phone as a companion window, which starts the app by itself. `useOpenCompanion` puts the phone to the right of the reading, or the left, or moves the reading over to make room. Where both can't fit (below about 1280px) it opens in front, at the right. A second press brings the same phone forward.
- **Closing and minimizing.** Each window does this on its own. Closing the phone stops the app. A minimized phone stays mounted and `inert`, so the app carries on, and it waits at the end of the Dock past a line, as other minimized windows do. While open it has no Dock mark. Focus goes into the phone when it opens and back to its button when it closes.
- **The assistant** opens both windows when the answer points at the `phone` spot, and closes both when asked to close Waypoint.
- **Changing view** with the phone open goes to the Waypoint sheet. Coming back finds both windows in place, with the app started again.

Pictures are `<screen>-<theme>.webp`, 786 by 1704, taken from the demo with `?frame=1`. Retake all sixteen when its look changes.

#### Cloo showcase (`/cloo`)

- Cloo opens on Workspace, a custom React simulation of the product's multipane workspace. Overview,
  Features, How it's built, and Status are ordinary sections beside it, for visitors who do not use
  terminal commands. The simulator stays mounted while they are open, so it keeps its state. `AttentionDemo` in Features models the attention queue.
- `src/app/cloo/clooData.ts` is the typed, UI-free source for project facts, command responses,
  release status, and links. `page.tsx` and `ClooWorkspaceSimulator.tsx` consume it without adding
  independent project claims.
- Simulator state is local and deterministic: tabs, a bounded pane layout, focus, zoom, transcript
  history, prefix state, and detached state. It never opens a PTY, WebSocket, backend route, or
  executable shell.
- A native input owns ordinary command editing only while focused. A scoped `C-b` prefix handler
  implements a truthful subset of Cloo's real keymap; every action also has a button equivalent.
- Simulator controls are disabled below the desktop breakpoint. Crossing below `md` blurs a focused
  simulator descendant so it cannot take keys while the page view replaces it.
- The product surface uses named Cloo Storm tokens and remains dark while the outer macOS window
  chrome continues to follow the portfolio theme.
- The route is registered as a Dock app with a `900x600` default window and wired into
  `WINDOW_CONTENT`, `AppIcon`, and the Projects window. It is the sixth Dock item and does not
  receive a desktop shortcut or Get Info entry.
- Full behavior and truthfulness requirements are canonical in [`CLOO.md`](CLOO.md).

#### CV window (`/cv`)

- `ResumeRenderer` (`src/app/components/CV/ResumeRenderer.tsx`) reads `src/data/resume.json` via a static import and renders all resume sections as styled HTML inside the window.
- Around the document: a sidebar of sections that follows the scroll position (a pop-up menu in narrow windows), working zoom from 100% to 200%, and Open PDF and Download at the top right. The résumé itself is not restyled.
- `/cv/print` is a route handler that returns standalone, parser-safe resume HTML for PDF export. It intentionally bypasses the persistent desktop shell so exported PDFs contain selectable text instead of a rendered desktop screenshot.
- `public/cv.pdf` is a generated artifact used exclusively for the download and open-in-tab buttons. It is not kept in sync automatically — run `npm run export:cv` to regenerate it after editing `resume.json` (or `npm run publish:resume` to regenerate **and** push the resume to the downstream Waunder app — see *Resume Sync to Waunder* below).
- Media assets (screenshots and generated diagrams) live under a project-specific folder in `public/` and render within Overview, Features, or How it's built through `Screenshot`.

### Two Views

Every address can show the desktop or the page. Rationale: RESOLVED-09.

| File | Responsibility |
|---|---|
| `View/viewScript.ts` | Two inline scripts: one sets `html[data-view]` before the first paint, from the address, the width and what is remembered; one starts `/bfr` at BFR on the page |
| `View/Entrance.tsx` | What a first visitor is asked, see "The Entrance" |
| `View/viewState.ts` | Reads, changes and remembers the view. `useView()` is null on the server and while hydrating, when both views are in the markup |
| `View/SiteNavigator.tsx` | `switchView`, `openWindow`, Back and Forward, crossing the `md` width, and `useWindowSection`, through which windows report and accept a section |
| `View/viewTransition.ts` | The window opens out into the page, or the page folds into the window. Skipped with reduced motion. Also how each view opens from the entrance |
| `Page/pagePlaces.ts` | Where each registry section lives on the page. A section missing here is a type error |
| `Page/pageScroll.ts` | Scrolls to a place, opening folds, and says which place is being read. While a sheet's top is on screen, that is the sheet and not a part of it |
| `Page/PageView.tsx`, `Page/Opening.tsx`, `Page/sections/` | The page. One file per section, each arranging its own sheet |
| `Page/Sheet.tsx` | The bounded sheet and what goes in it: account, facts, the interactive piece, folds |
| `Page/pageParts.tsx` | The page's margins, buttons and links |

- **Which view shows.** The page below `md`, at `/page`, at any address with a `#`, or when it is remembered. At `/` with nothing remembered, the entrance. Otherwise the desktop.
- **Addresses.** The page lives at `/page#<place>`; the hash follows the reader. `/bfr` and the rest still open windows on the desktop and scroll the page.
- **Without scripts** `data-view` is missing and CSS shows the page. Controls that need scripts carry `data-needs-scripts` and are hidden.
- **Previews.** `siteMetadata.ts` builds titles and descriptions from the project data; each project has a small `layout.tsx` for its own. All addresses share one canonical URL, because they serve the same document.
- **One server document, two views.** Both are rendered on the server and the unused one is dropped after hydration, so avoid ids in shared demos: they would appear twice.

#### The Entrance

On a computer, a first visit to `/` asks where to start: Desktop, Page, or Blog, which is Glass Atlas. Rationale: RESOLVED-13.

- **When.** Only at `/`, from `md` up, with nothing remembered. Never at another address, with a `#`, on a phone, without scripts, or with a code from Glass Atlas, which `HANDOFF_SCRIPT` has already put in `window.guideHandoff`.
- **A third value of `data-view`.** `VIEW_SCRIPT` sets `entrance` before the first paint, and CSS hides both views and the assistant's button. After hydration neither view is mounted, so there is nothing behind it to reach or to run. `useView()` can return `"entrance"`, and `getView()` never does.
- **What is remembered.** `localStorage`, `portfolio-view`, as `desktop 1767100000000`: the choice and its time. It counts for 30 days. The switch in either bar, and Back across a switch, write it again. The blog writes nothing.
  - `VIEW_SCRIPT` is the only reader. A value without a time is from before the entrance, was chosen with the switch, and gets today's date. Anything else is ignored.
  - With storage blocked, the choice goes in the tab's `window.name`, which a reload keeps.
- **Choosing.** `enter()` in `SiteNavigator` mounts the view while the entrance is still there, inert, under `data-opening`. `playEntrance` draws the change, and then the entrance goes. The page takes the place of `/` in the history, so Back leaves the site as it would from the desktop.
- **Early presses.** The choice shows before React has loaded, so `VIEW_SCRIPT` keeps a press in `window.earlyChoice` until then.
- **The blog** is an ordinary link in the same tab. A press also clears the screen to the blog's background. `pageshow` undoes that, because Back can restore the page from memory as it was left, and so does a timer if the blog doesn't come.
- **Narrowed below `md`**, it becomes the page, and nothing is remembered.

### The Guide

An assistant that answers for Aden and operates the desktop. It is shown only when `NEXT_PUBLIC_GUIDE_API_URL` is set, and asks Glass Atlas at that address. [`guide-release.md`](guide-release.md) says how it goes live. The requests and the stream are specified in `docs/GUIDE_API.md` in the Glass Atlas repository. Rationale: RESOLVED-07, RESOLVED-08, RESOLVED-11 and RESOLVED-12.

| File in `src/app/components/Guide/` | What it holds |
|---|---|
| `GuideProvider.tsx` | The conversation, running actions, tours |
| `GuidePane.tsx`, `GuideReply.tsx`, `GuideText.tsx`, `guideStyles.ts` | The interface: the pane, a reply with its waiting dots, and drawing its text |
| `guideMarkdown.ts` | Reading the simple Markdown in replies, also half-written, and cutting it to what shows |
| `guidePacing.ts` | How much of an arriving answer to show, frame by frame. No React and no imports, so Glass Atlas can use the same file |
| `useFollowEnd.ts` | Keeping the end of the conversation in view |
| `guideApi.ts` | Asking, reading the stream, deleting, exchanging a code, getting one for the way back. Loaded with `import()` the first time it is needed |
| `guideConversation.ts` | Message types, and the token and conversation in session storage |
| `guideHandoff.ts` | Takes a code from Glass Atlas out of the address, and hands it over once |
| `guideReturn.ts` | Takes the conversation along to Glass Atlas: a press on a link there, and a question asked in its window |
| `guideFailures.ts` | Every way an answer can fail, and its words |
| `guideActions.ts`, `guideRegistry.ts` | Action types and validation; apps, sections and spots |
| `guideCommands.ts`, `useGuideCommands.ts` | What a command for the windows or the theme comes to, with its line; running it and bringing windows back |
| `guideAnswers.ts`, `guideLinks.ts` | Suggested questions and tours with their answers; the addresses that may be offered |
| `guidePlacement.ts`, `spotlight.ts` | Free area beside the pane, and tidying; scrolling and highlighting |
| `guideContent.ts`, `guideContentCheck.ts` | The published file, and what may not be in it |

```text
visitor's message + focused app/section
        │
        ▼
Glass Atlas chat API ──► reply text (streamed) + actions
        │
        ▼
parseGuideAction() ── unknown app or section? dropped, text still shown
        │
        ▼
runAction() ──► windowReducer (open / resize) ──► section request ──► spotlight
   or, for a command, planCommand() ──► windowReducer or theme ──► a line that says what happened
```

**Actions.** The complete set:

| Action | Fields | Effect | Runs by itself |
|---|---|---|---|
| `open` | `app`, `section?`, `spot?` | Opens or focuses the window, switches to the section, scrolls to the spot, and highlights it briefly | Yes, at most one per reply |
| `compare` | `left`, `right`, each `{ app, section? }` | Opens two windows side by side in the space beside the pane | Yes, at most one per reply |
| `view` | `view` (`desktop` or `page`), `app?`, `section?` | Switches view, landing on the given place, or the matching one | Only when the visitor asked for it, or as the first step of an answer that needs the other view |
| `close` | `app`, or `apps[]`, or `all: true` | Closes those windows | Only when the visitor asked for it |
| `minimize` | `apps[]` or `all: true` | Into the Dock | Only when the visitor asked for it |
| `maximize` | `app` | As the green button, clear of the pane | Only when the visitor asked for it |
| `arrange` | `layout: "tidy"` | Lays out the windows on screen | Only when the visitor asked for it |
| `theme` | `theme` (`light` or `dark`) | The site's own switch, in both views | Only when the visitor asked for it |
| `tour` | `steps[]` of `{ app, section?, spot?, say }` | Opens the first stop and shows Back, Next, and Stop | First stop only |
| `link` | `label`, `url`, in the stream's own `links` event | Shows a button under the reply | Never |

- **Registry.** One typed list of apps, sections, and spots is the source for the guide, the published content file, and validation on both sides. App ids come from `appMetadata.ts`; section ids are the ones the pages already use.
- **What is asked.** A suggested question or tour, pressed or typed in the same words, is answered from `guideAnswers.ts` at once and without a request. Everything else goes to the API.
- **Validation runs twice.** Glass Atlas checks actions before sending them, and the portfolio checks again before running them. Never pass an id from a reply into a selector, route, or URL without a registry lookup. `settleAction` then fits the action to where the visitor is: it won't switch a small screen to the desktop, and leaves a line saying so.
- **Commands** are `close`, `minimize`, `maximize`, `arrange` and `theme`. Glass Atlas can't see the windows, so the portfolio writes the line that says what happened, also when nothing was open.
  - They are refused with any other field, or when one of `apps` is unknown.
  - They come without words. `askGuide` holds one until the answer has ended and drops it if words came too, so no model's answer can close or move anything. `close` with one `app` is older and arrives with Glass Atlas's own "Closing BFR.", so there the portfolio can't tell. Glass Atlas sends it only when that was the whole request.
  - The line is plain text and is saved as text, so nothing can run again after a reload. "Reopen them" follows when several windows were closed, and "Bring it back" after minimizing. Each works once, and restores size, place, order, section and scroll. It lasts until the page is left.
  - Tidying leaves minimized windows in the Dock. Two go side by side, three and four in halves and quarters with the front one first. Five or more, or a small screen, and they overlap with every title bar showing. A companion window such as Waypoint's phone never gets bigger than its own size, and one or two others share the space it leaves.
  - In the page view and on a phone only `theme` does something. The others say that the page has no windows.
- **Section requests.** Pages own their active section. A page opts in with one hook that applies a requested section and otherwise leaves its state alone, so the window's own tabs keep working as before.
- **Page view (Phase 6).** Every app and section has a matching place on the page. In that view `open` scrolls there, unfolds it if needed and rings it, `compare` goes to the first place and offers the second as a button. The conversation sits above both views, so it survives a switch. `view` is refused with an explanation on screens too small for the desktop.
- **The CV scrolls.** Its sections are places in one document, so its page does the scrolling. `data-scrolls-to-sections` tells the spotlight not to put such a window back at the top.
- **Placement.** Windows opened by the guide are placed in the free area beside the pane. A window the visitor has already arranged is only moved if the pane would cover it.
- **Context.** Each message carries the view, whether a desktop is possible, and the focused app and section, so "what is this built with?" needs no project name. Glass Atlas knows only the questions it answered itself. A follow-up to a written answer is sent as it is, and the place that answer opened says what it is about.
- **Timing.** Actions are sent as soon as they are known, before the reply text finishes, so the window opens while the answer is being read. Glass Atlas saves an answer just after its end, so the next request waits for the stream to close.
- **Live text.** Answers arrive in lumps and are shown as an even flow of whole words.
  - The first word shows at once. After that, `createPacer()` goes at the slowest speed that still shows every lump within 400 ms of its arrival, and the rest within 250 ms once the answer is complete. Half a word waits 250 ms at most.
  - Nothing is held back with reduced motion, in a hidden tab, or after a failure. Written answers and saved messages never go through it.
  - Only what shows is paced. The message, the saved copy and the live region have the whole text. After Stop, `stoppedAt` marks how many characters had been seen, and only those show from then on.
  - `readReply(text, true)` reads an unfinished answer. Bold, italic and code go on to the end of what there is. A link, a table's heading and a line that is only marks wait until it is clear what they are. What shows is always the beginning of what will show, so nothing moves. Table columns have a set width for the same reason.
  - While an answer arrives, a frame draws its last block again and nothing else.
- **Following.** The conversation glides to its end as it grows. Any scroll up stops that, and coming back to the end resumes it. Asking something goes to the end.
- **Links.** Only addresses in `guideLinks.ts` or on `https://glassatlas.dev` become links, in the buttons and in the text. Anything else keeps its words. They open in a new tab, and an email address opens the mail app. One to Glass Atlas brings the conversation along, see "To Glass Atlas".
- **Conversation.** What the pane shows is kept in the tab's session storage with the token, so it survives a reload without a request. A message is dropped after 24 hours, as on Glass Atlas. Starting over deletes it there first, and if that fails nothing is cleared and the pane says so. With storage blocked, everything works until the page is left. A tour's Back and Next don't survive a reload.
- **Handoff.** `/<route>#handoff=<code>` opens that route with the pane open and the visitor's conversation from Glass Atlas in it. There is no entrance and no model request. `/<route>?handoff=<code>` works the same, but see below.
  - The tab's earlier guide messages stay above, then "Continued from Glass Atlas", then the conversation. The next question belongs to that one (RESOLVED-12). Questions wait while the code is exchanged, 10 seconds at most.
  - A message keeps the time it was sent on Glass Atlas, so this copy expires with the original.
  - Someone who goes back, asks more and comes again brings the earlier messages along too. `continueConversation()` moves the tab's own copy of those to their new place, so each shows once and keeps what only this tab knows, such as "Closed 4 windows".
    - The tab has its own time for what was asked in it. So a question is the same one if it was asked at the same time, or within five minutes with the same answer.
    - In another tab, "Asked here earlier" stands in for what a command did.
  - Focus moves to the pane, so the keyboard and a screen reader start at the conversation, unless the visitor has already pressed or clicked something or the page took longer than five seconds. Only the line about the conversation is announced, not all of it.
  - With a used or expired code, or no connection, the guide opens as usual with one line saying that the conversation couldn't be opened.
- **To Glass Atlas.** `bringConversation()` handles a press on a link to `https://glassatlas.dev` in a reply.
  - The new tab opens empty during the press, because a browser blocks one that opens after a wait. It is cut off from this tab (`opener`), and its copy of this tab's session storage, with the token, is cleared.
  - Then it gets `#handoff=<code>`, or the plain address if there is no code after two seconds. A link to the front page goes to `/ask`, where the conversation is. An answer that is being saved is waited for within that time, and one that is still arriving isn't.
  - On a phone, with a key held down, without a conversation on Glass Atlas or when the tab is blocked, the browser follows the plain link. Written answers never reach Glass Atlas, so they don't come along.
  - Only links in a reply do this. "Open site" and the links on the pages are plain.
- **Glass Atlas in its window** opens a question asked there in a new tab. Its frame asks this page for a code with `postMessage`, and `answerFrame()` in `LiveSite.tsx` answers, with null when there is no conversation. It checks that the message comes from that frame and from exactly `https://glassatlas.dev`, and answers only that origin. The messages are in `docs/GUIDE_API.md` there.
- **Keeping the code secret.** It works for five minutes and only once.
  - The first script in `<head>` takes it out of the address, before the router or any other script reads it. From then on it is only in memory, until it is sent in the body of the exchange.
  - After a `#` the browser doesn't send it with the request for the page. After a `?` it is in the first request, so it is in Vercel's request log whatever the site does. For such an address, `next.config.js` sends `Referrer-Policy: origin`, so the requests for scripts and styles that start before the first script don't repeat it.
  - Either way the browser's own history and its Navigation Timing entry can keep the first address. Nothing on the site reads that entry. An analytics script added later could.
- **Phones.** Below `md` the same conversation is a sheet over the bottom half of the page, and `open` scrolls the target into the half above it.
- **Failure.** The daily limit, no connection, an unreachable or broken service, no answer and an answer that was cut off each have their own words. The question stays, with "Try again" where that could help and up to three suggested questions, which need no service. The rest of the site is unaffected. Glass Atlas answers a refused origin without CORS headers, so the browser can't tell that from being unreachable. After 75 seconds of silence the guide gives up. If no API address is configured, the guide is not rendered.

#### The content file

`/guide-content.json` is what Glass Atlas answers from. `src/app/guide-content.json/route.ts` writes it once, at build time, from the data the pages render. It is about 56 KB (21 KB compressed), served as `application/json` with `Cache-Control: public, max-age=3600, stale-while-revalidate=86400`. It has no CORS header, because only Glass Atlas's server reads it.

```ts
{
  version: 1,
  site: "https://adenguo.com",
  apps: [{                        // every app in APPS, in that order
    id, label,
    path,                         // "/bfr", on this site
    names: string[],              // lowercase names a visitor might type
    summary,                      // what it is, in a sentence or two
    sections: [{                  // every section in guideRegistry.ts; none for home
      id, label,
      spots: string[],            // may be empty
      text,
      alsoShows?: [{ app, section }],
    }],
  }],
  links: [{ id, label, url, app, section? }],
  questions: [{ id, question, answer, action?, links? }],
  tours: [{ id, question, steps: [{ app, section?, spot?, say }] }],
}
```

- **`version`** is a whole number. Raise it when a field is renamed, removed or means something else, and change Glass Atlas first. A new optional field doesn't need it, so a reader should ignore fields it doesn't know. An optional field with no value is left out, never null.
- **References.** `app` is an app's `id`, `section` is the `id` of a section in that app, and `spot` is one of that section's `spots`. Section ids repeat between apps (`overview`, `stack`), so always use them with the app.
- **`text`** is plain text, not Markdown. Each line is a statement or a short paragraph, often `Label: value.` A line that ends in a colon is a heading for the lines after it.
- **`alsoShows`** names sections whose text this one shows too. Text is written once in the file.
- **The resume** is the `cv` app's sections. The phone number is left out.
- **Links** are the complete list a reply may offer. `app` and `section` say which page already shows the address. All are `https:` except `email`, a `mailto:` with a subject. `links` in a question holds link ids.
- **Questions** have an `action` of type `open` or `compare`, in the same shape as the table above. Tours have the steps of a `tour` action.

`findProblems()` in `guideContentCheck.ts` runs while the file is built, and any problem fails the build. It refuses a phone number, a postal code, any amount of money, an email address other than the public one, any other address that isn't in `links`, an empty section, and anything over `GUIDE_LIMITS`:

| What | Limit |
|---|---|
| The file | 100,000 bytes |
| A section's `text` | 8,000 characters (the longest is about 4,500) |
| `summary` / `label` / `question` | 400 / 60 / 120 characters |
| `answer`, and a tour's `say` | 600 characters |
| Links / questions / tours / steps in a tour | 30 / 12 / 3 / 8 |

What each section says is set in `SECTION_LINES` in `guideContent.ts`. A section in the registry without an entry there fails the build. Two names a page shows without linking to them are allowed: BFR's public stats address and buddy's own port on the visitor's machine. Waypoint's note about its demo depends on `NEXT_PUBLIC_WAYPOINT_DEMO_URL`, as on the page; the address itself is never in the file.

### Theme

- `next-themes` controls dark/light mode.
- Dark mode tokens are canonical; light mode overrides invert the frosted-glass system.
- `ThemeProvider` disables system theme detection and defaults to dark, so first paint follows the canonical dark theme unless the user explicitly toggles light.

---

---

## Build & Tooling

### CV Export Script (`scripts/export-cv.js`)

- Node.js script using `puppeteer` that assumes `npm run dev` is already running on `localhost:3000`, navigates to `/cv/print`, prints the standalone resume HTML to PDF, and writes the output to `public/cv.pdf`.
- Run via `npm run export:cv` (defined in `package.json`).
- If the dev server is running on a different port, run `CV_EXPORT_ORIGIN=http://localhost:<port> npm run export:cv` so Puppeteer exports this app instead of whichever process owns port 3000.
- Not run as part of CI or the production build — on-demand only.
- After running, `public/cv.pdf` is the up-to-date artifact to commit for the download button. Verify parser safety with `pdftotext -layout public/cv.pdf -` when available; the output should contain the resume text in reading order.

### Resume Sync to Waunder (`scripts/sync-resume.js`)

- This portfolio is the **single source of truth** for the resume. A separate project, **Waunder**
  (a personal job-application assistant), consumes the resume to score jobs and draft applications.
- `npm run sync:resume` pushes three artifacts to Waunder's ingest endpoint
  (`POST $WAUNDER_BASE_URL/api/profile/resume`): the canonical `src/data/resume.json` (JSON Resume),
  a Markdown copy written from that JSON (text), and `public/cv.pdf` (the file Waunder's worker uploads to ATS forms).
  Waunder maps the JSON deterministically — it does **not** parse the PDF.
- Auth: Waunder is single-user. The script opens a session by POSTing `WAUNDER_APP_SECRET` to
  `/api/session`, then reuses the returned cookie for the upload. The secret is read from the
  environment and never logged.
- Push-on-export convenience: `npm run publish:resume` runs `export:cv` then `sync:resume`. Run the
  dev server first (export:cv needs it). Requires `WAUNDER_BASE_URL` and `WAUNDER_APP_SECRET` (see
  [`ENV_VARS.md`](ENV_VARS.md)). On-demand only; not part of CI or the production build.

---

## Routing and State Flow

1. User clicks a desktop icon, dock item, in-window navigation target, or enters an app route directly in the browser.
2. Window manager opens or restores the corresponding app window.
3. Focused app becomes the highest z-index window.
4. URL updates to the focused app route.
5. Desktop shell remains mounted throughout the transition.
6. Closing the focused window focuses the next highest z-index open window; if none is open any more, the URL becomes `/` and Home stays closed. If all are minimized, the URL is left unchanged.

---

## External Dependencies

| Dependency | Purpose | Required |
|---|---|---|
| `framer-motion` | Window, dock, and page animations | Yes |
| `@radix-ui/react-dropdown-menu` | Accessible macOS-style menu dropdowns | Yes |
| `lucide-react` | Icon system | Yes |
| `react-rnd` | Window drag and resize | Yes |
| `next-themes` | Theme switching | Yes |
| `simplex-noise` | Generative wallpaper | Yes |
| `three` | Cyber Grid wallpaper shader renderer | Yes |
| Glass Atlas chat API | Answers and actions for the guide | Optional; the site works without it |
| WebGL2 browser API | Smoke shader wallpaper | Optional with fallback |
| Waunder (`POST /api/profile/resume`) | Downstream consumer of the resume; `sync:resume` pushes the JSON Resume + PDF/markdown to it. Outbound, on-demand, dev-machine only — not part of the deployed site. | Optional |

---

## Deployment Targets

| Environment | Frontend | Backend | Database |
|---|---|---|---|
| Production | Not documented yet | None | None |
| Staging | Not documented yet | None | None |
| Local dev | `localhost:3000` via `npm run dev` | None | None |

---

## Constraints

- Do not migrate away from Next.js App Router.
- Do not introduce a backend for portfolio content unless explicitly requested.
- Do not preserve old `src/` UI architecture when implementing the redesign.
- Keep global CSS minimal and token-focused.
- Use structured reducer-style state transitions for window behavior.
- Direct URL entry must open/focus the matching app window.
