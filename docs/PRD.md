# PRD — My Portfolio

> **Status** (2026-07-29)
>
> | Track | State |
> |---|---|
> | Shipped | V1 complete — boot, persistent shell, window manager, 5 core app windows, motion, mobile fallback, wallpaper themes. |
> | In Progress | V2 — project shortcut windows, static showcases for private apps, Projects sidebar filtering, and project content expansion. |
> | In progress | Phase 5 — the guide: an assistant that answers for Aden and operates the desktop. The interface is built with scripted answers and hidden in production, and the content file it answers from is published; `V3_002` to `V3_004` connect it. |
> | Shipped | Phase 6 — new window contents and app icons, plus a page view of the same content. |
> | Planned | Further content updates and project additions as portfolio grows. |

---

## Objective

Build a memorable frontend portfolio where the browser behaves like a macOS desktop. The site should communicate personality, design taste, frontend implementation skill, and project experience through the OS metaphor rather than a conventional scrolling portfolio page.

---

## Users

- **Recruiters and hiring managers** — scan work, skills, contact paths, and CV quickly.
- **Engineers and design reviewers** — inspect interaction quality, architecture choices, polish, and implementation craft.
- **Aden** — maintain portfolio content and iterate on projects without rebuilding the shell.

---

## Scope

### Phase 1 — Desktop Shell

- Persistent desktop wallpaper, menu bar, dock, desktop icons, and startup sequence.
- Static shell mounts from `src/app/layout.tsx` and does not unmount across route changes.
- Small screens get the page view (Phase 6) instead of cramped draggable windows.

### Phase 2 — Window Manager

- Open, focus, close, minimize, restore, maximize, snap left/right, and z-index ordering.
- One window per route/app by default.
- Direct URL loads the matching app window.

### Phase 3 — App Content

- Home, About, Projects, Contact, and CV app windows.
- Per-app metaphors and toolbars: Notes/TextEdit, Finder, Mail, and Preview.
- Fresh content written for the redesign. Preserve `/public/cv.pdf`.
- Home introduces Aden and opens each project. About is a short read in five sections.
- Projects is a Finder-style browser with working search, icon and list views, and categories.
- Contact uses a Mail-style compose sheet with practical outbound contact links and no backend form submission.
- CV uses a Preview-style PDF viewer around `/public/cv.pdf`, with open-in-tab and download actions.

### Complete V1 Boundary

- V1 is considered complete when the boot sequence, persistent desktop shell, working shortcut routes, full window interactions, complete motion/styling pass, mobile fallback, and first-pass real app content are implemented.

### Phase 4 — V2 Project Expansion

- Project-specific apps normally appear as distinctive desktop shortcuts only, not in the Dock. The current showcase set is Glass Atlas, Weather & Wellness, Waypoint, PigeonCoop, buddy, BFR, and Cloo (trimmed 2026-10-22; Techy, Sparse, and Bites were retired; BFR added the same day; Waypoint added 2026-12-23); Cloo is the deliberate exception, promoted into the Dock instead of receiving a desktop shortcut.
- Public, embeddable projects may render their deployed site in-window. Authenticated, private, native, or pre-release projects use static showcase windows with real descriptions, screenshots or demonstrations, stack details, and access-aware link panels.
- Waypoint, a private app, runs inside a drawn phone, in a window of its own, from a separate demo with a made-up trip. Until that demo has an address, the phone shows pictures of it.
- Cloo opens at `/cloo` on an interactive product simulation. A bounded custom React workspace demonstrates panes, tabs, focus, zoom, and detach/reattach beside ordinary sections with the same facts. It executes no shell commands and clearly labels both the simulation and Cloo's pre-alpha status.
- Projects window sidebar categories are interactive filters. The project list holds exactly the showcase set above — no extra Finder-only cards — and exposes an external link only when the destination is intentionally public.

### Phase 5 — The Guide

An assistant in a small pane at the bottom right. It answers questions about Aden's work in the first person, and it **operates the desktop as part of the answer**: asked about PigeonCoop, it opens the PigeonCoop window at the relevant part while it explains.

