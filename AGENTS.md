# My Portfolio — Agent Working Guide

AGENTS.md is the canonical agent guide. CLAUDE.md is a symlink to it.

This is a living document. Update it when a task reveals a constraint, pitfall, or pattern that future agents should know.

---

## Overview

This repository is a frontend-only personal portfolio built with Next.js 14, TypeScript, and Tailwind CSS. The canonical product direction is a macOS desktop OS experience: persistent wallpaper, menu bar, dock, desktop shortcuts, and draggable/resizable app windows. The canonical task queue is [`docs/workboard.json`](docs/workboard.json).

Docs navigation: [`docs/INDEX.md`](docs/INDEX.md)

---

## Quick Start

```bash
npm install
npm run dev
npm run test
npm run lint
npm run build
```

---

## Build & Verification Commands

| Command | What it checks | Speed |
|---|---|---|
| `npm run test` | Vitest unit tests, once | fast |
| `npm run lint` | ESLint with Next.js rules | fast |
| `npm run build` | Production compile and static validation | slow |
| `npm run analyze` | Production build with bundle analysis | slow |
| `npm run performance` | Production build and local production start | slow |

Run `npm run test` and `npm run lint` before marking code changes done. Run `npm run build` for structural, routing, or dependency changes.

---

## Repository Structure

```text
src/app/              Next.js App Router pages, layout, and app shell
src/app/components/   Desktop, window manager, menu bar, dock, and window UI
src/app/globals.css   Resets, theme tokens, and global motion rules only
public/               Static assets served from the site root
docs/                 Project documentation and task queue
  INDEX.md              Documentation navigation map
  PRD.md                Product requirements and success criteria
  ARCHITECTURE.md       Runtime topology and component responsibilities
  CONVENTIONS.md        Coding standards and implementation patterns
  DECISIONS.md          Architectural decision log
  ENV_VARS.md           Environment variable reference
  TESTING.md            Verification and testing guide
  macos-redesign.md     Canonical redesign direction
  workboard.json        Canonical task queue
  workboard.schema.json Workboard JSON Schema
  workboard.md          Workboard usage contract
```

---

## Architecture

- `docs/macos-redesign.md` is canonical. It supersedes the old brutalist/Stitch layout and any older style guide or design plan.
- `src/app/layout.tsx` owns the persistent desktop shell and should keep wallpaper, menu bar, dock, desktop icons, and the window manager mounted across route changes.
- Routes map to app windows: `/` home, `/projects`, `/about`, `/contact`, and `/cv`.
- The window manager owns open windows, focused route, z-index order, geometry, minimized state, maximized state, and snapped state.
- Enforce one window per app/route by default. Opening an already-open app focuses and restores it instead of creating a duplicate.
- Preserve `/public/cv.pdf` as the carried-forward CV asset.

Full topology and component responsibilities: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)

---

## Code Style & Constraints

### Never

- Never use the old brutalist/Stitch design direction for new work.
- Never preserve old `src/` UI components or global styles unless explicitly requested.
- Never add new Heroicons usage; use `lucide-react`.
- Never bulk-rewrite `docs/workboard.json`; use targeted edits only.
- Never commit secrets, `.env.local`, or generated build output such as `.next/`.

### Always

- Always follow `docs/macos-redesign.md` for portfolio UX and visual direction.
- Always follow `docs/styling.md` for color tokens, glass materials, typography, and motion specs.
- Always use Tailwind for component styling and keep `globals.css` limited to resets, tokens, and global motion rules.
- Always use the macOS system font stack; do not add Google Fonts.
- Always keep window behavior deterministic in reducer-style code.
- Always update relevant docs when public behavior, architecture, conventions, or testing patterns change.

### Patterns

- Desktop shell components belong under `src/app/components/Desktop/`, `MenuBar/`, `Dock/`, `Window/`, and `WindowManager/`.
- Use `framer-motion` for window open/close/minimize/restore, dock magnification, and page transitions.
- Use `react-rnd` for draggable and resizable windows.
- Use `next-themes` for dark/light mode; dark mode is canonical and light mode is token inversion.

Full convention guide: [`docs/CONVENTIONS.md`](docs/CONVENTIONS.md)

---

## Maintaining Docs

Docs must stay current with code. Update the relevant doc in the same commit as the behavior or architecture change.

