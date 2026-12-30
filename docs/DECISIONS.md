# DECISIONS.md — Architectural Decision Log

> **Open decisions:** Do not resolve without explicit instruction from the project owner.
>
> **To resolve an open decision:**
> 1. Move the block to the Resolved section.
> 2. Fill in the `Resolved` date and `Decision` / `Why` fields.
> 3. Update affected docs.
>
> **To add a new open decision:** copy the template below and assign the next `OPEN-XX` number.

---

## Open Decision Template

```text
### OPEN-XX — <Short Decision Title>

**Question:** <What needs to be decided?>

**Context:** <Why does this matter?>

**Options under consideration:**
1. **Option A** — description. Tradeoff: ...
2. **Option B** — description. Tradeoff: ...

**Blocking:** <What is blocked until this is resolved?>

**See also:** <related docs or tasks>
```

---

## Open Decisions

No open decisions.

---

## Resolved Decisions

### RESOLVED-01 — macOS Desktop Portfolio Direction

**Resolved:** 2026-05-06

**Decision:** Rebuild the portfolio as a macOS desktop OS experience with persistent wallpaper, menu bar, dock, desktop icons, and windowed app content.

**Why:** The OS metaphor creates a more memorable portfolio and gives the implementation room to demonstrate frontend interaction craft.

**Alternatives rejected:** Continuing the existing single-page brutalist/editorial layout.

**Affects:** [`PRD.md`](PRD.md), [`ARCHITECTURE.md`](ARCHITECTURE.md), [`macos-redesign.md`](macos-redesign.md)

### RESOLVED-02 — Next.js App Router Remains the Framework

**Resolved:** 2026-05-06

**Decision:** Keep Next.js 14 App Router and implement the desktop shell through persistent layout state.

**Why:** The existing setup already supports the required routing model. Gatsby is not part of this project direction.

**Alternatives rejected:** Migrating to Gatsby or another framework to mimic PostHog's stack.

**Affects:** [`ARCHITECTURE.md`](ARCHITECTURE.md)

### RESOLVED-04 — JSON Resume as CV Source of Truth

**Resolved:** 2026-05-13

**Decision:** CV content lives in `src/data/resume.json` following the JSON Resume v1 schema. The CV window renders it as styled HTML via `ResumeRenderer`. `public/cv.pdf` is a generated artifact produced on demand by a local puppeteer script (`npm run export:cv`) from standalone `/cv/print` HTML.

**Why:** A PDF iframe is opaque to agents and requires manual file replacement to update. A structured JSON file is diff-friendly, agent-editable, and keeps the web display and the downloadable PDF derived from the same source.

**Alternatives rejected:**
- **RenderCV** — excellent PDF output but requires a Python environment in an otherwise Node.js-only project.
- **Reactive Resume** — feature-rich but database-backed and not designed for file-based programmatic editing.

**PDF export strategy:** On-demand local script only (not CI-automated). Run `npm run export:cv` after editing `resume.json` to regenerate `public/cv.pdf`, or `npm run publish:resume` to also push the resume to the downstream Waunder app in the same step (see the *Resume Sync to Waunder* discovery in `AGENTS.md`). The export path is a route handler rather than `/cv?print=1` because the persistent desktop shell does not render route children directly.

**Affects:** [`ARCHITECTURE.md`](ARCHITECTURE.md), [`CONVENTIONS.md`](CONVENTIONS.md)

### RESOLVED-03 — One Window Per App by Default

**Resolved:** 2026-05-06

**Decision:** Opening an already-open app focuses and restores that window instead of creating duplicates.

**Why:** This keeps the v1 window manager simpler and predictable while still supporting multiple simultaneous app windows across different routes.

**Alternatives rejected:** Duplicate windows for the same app in the initial implementation.

**Affects:** [`ARCHITECTURE.md`](ARCHITECTURE.md), [`CONVENTIONS.md`](CONVENTIONS.md)

### RESOLVED-05 — Custom React Simulator For Cloo Showcase

**Resolved:** 2026-07-29

**Decision:** Build `/cloo` as a dependency-free custom React simulation of Cloo's multipane
workspace. Use semantic DOM panes and a native focused input with a finite command registry and a
scoped subset of Cloo's real `C-b` keymap. Do not use xterm.js, a generic terminal component, a PTY,
or a backend shell.

**Why:** The portfolio needs a believable, safe product demonstration rather than VT/ANSI
emulation. Owning the bounded interaction layer keeps the simulation smaller, more accessible,
easier to theme with Tailwind, and more faithful to Cloo's multiplexer-specific panes, tabs, and
status chrome.

**Alternatives rejected:** xterm.js, which is appropriate for a real PTY-backed terminal but still
requires a command interpreter and line editor here; generic React terminal wrappers, which save
little code while reducing styling and accessibility control; and a standard four-panel showcase,
which would not demonstrate Cloo's core interaction model.