- **Everyone gets it.** Direct visitors see a small closed button. Visitors handed over from Glass Atlas arrive with the pane open, their conversation carried over, and the boot sequence skipped.
- **It acts through a fixed set of actions** — open a window at a section, put two windows side by side, close a window, offer a tour, offer a link. It cannot do anything else to the page. See the action contract in [`ARCHITECTURE.md`](ARCHITECTURE.md#the-guide-approved-not-yet-in-production).
- **It knows what the visitor is looking at.** "What is this built with?" is answered for the focused window.
- **Tours move only when asked.** The first stop opens; after that the visitor presses Next, Back, or Stop.
- **The visitor stays in charge.** Every action leaves a line in the conversation saying what was opened, and pressing it opens that window again. The guide never opens an external site by itself and never closes a window unless asked to.
- **It only uses public content**: the resume and what the project windows already say. The phone number is excluded. Salary and availability questions are pointed at Contact.
- **Phones** get the same conversation as a bottom sheet. Actions scroll to project cards, because there are no windows there.
- **If the chat service is unavailable, the portfolio works exactly as it does without it.**
- The daily message limit is shared with Glass Atlas: 50 per visitor.

### Phase 6 — Redesign And The Page View

- **The desktop keeps its current look**: wallpaper, menu bar, dock, window frames, and desktop layout stay as they are, because they already match a Mac closely.
- **What changes is inside the windows**: how a project and its details are presented once opened, and the app icons.
- Earlier drafts in [`reference/redesign-2026-12/`](../reference/redesign-2026-12/) restyled the whole desktop and were set aside for that reason. The page below takes its layout from draft 3.
- A second view, the **page**: one readable portfolio with the same content, for people who would rather scroll and read. Computers start on the desktop; phones, and links to a section, start on the page. See RESOLVED-09.
- The page informs and does not sell. Below the opening, each project is one self-contained sheet: what it is, its facts, and one piece to try. Longer detail folds, or opens the window. About, the CV and Contact are sheets too, shaped by what they hold.
- Visitors can switch views at any time and keep their place. The guide can switch too, when the other view suits the answer, and the conversation continues across the switch.
- Both views render from the same content data, so they cannot drift apart.

### Out of Scope

- Backend services, databases, authentication, or user accounts hosted by this project. The guide calls the chat API that Glass Atlas already runs.
- Multi-user collaboration.
- Native desktop or mobile apps.
- Duplicate windows for the same route/app unless explicitly added later.

---

## Success Criteria

- Desktop shell persists while navigating between `/`, `/projects`, `/about`, `/contact`, `/cv`, `/glass-atlas`, `/weather`, `/waypoint`, `/pigeoncoop`, `/buddy`, `/bfr`, and `/cloo`, including direct browser entry to any implemented route.
- Users can open multiple app windows, focus existing windows, minimize to dock, restore, close, maximize, and snap.
- URL reflects the focused app without unmounting the desktop chrome.
- The visual system reads as macOS-inspired: frosted glass, traffic lights, dock, menu bar, system typography, and dark canonical theme.
- Production build succeeds and the core experience works on modern desktop Chromium, Safari, and Firefox.
- Small screens receive the page view instead of a broken desktop layout.
- The page can be read without scripts, and switching views from any window or section lands on the same content.
- Asking the guide about any project opens the right window at the right section, and every window it opens is fully visible beside the pane.
- A conversation started on Glass Atlas continues on the portfolio, including in Safari.
- With the chat service blocked, every other success criterion still holds.

---

## Constraints

- Frontend-only portfolio in Next.js 14 App Router. The guide does not change this: it is a client of an external API.
- Tailwind CSS is the primary styling tool.
- Dark mode is canonical; light mode is a token inversion through `next-themes`.
- No external font imports; use the macOS system font stack.
- The old brutalist/Stitch UI is not a compatibility target.
- Audio in the boot sequence must respect browser autoplay restrictions and avoid Apple-owned chime assets unless explicitly licensed.

---

## Non-Goals

- This is not a general website builder or CMS.
- This is not intended to perfectly clone macOS; it should borrow the metaphor and interaction grammar while remaining a portfolio.
- Mobile does not need a full desktop simulation.