| What changed | Doc to update |
|---|---|
| Product scope, users, success criteria | [`docs/PRD.md`](docs/PRD.md) |
| Desktop shell topology, routing, window manager boundaries | [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) |
| Coding pattern, naming rule, or never/always constraint | [`docs/CONVENTIONS.md`](docs/CONVENTIONS.md) |
| Env var added, removed, renamed, or changed | [`docs/ENV_VARS.md`](docs/ENV_VARS.md) |
| New architectural question or resolved decision | [`docs/DECISIONS.md`](docs/DECISIONS.md) |
| Test command, test file, or verification pattern changed | [`docs/TESTING.md`](docs/TESTING.md) |
| Any doc added, removed, renamed, or moved | [`docs/INDEX.md`](docs/INDEX.md) |
| Constraint or gotcha discovered during a task | This file, under Discoveries |

---

## Workboard

The canonical task queue is [`docs/workboard.json`](docs/workboard.json).
Schema and usage contract: [`docs/workboard.md`](docs/workboard.md).
Machine validation schema: [`docs/workboard.schema.json`](docs/workboard.schema.json).

A task is startable when:
- `status == "todo"`
- `blocked_by` is empty or missing
- all `depends_on` tasks have `status == "done"`

Targeted edit rules:
- Never rewrite the full workboard.
- Only update status fields for the task currently being worked.
- Roll back `in_progress` to `todo` if blocked mid-task and unresolved.

---

## Agent Workflow

1. Read this file at the start of every session.
2. Check [`docs/INDEX.md`](docs/INDEX.md) for the relevant docs.
3. Read [`docs/macos-redesign.md`](docs/macos-redesign.md) before UI architecture or design work.
4. Inspect the code before editing; prefer existing project patterns unless they conflict with the redesign doc.
5. Implement the requested change with focused edits.
6. Run the appropriate verification commands.
7. Update docs and this guide if the task changes constraints or reveals a durable gotcha.

### Stopping Conditions

Stop and report when:
- No startable workboard task exists and no direct user request is active.
- A verification command fails and the fix is not obvious.
- A destructive action, deployment, credential change, or external publish is required and not explicitly authorized.
- A requested design change conflicts with `docs/macos-redesign.md` and cannot be reconciled without product direction.

---

## Environment Variables

This project currently has no required environment variables for local development.

See [`docs/ENV_VARS.md`](docs/ENV_VARS.md) for the canonical variable and secret matrix.

---

## Testing

Fast checks for code changes:

```bash
npm run test
npm run lint
```

Broader check for routing, dependency, or build-sensitive changes:

```bash
npm run build
```

Full testing guidance: [`docs/TESTING.md`](docs/TESTING.md)

---

## Deployment

Deployment details are not documented in this repo yet. Do not manually deploy or publish production changes unless the user explicitly asks for it.

---

## Discoveries

### 2026-05-06 — Redesign Supersedes Existing UI

`docs/macos-redesign.md` is the source of truth for new portfolio work. Existing brutalist/Stitch UI and styling in `src/` should be treated as scrap material, not as a design system to preserve.

### 2026-05-12 — Window Content Decoupled from Next.js Routing

App window content is no longer driven by the Next.js `children` prop. `WindowRenderer` now imports every page component directly and maps them in a static `WINDOW_CONTENT: Record<AppId, React.ComponentType>` registry. All open windows render their content simultaneously regardless of which window has focus. Adding a new app window requires updating three places: `src/app/<slug>/page.tsx`, `appMetadata.ts` (`APPS` array), and `WINDOW_CONTENT` in `WindowRenderer.tsx`. Page components must never use `useParams`, `useSearchParams`, or other route-context hooks — they are always mounted as standalone component instances.

### 2026-05-13 — JSON Resume as CV Source of Truth

`src/data/resume.json` (JSON Resume v1 schema) is the agent-editable source for all CV content. The CV window renders it as styled HTML via `ResumeRenderer` — there is no PDF iframe. `public/cv.pdf` is a generated artifact for the download button only; it is not kept in sync automatically. After editing `resume.json`, run `npm run publish:resume` to regenerate `public/cv.pdf` **and** push the resume to the downstream Waunder app (see the *Resume Sync to Waunder* discovery below); use `npm run export:cv` alone only when you deliberately want to skip the Waunder sync.

### 2026-06-06 — CV Export Must Use Route Handler

The parser-safe PDF export surface is `/cv/print`, implemented as a route handler that returns standalone resume HTML. Do not export from `/cv?print=1`: the persistent desktop shell does not render route children directly, so Puppeteer can capture the desktop shell or a rasterized page instead of selectable resume text. After export, verify with `pdftotext -layout public/cv.pdf -`; empty output means the PDF is not ATS-safe.