**Affects:** [`CLOO.md`](CLOO.md), [`PRD.md`](PRD.md), [`ARCHITECTURE.md`](ARCHITECTURE.md),
[`CONVENTIONS.md`](CONVENTIONS.md), [`styling.md`](styling.md)

### RESOLVED-06 — Promote Cloo Into The Dock

**Resolved:** 2026-07-29

**Decision:** Make Cloo the first project showcase promoted into the portfolio Dock. It uses the
approved `cloo-product.svg` terminal-face mark, becomes the sixth Dock app, and does not also appear
as a desktop shortcut or Get Info item.

**Why:** Cloo's terminal-workspace simulation is a distinctive interactive destination, and its
rounded terminal product mark fits the Dock's application metaphor more naturally than the desktop
file-shortcut treatment.

**Alternatives rejected:** Adding another desktop project shortcut, duplicating Cloo in both the
Dock and desktop, or using the compact command badge as the primary app icon.

**Affects:** [`CLOO.md`](CLOO.md), [`PRD.md`](PRD.md), [`ARCHITECTURE.md`](ARCHITECTURE.md),
[`macos-redesign.md`](macos-redesign.md)

### RESOLVED-07 — A Guide That Operates The Desktop Through A Fixed Action Set

**Resolved:** 2026-12-22

**Decision:** Add an assistant that answers in Aden's voice and drives the window manager. The model
never calls code. It returns actions from a closed set (`open`, `compare`, `view`, `close`, `tour`, `link`)
that name apps and sections from the portfolio's own registry. The portfolio checks every action
against that registry before dispatching it to the existing reducer, and drops anything unknown.

**Why:** The desktop is the portfolio's strongest idea, and an assistant that opens the real window
is a better answer than one that describes it. A closed set keeps it predictable: a wrong answer can
at worst open the wrong window of this site.

**Alternatives rejected:** Letting the model produce selectors, URLs, or scripts, which cannot be
checked; a link-only assistant, which leaves the visitor to do the navigating; and fully automatic
tours, which take control away from the visitor.

**Affects:** [`PRD.md`](PRD.md), [`ARCHITECTURE.md`](ARCHITECTURE.md),
[`CONVENTIONS.md`](CONVENTIONS.md), [`styling.md`](styling.md), [`TESTING.md`](TESTING.md)

### RESOLVED-08 — Glass Atlas Runs The Chat; The Portfolio Stays Frontend-Only

**Resolved:** 2026-12-22

**Decision:** The guide calls Glass Atlas's chat API from the browser. The portfolio publishes one
content file describing its apps, sections, and facts, which Glass Atlas reads at most once a day.
Conversations move between the sites through a one-time code in the link, valid for a few minutes,
which copies the conversation rather than sharing it. The exact requests, stream and content file are in
`docs/GUIDE_API.md` in the Glass Atlas repository.

Suggested questions and tours have answers written in advance in the content file. They show at once,
work when the chat service is down, and don't use up the free model's daily requests.

**Why:** One chat backend, one message limit, and one place that holds a model key. Browsers block
or restrict cookies shared between two unrelated domains, Safari most strictly, so a code in the link
is the reliable way to carry a conversation across.

**Alternatives rejected:** A second chat backend here, a shared cookie, embedding Glass Atlas in a
frame, and putting the conversation itself in the URL.

**Affects:** [`PRD.md`](PRD.md), [`ARCHITECTURE.md`](ARCHITECTURE.md), [`ENV_VARS.md`](ENV_VARS.md)

### RESOLVED-09 — The Page View

**Resolved:** 2026-12-23. Settles OPEN-01: the window contents and icons are approved, and the view
a visitor lands on is below.

**Decision:** The portfolio has two views of one site. The desktop stays as it is. The page is one
scrolling portfolio with a floating list of sections, laid out after draft 3 of the December drafts
and dressed in the desktop's own type, colours, icons and wallpaper.

- First view: the desktop on computers; the page on phones and for links to a section
  (`/page`, `/page#bfr-scaling`, or any address with a `#`). An explicit switch is remembered.
- Below the opening, each project, About, the CV and Contact is one bounded sheet on the wallpaper:
  a small icon and a modest heading, what it is, and, for a project, dated facts and something to
  try. Longer detail folds in place or opens the window.
- Switching keeps the place: a section opens as its window, and the window in front becomes the
  section that is landed on.
- Every address serves both views in its HTML, so the page can be read without scripts.
- `MobileFallback` is removed.

**Why:** Some visitors want to read rather than explore, and phones have no room for windows. Both
views draw the same data and demos, so a corrected figure is corrected in both.

The first build gave each project a full-width band with a slogan and display-size numbers. It read
as a series of product pages, so the sheets replaced it.

**Alternatives rejected:** Bands that sell each project; draft 3's serif and rounded type, which
belonged to another site; one template repeated for every project; a separate route tree or separate
copy for the page; and showing every tab of every window end to end.

**Affects:** [`PRD.md`](PRD.md), [`ARCHITECTURE.md`](ARCHITECTURE.md),
[`CONVENTIONS.md`](CONVENTIONS.md), [`styling.md`](styling.md), [`TESTING.md`](TESTING.md)

### RESOLVED-10 — Showing a Private App

**Resolved:** 2026-12-23.

**Decision:** Waypoint joins as the seventh project. The real app runs in a drawn phone, from a
separate demo with a made-up trip that saves nothing. The demo has an address of its own and is only
framed here. It is placed third, after BFR and Weather & Wellness.

- The picture comes first, and the demo loads when someone asks for it.
- On the desktop it has two windows: a normal one to read, and the phone, opened from a button in it.
- The portfolio has to look finished without the demo, which may be hosted later or be down.

**Why:** What is worth showing is the mobile design, and that comes across best by using it. Aden
asked for the two windows, so Waypoint opens like every other project and the phone can stay beside
whatever is being read.

**Alternatives rejected:** Rebuilding the screens here, which would drift from the app; opening the
real app to visitors, which holds real people's plans; pictures alone; and one window for both the
phone and the text, which was built first and hid one behind the other.

**Affects:** [`PRD.md`](PRD.md), [`ARCHITECTURE.md`](ARCHITECTURE.md), [`ENV_VARS.md`](ENV_VARS.md),
[`TESTING.md`](TESTING.md)

### RESOLVED-11 — The Tab Keeps The Guide's Conversation

**Resolved:** 2026-12-24.

**Decision:** The pane shows its own copy of the conversation, kept in the tab's session storage for
at most 24 hours. It doesn't read the conversation back from Glass Atlas.

- Written answers are never sent to Glass Atlas. A follow-up to one is sent as an ordinary question,
  with the app and section that the written answer opened.
- Starting over deletes the conversation on Glass Atlas first, then here.

**Why:** Glass Atlas has only the questions it answered. Reading it back would lose the written
answers and the tour on a reload, and there is no way to tell where they belonged. The tab's copy
also shows at once, without a request.

**Alternatives rejected:** Sending written answers to Glass Atlas, which would cost a message or need
another request in the contract; merging the two lists after a reload; and `localStorage`, which would
leave a conversation on a shared computer.

**Affects:** [`ARCHITECTURE.md`](ARCHITECTURE.md), [`TESTING.md`](TESTING.md)

### RESOLVED-12 — A Conversation From Glass Atlas Becomes The Current One

**Resolved:** 2026-12-24.

**Decision:** When a visitor arrives with a code and already has a guide conversation in this tab, the
one from Glass Atlas becomes the current one.

- The earlier messages stay in the pane, above "Continued from Glass Atlas". The assistant no longer has
  them, and nothing in the pane says that it does.
- Their copy on Glass Atlas is deleted, because no later question or "Start over" could reach it.
- The link puts the code after a `#`, which a browser never sends to a server. A code after a `?` also
  works.

**Why:** An exchange always gives a new token, and a question can belong to only one conversation. The
visitor has just chosen to carry on with the one from Glass Atlas. A code in the query is in Vercel's
request log before any script runs, and only the `#` prevents that.

**Alternatives rejected:** Joining the two on Glass Atlas, which would need another request in the
contract; keeping the old conversation current, which would make the link pointless; clearing the old
messages, which would lose them without asking; and asking the visitor to choose.

**Affects:** [`ARCHITECTURE.md`](ARCHITECTURE.md), [`TESTING.md`](TESTING.md), the link on Glass Atlas

### RESOLVED-13 — An Entrance In Place Of The Boot Screen

**Resolved:** 2026-12-30. Changes the first view in RESOLVED-09, on computers.

**Decision:** The first visit to the site's own address asks where to start: the desktop, the page, or
the blog. Three equal icons in one row, each with a line that says what it is.

- A choice between the desktop and the page is remembered for 30 days, also when it is made with the
  switch. The blog is another site, so it is never remembered.
- Links to a project or a section, phones, and people who arrive with a conversation from Glass Atlas
  go straight in, as before.
- Whoever had chosen a view before this keeps it, for 30 days from their next visit. They used the
  switch to get it, so asking again would only be in their way.
- The boot screen is gone everywhere. A link to a project now shows it at once.

**Why:** A visitor with little time didn't know that there was a page to read, and the boot screen
made everyone wait for nothing. This takes its place, and what is waited for is the visitor's choice.

**Alternatives rejected:** Pictures of the three sites instead of icons; the blog in a row of its own;
keeping the boot screen for direct links, which would hold up someone who asked for one thing; and an
entry in the history for the entrance, which would make Back ask again.

**Affects:** [`PRD.md`](PRD.md), [`ARCHITECTURE.md`](ARCHITECTURE.md), [`styling.md`](styling.md),
[`macos-redesign.md`](macos-redesign.md), [`TESTING.md`](TESTING.md)