### 2026-06-06 — CV Subsystem Doc + Drift Reconciled

The legacy `/cv?print=1` in-window mode and its dead `body.cv-print-mode` print CSS were removed; `/cv/print` is the sole export surface. Date/URL formatting (`formatDate`, `formatDateRange`, `displayUrl`) is now shared via `src/app/components/CV/resumeFormat.ts`, imported by both `ResumeRenderer.tsx` and `cv/print/route.ts`. The `/cv/print` layout is the canonical section order — `Summary → Experience → Education → Projects → Skills` (reordered 2026-09-21 on recruiter feedback) — and `ResumeRenderer` plus the window's `SECTION_NAV` mirror it; section order is not enforced by the shared helpers, so reorder all three together. `docs/CV.md` is the canonical reference for the CV subsystem. `public/cv.pdf` is the only CV file in `public/`, and everything there is served publicly, so don't keep an old CV in it.

### 2026-05-25 — buddy Added as Desktop Shortcut

buddy (`/buddy`) is a Windows npm CLI + Electron floating pixel-art pet app. The pet (default: Ragdoll cat) reacts to Claude Code / Codex hook events. Source codebase: `/projects/buddy`. GitHub: `github.com/AG9898/buddy`. Public npm package: [`@ag9898/buddy`](https://www.npmjs.com/package/@ag9898/buddy), first published as v1.0.1 on 2026-07-17; it installs the `buddy` command. Spritesheet asset: `/projects/buddy/pets/default/spritesheet.webp` — copy to `public/buddy/spritesheet.webp` for use in the portfolio. Animation state machine: `/projects/buddy/pets/default/pet.json` (8 cols × 9 rows, 9 states). The page has two co-located helper components: `PetSprite.tsx` (mirrors PetSprite.svelte logic using CSS background-position stepping + requestAnimationFrame) and `TerminalSimulator.tsx` (auto-play typewriter that sequences through real CLI commands and fires `onStateChange` to update the sprite). CLI output format: read `/projects/buddy/src/cli/output.ts` and `/projects/buddy/docs/CLI.md`. Hook event → animation state mapping: `UserPromptSubmit → jumping`, `PreToolUse → running`, `PostToolUse → idle`, `PermissionRequest → waiting`, `Stop → waving`.

### 2026-05-15 — PigeonCoop Added as Desktop Shortcut

PigeonCoop (`/pigeoncoop`) is a Rust/Tauri local-first desktop app for designing, running, monitoring, and replaying agent workflows through a game-inspired 2D interface. Source codebase: `/projects/PigeonCoop`. GitHub: `github.com/AG9898/PigeonCoop`. Status: in active development, no live URL. Image assets: `/public/PigeonCoop/` (three images: `Pigeon-workspace.png`, `Pigeon-workspace-planned.png`, `Pigeon-mermaid-diagram.png`). The page component is authored from the source codebase docs at `/projects/PigeonCoop/docs/` — read `PRD.md`, `DESIGN_SPEC.md`, and `Cargo.toml` for content; `ARCHITECTURE.md` for tech architecture highlights. Detail level and page structure must match `src/app/techy/page.tsx` — four sidebar panels (Overview, Features, Tech Stack, Links), lightbox, real content throughout, no placeholder text.

### 2026-06-10 — Resume Sync to Waunder (push-on-export)

`scripts/sync-resume.js` (`npm run sync:resume`, or `publish:resume` = `export:cv` + `sync:resume`)
pushes the resume to **Waunder**, a separate personal job-application assistant (`/projects/Waunder`)
that uses the resume to score jobs and draft applications. This portfolio stays the single source of
truth: the script POSTs `src/data/resume.json` (JSON Resume), a Markdown copy it writes from that JSON, and `public/cv.pdf` to
`POST $WAUNDER_BASE_URL/api/profile/resume`. Waunder maps the JSON deterministically into its own
Profile/ResumeDocument and does NOT parse the PDF, so keep `resume.json` canonical and rerun
`export:cv` before syncing so the pushed PDF matches. Auth is a shared secret: the script opens a
Waunder session via `POST /api/session` with `WAUNDER_APP_SECRET` (= Waunder's `APP_SHARED_SECRET`),
then reuses the cookie. Needs `WAUNDER_BASE_URL` + `WAUNDER_APP_SECRET` (see `docs/ENV_VARS.md`); the
secret is read from env and never logged. Node 22's global `fetch`/`FormData`/`Blob` are used — no deps
added. This is dev-machine/on-demand only; it is not part of the deployed site, CI, or the build.

### 2026-06-17 — Native Desktop Interactions (marquee + context menus + Get Info)

The empty desktop now supports macOS-style interactions, owned by a new `DesktopProvider`
context (selection set, open context menu, open Get Info app id) that wraps the shell inside
`WallpaperProvider`. Key constraints for future work:

- **`DesktopSurface` is the empty-space catcher at `z-index: 5`** (above wallpaper `0`, below
  shortcuts `10` and windows `20+`). It only acts when `e.target === e.currentTarget`, so it never
  steals clicks from icons, windows, dock, or menu bar. Marquee hit-tests `[data-desktop-icon]`
  elements by `getBoundingClientRect`; every shortcut therefore carries `data-desktop-icon` +
  `data-app-id`. The marquee rectangle renders inside the surface, so it sits *behind* icons (z-10) —
  acceptable since icons highlight on selection; do not expect the band to paint over icons.
- **Icon selection is multi-select in `DesktopProvider`**, not local state. `DesktopShortcuts` no
  longer owns `selectedId`. `ShortcutFileIcon` and `ICON_LABELS` are exported from
  `DesktopShortcuts.tsx` for reuse (the Get Info panel renders the icon).
- **Context menu + Get Info render via `DesktopMenuLayer`**, mounted last in the shell, at
  `z-index: 10000` / `9000` so they stack above everything. `ContextMenu` dismisses on outside
  click / Escape / scroll / resize / blur.
- **Get Info content lives in `desktopInfo.ts` (`DESKTOP_INFO`)** keyed by `AppId` — only the six
  desktop-shortcut apps have entries. The "Comments" field is the easter-egg line; keep additions
  playful but accurate to what each app actually is.
- **"Change Wallpaper" cycles** `flow-field → tahoe-dawn → spooky-smoke → gradient-dots` via
  `WallpaperProvider.setWallpaper`; the desktop menu also toggles light/dark via `next-themes`.
- Testing note: when the Home window is open and centered it overlaps the lower desktop icons, so a
  Playwright `dblclick` on a lower icon (e.g. `buddy`) is intercepted by the window — drive top icons
  or move the window first.

### 2026-10-22 — Showcase Set Trimmed

The project showcase set is now exactly **buddy, PigeonCoop, Weather & Wellness, Glass Atlas, BFR,
and Cloo** (BFR added later the same day) — on the desktop (Cloo via the Dock) and in the Projects Finder (`projectsData.ts`). Techy,
Sparse, and Bites were fully retired: routes, `AppId`s, shortcuts/icons, Get Info entries, and
`public/techy`/`public/bites` assets were deleted (recover them from git history if one returns).
Finder-only cards (My Portfolio, Zellaude-Plus, Interactive MapLibre,
movieboxd) and the then-empty "Tooling" category were dropped too. Keep the Finder list and the
showcase windows in lockstep: don't add a Finder card without a matching window, or vice versa.
Waypoint was added on 2026-12-23, so the set is now seven.

### 2026-10-22 — BFR Showcase: No Game Art, Dated Metrics

BFR (`/bfr`) is a solo-built, unofficial, non-commercial browser revival of the mobile RPG Brave
Frontier (source: `/home/ag9898/projects/BFR`, private repo `AG9898/BFR`; live at
`https://rebornbf.com`; Discord `https://discord.gg/Fz8byyzGf5`). Since 2026-10-07 the game serves
the original game's assets, so **the portfolio must never show any BFR game art** — neither the
original Brave Frontier assets nor BFR's own Codex-generated character/UI art. The showcase uses
metric tiles, a DOM bar chart, and a DOM request-path diagram instead of screenshots. Every BFR
surface (page, Finder card, resume) carries the non-affiliation framing ("unofficial,
non-commercial fan revival; not affiliated with Alim or gumi") and claims only the engineering.
One exception since 2026-12-23: Aden recorded and approved the gameplay video on `/bfr`
(`public/bfr/bfr-gameplay.mp4` and its poster). It doesn't open the door to other game art.

Metrics in `src/app/bfr/bfrData.ts` are a dated snapshot (`BFR_SNAPSHOT_DATE`). To refresh them:
accounts = `x-total-count` from Supabase `GET /auth/v1/admin/users?per_page=1` using BFR's
`.env.local` secret key (read-only); gameplay counts via PostgREST `Prefer: count=exact` (use
`count=estimated` for `battle_sessions`, which times out); Discord members via the public
`GET https://discord.com/api/v10/invites/Fz8byyzGf5?with_counts=true`; Vercel daily requests and
function invocations from the team billing export (`GET /v1/billing/charges`, rows tagged
`ProjectName: bfr`) because `vercel metrics` needs the paid Observability Plus add-on. Direct
Postgres (port 5432) is unreachable from this machine's sandbox. Update the resume entry and
Finder card numbers in the same change so all surfaces agree.

### 2026-10-22 — Project App Icons (Codex imagegen)

Projects Finder thumbnails are a matched set of macOS-style app icons in `public/app-icons/`
(256×256 WebP with transparent squircle corners), one per showcase project, styled after Apple's
macOS system app icons: a single flat SF Symbols-like glyph centered on a two-tone gradient tile.
A first, cartoon-3D pass was rejected as not Apple enough; keep new icons to the flat, centered style. They were generated
with the Codex CLI's built-in image generation (`codex exec --skip-git-repo-check --sandbox
workspace-write -C <dir> - < PROMPT.md`), then cropped to the tile and masked; the exact prompts
are in `docs/assets/project-icon-prompts.json`. When adding a project, generate its icon with the
same shared-style block so the set stays consistent. Icons must not reproduce any project's real
art (notably BFR's — see the BFR discovery). Desktop shortcuts and the Get Info panel use the same
icons (`APP_ICON_SRC` in `DesktopShortcuts.tsx`); a new project needs an entry there too.

### 2026-07-29 — Cloo Interactive Showcase

Cloo (`/cloo`) is a public, MIT-licensed Rust client-server terminal multiplexer and concurrent
coding-agent workspace. Source: `/home/ag9898/projects/cloo`; GitHub:
`github.com/AG9898/cloo`. It is pre-alpha: the functional workspace foundations are implemented,
while M9 is aligning the sparse live attached renderer with the approved high-fidelity handoff.
README/handoff images are destination visuals, not current runtime captures, and the prepared
`clooterminal` package is not a supported release yet.

The approved portfolio direction is a full-window custom React workspace simulation, not the normal
four-panel project page and not xterm.js. It uses semantic DOM panes, a native focused input, a typed
finite command registry, and a scoped subset of Cloo's real `C-b` controls. It must never use
`eval`, `innerHTML`, PTYs, WebSockets, shell APIs, or arbitrary network-backed commands. All project
facts also remain available through a semantic Project info control. Label it **Interactive product
simulation** and **Pre-alpha**.

Canonical showcase behavior: `docs/CLOO.md`. Approved SVG masters:
`/home/ag9898/projects/cloo/docs/assets/brand/`; copy portfolio assets to `public/cloo/`. Use the
`cloo-product.svg` terminal-face mark for Cloo as the sixth Dock app. Cloo is the deliberate
project-showcase exception to `showInDock: false`: do not also add a desktop shortcut or Get Info
entry.

Content/assets (V2_031): `src/app/cloo/clooData.ts` is the typed, UI-free source for Cloo project
facts, status, features, stack, architecture, brand metadata, the sole GitHub destination, the
finite command catalog, and the initial transcript. `CLOO_COMMANDS` is a complete record keyed by
`ClooCommandName`; its result values are declarative descriptors, not command execution. The four
full-color SVGs under `public/cloo/` are byte-for-byte copies of the authoritative brand masters.

Shell wiring (V2_035): `cloo`/`/cloo` is registered in `appMetadata.ts` with a centered `900x600`
window and no `showInDock: false`, making it the sixth Dock item. `WindowRenderer` maps the route's
page and title, `DockIconGlyph` uses `/cloo/cloo-product.svg`, and Projects Finder lists the public
pre-alpha under Agent Tools. Cloo intentionally has no desktop shortcut, `ICON_LABELS`,
`desktopInfo`, or Get Info entry.

Verification (V2_036): the desktop shell stays mounted below `md`, so Cloo must guard more than its
prompt. `ClooWorkspaceSimulator` disables controls, motion, announcements, and focused input when its
media query is hidden; `page.tsx` also closes Project info on the same transition so its document-level
focus trap cannot capture Tab behind `MobileFallback`. Any future Cloo overlay with global listeners
must follow the same breakpoint lifecycle.

### 2026-05-08 — V1 Complete: Key Implementation Patterns

The following patterns emerged during the complete V1 implementation and are now canonical:

- **Close and minimize through the provider's `dispatch`**: `AnimatePresence` doesn't draw a leaving window with new props, so `WindowManagerProvider` sets `exitModes` with `flushSync` before the reducer runs. A second way to change windows would lose the movement into the Dock.
- **`useReducedMotion` for framer-motion components**: Use `useReducedMotion()` from `framer-motion` (not CSS media query in JS) to check `prefers-reduced-motion` inside components that use motion variants. Pass it as a custom prop to variants.
- **`visibleIdsRef` pattern for AnimatePresence cleanup**: Use a `useRef` tracking current visible IDs, updated each render, so `onExitComplete` callbacks always read the current set instead of a stale closure.
- **syncRoute guard against feedback loops**: The `syncRoute` reducer action returns unchanged state if `focusedId` already matches the target app. This prevents the `useEffect`s in `WindowManagerProvider` from creating a push→sync→push cycle when the URL and window focus agree.
- **Dock indicator dot via `opacity` not `display`**: The 4×4px dot under dock icons uses `opacity: isOpen ? 0.9 : 0` rather than conditional rendering, so the layout slot is always reserved and no layout shift occurs on open/close.

### 2026-09-09 — resume.json Edits Are Typecheck-Sensitive (Vercel Prod Break)

Commit `5f3cb2b` trimmed `education[].courses` out of `src/data/resume.json` to hold the CV export
to one page. That content-only edit broke the **production Vercel deployment**: both renderers still
read `school.courses`, and because they imported `@/data/resume.json` directly, TypeScript inferred
the education type from the literals present — with `courses` gone from the data, the property no
longer existed on the type and `school.courses?.length` became `TS2339`. Optional chaining does not
help here; `?.` still requires the property to be declared.

The trap is that `npm run lint` **passes clean** — ESLint does not typecheck — so a content edit that
looks like it needs no verification sails through the fast check and fails only in `next build` on
Vercel. `AGENTS.md` scopes `npm run build` to "structural, routing, or dependency changes," which a
`resume.json` edit does not read as.

Fix and rule going forward:

- **`src/data/resume.ts` is the import surface.** It declares the JSON Resume v1 `Resume` type and
  re-exports the JSON as that type. Renderers import `@/data/resume`, never `@/data/resume.json`.
  Optional fields are optional in the type whether or not any entry fills them in, so trimming
  content can no longer break the build. Add new optional keys to that type instead of reaching for
  `"key" in obj` guards (the pre-existing `"summary" in basics` / `"url" in project` guards were
  ad-hoc workarounds for this same root cause).
- **Run `npx tsc --noEmit` (or `npm run build`) after any `resume.json` edit**, not just `lint`.
- Vercel deploys production from pushes to `main`; there are no GitHub Actions workflows in this
  repo, so a red check on a commit is a Vercel build, not CI. Inspect with
  `vercel inspect <deployment-url> --logs`.

### 2026-12-23 — A Framed Demo Has to Say It Is Ready

Chrome fires an iframe's `load` event for error pages too, and a frame on another origin can't be
inspected, so `onLoad` never proves a demo works. Waypoint's demo posts a message when it is usable,
and the phone falls back to its picture without one. Changing a frame's `src` also adds to the
browser's Back, so `WaypointPhone` gives the frame a new `key` instead.

### 2026-12-24 — Page Text Is Also Published to the Guide

`/guide-content.json` is built from the pages' data files, and the build fails if a phone number, an
amount of money or an address that isn't already a public link gets into it. A build error that
starts with "guide-content.json can't be published" means the text in a data file needs fixing, not
the check. See "The content file" in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

### 2026-12-24 — Next's Router Leaves The Site When Offline

`router.push` fetches the route. If that fails it falls back to a normal page load, which offline is the
browser's error page. `WindowManagerProvider` therefore only changes the address when the browser is
offline. Online it still uses the router, because project routes have titles of their own.

### 2026-12-24 — A Window Measures Small While It Opens

Windows grow out of their icon with a `transform`, so `getBoundingClientRect()` inside one is scaled
down for the first half second, while `scrollTop` and `offsetHeight` aren't. A page that scrolls to a
section as it opens has to divide by that scale, as `getOffset` in the CV page does.

### 2026-12-24 — "/" Is Both Home and the Empty Desktop

Closing the last window goes to `/`, where Home would normally open. `WindowManagerProvider` marks that
history entry with `emptyDesktop` in `history.state`. Next keeps such a field over a reload and Back only
if it is written with `replaceState` after the router has arrived, and drops it on every new navigation.
