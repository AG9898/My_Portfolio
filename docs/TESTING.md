# TESTING.md — Verification Reference

Canonical source for how to verify changes. Code conventions that affect test structure live in [`CONVENTIONS.md`](CONVENTIONS.md).

---

## Quick Start

```bash
npm run test
npm run lint
npx tsc --noEmit
npm run build
```

There is no end-to-end test framework yet.

---

## Test Stacks

| Stack | Tool | Version | Location | Run Command |
|---|---|---|---|---|
| Unit | Vitest, in Node | `3.2` | `src/**/*.test.{ts,tsx}` | `npm run test` (runs once) |
| Lint | ESLint / Next.js config | See `package.json` | `src/` and config files | `npm run lint` |
| Build | Next.js production build | `14.2.5` | App Router project | `npm run build` |
| Browser checks | Manual or Playwright when available | N/A | Running dev server | Project-specific |

---

## What Is Covered

- `npm run test` checks what a visit shows first and for how long a choice is remembered, the window reducer where it closes, minimizes and brings back several windows, and the guide: its actions, what it reads from the API, its text and links, the pace of an arriving answer, the saved conversation, and its published content file.
- `npm run lint` checks ESLint and Next.js lint rules. In a git worktree inside the main checkout it can stop on a plugin conflict between the two `.eslintrc.json` files. Use `ESLINT_USE_FLAT_CONFIG=false npx eslint --no-eslintrc -c .eslintrc.json --resolve-plugins-relative-to . --ext .ts,.tsx,.mts src` there.
- `npm run build` checks TypeScript integration, route compilation, production bundling, and static build errors.

Not covered yet:
- Unit tests for the rest of the reducer: opening, snapping, dragging and the address.
- End-to-end interaction tests for window dragging, snapping, minimizing, and route focus.
- Visual regression tests for the desktop and the page view.
- Automated accessibility tests (axe-core or similar) for focus ring visibility, aria attributes, and keyboard operability.

---

## Accessibility Verification Checklist (V1_011A)

Run manually when shell chrome changes:

- [ ] Tab through Dock — each icon receives a visible focus ring before activation.
- [ ] Tab through desktop shortcut column — each shortcut receives a visible focus ring.
- [ ] Tab through menu bar — portfolio menu, app name, File, Edit, View, Window, Help triggers all receive visible focus rings; Enter opens the menu; arrow keys navigate items; Escape closes.
- [ ] Tab to theme toggle button — focus ring visible; Enter toggles theme.
- [ ] Open a window; Tab to traffic lights — close, minimize, maximize each receive a visible outline ring.
- [ ] Right-click (or keyboard activate) the green traffic light — snap context menu opens, first enabled item is focused; ArrowDown/Up navigates; Escape closes.
- [ ] Confirm screen reader announces window title on focus (role="dialog" aria-label, without aria-modal).

---

## Entrance Checklist

Run in Chromium and WebKit against a production build when the entrance, the views or the inline scripts change. Everywhere else, open `/` with `portfolio-view` set to `desktop` in `localStorage`.

- [ ] A first visit to `/` shows it from 768 to 1920px wide and at 1366×768, in one row and without scrolling, light and dark.
- [ ] `/page`, `/bfr`, `/cv`, `/#weather`, `/#handoff=<code>`, a phone, and scripts turned off skip it.
- [ ] Desktop and Page open in under a second, focus is in the window or on the introduction, and a reload doesn't ask again. With the stored time 31 days back, it does. The switch renews the time.
- [ ] Blog opens in the same tab. Back shows the entrance at rest, also from the browser's memory. Playwright's Chromium turns that memory off: use Chrome with `ignoreDefaultArgs: ["--disable-back-forward-cache"]`.
- [ ] Ctrl or middle click on Blog opens a new tab and leaves this one alone.
- [ ] Back after choosing Page leaves the site, and Forward returns to the page.
- [ ] Tab reaches the three choices and nothing else. Arrows, Enter and Space work.
- [ ] With storage blocked it shows, and a choice holds through a reload.
- [ ] With the processor slowed six times, no recorded frame shows a view before the entrance, the entrance before a view, or the other theme. A press before the scripts have loaded still counts.
- [ ] Reduced motion: only short fades.

---

## Test File Inventory

| File | What it checks |
|---|---|
| `src/app/components/View/viewScript.test.ts` | Runs the inline scripts as the browser would: where the entrance shows and who skips it, 30 days, values from before there was a date, broken values, and blocked or full storage |
| `src/app/components/Guide/guideActions.test.ts` | `parseGuideAction` for each action, unknown ids, missing fields, limits, and names such as `__proto__` |
| `src/app/components/Guide/guideCommands.test.ts` | What each command does and says with windows open, minimized, maximized and none, and on the page |
| `src/app/components/Guide/guidePlacement.test.ts` | Tidying one to all windows at five screen sizes: on screen, clear of the pane, every title bar in reach |
| `src/app/components/WindowManager/windowReducer.test.ts` | Focus after closing or minimizing several, and bringing them back |
| `src/app/components/Guide/guideApi.test.ts` | Against a stand-in for the API: events split at any byte, unknown and broken events, every way an answer ends, commands that come with words or without an end, stopping, the token with and without storage, the order of requests, exchanging a code and getting one |
| `src/app/components/Guide/guideHandoff.test.ts` | The inline script that takes the code out of the address, that it is given out once, and the referrer rule in `next.config.js` |
| `src/app/components/Guide/guideReturn.test.ts` | A press on a link to Glass Atlas: what happens during the press, the address with and without a code, the two seconds, and when the browser follows the plain link. Which messages from the window of Glass Atlas get an answer |
| `src/app/components/Guide/GuideText.test.tsx` | Markdown in replies, HTML shown as text, which addresses may be linked, and that a sample cut after any character shows the beginning of the finished one |
| `src/app/components/Guide/guidePacing.test.ts` | With time passed by hand: even steps of whole words, the longest delay for uneven lumps, the end of an answer, reduced motion, a hidden tab and stopping |
| `src/app/components/Guide/guideConversation.test.ts` | Saving and restoring, expiry, a conversation that comes from Glass Atlas, also for the second time, finding written answers, `settleAction`, and the words for the daily limit |
| `src/app/components/Guide/guideContent.test.tsx` | `/guide-content.json`: every registry entry is in it, its text is on the page it names, links are on a page, answers and tours use real places and figures, nothing private gets through, and its size |

The content test renders each window page to HTML at each section and looks for every statement in the file. Text a visitor reaches by using a control isn't in that HTML, so it is listed in `BEHIND_CONTROLS`, taken from the same data. Add to that list only for such text.

---

## Guide Checklist

Needs `NEXT_PUBLIC_GUIDE_API_URL` at build time, pointing at Glass Atlas running with `NODE_ENV=development`, or at a stand-in that follows `docs/GUIDE_API.md` there.

Run at 1440×900, 1280×720, 1024×768, and 390×844, in both themes:

- [ ] Without the variable there is no button and no request. With it, nothing is requested until a question that has no written answer.
- [ ] The window opens before the text arrives, and once. Three dots show at once, and the first words take their place without a jump.
- [ ] With a stand-in that sends 3 to 200 characters every 20 to 600 ms, the text flows in evenly. No `**`, `](`, `|--` or fence shows in any frame, and no word that shows moves. The links under a reply come after its text.
- [ ] A small scroll up while text arrives is left alone, also a slow one on a trackpad. Back at the end, it follows again.
- [ ] Closing and opening the pane during an answer, and a hidden tab, hold nothing back.
- [ ] A long answer on a phone-sized page with the processor slowed four times has no frame over 50 ms.
- [ ] Stop keeps exactly what shows, also after a reload.
- [ ] Stop ends an answer and leaves a draft alone. Pressing Enter twice, or double-clicking Send, asks once.
- [ ] The daily limit, no connection, an answer cut off and a broken service each say what happened. The question stays, and a suggested question and the tour still work, also offline.
- [ ] A reload keeps the conversation without a request. Starting over clears it here and on Glass Atlas.
- [ ] HTML in a reply shows as text, and a link to an unlisted address is only words.
- [ ] Focus stays in the pane after a suggestion, Stop, Try again, Start over and the end of a tour.
- [ ] Every app and section in the registry opens from a typed request, at the right section. Check the CV by where it has scrolled to, the first time it opens and again.
- [ ] A window opened by the guide does not sit under the pane.
- [ ] "What is this built with?" answers for the focused window.
- [ ] Two windows open side by side when a comparison is asked for.
- [ ] Commands, at 1024, 1440 and 1920 wide, with a stand-in that sends each one without words: they move windows as the buttons do, and the line says what happened, also with nothing open, minimized or already maximized.
- [ ] The same command with words in the answer, with an unknown app or field, or in an answer that breaks off, does nothing.
- [ ] "Reopen them" and "Bring them back" restore size, place, order, section and scroll, once. After a reload the line is there without its button.
- [ ] After closing everything the address is `/`, a reload opens no window, and Back opens the last one. Home, opened from there, does come back after a reload.
- [ ] With many windows minimized, the Dock and the pane don't overlap.
- [ ] A tour opens its first stop, then moves only on Next or Back; Stop ends it and leaves windows open.
- [ ] An action naming an unknown app or section is ignored and the reply still shows.
- [ ] Typing focus stays in the message box after an action, also for Cloo, which takes focus when it is opened any other way.
- [ ] axe-core finds nothing serious in the pane: at the start, with an answer and its links, after a failure, and during a tour.
- [ ] `/bfr#handoff=<code>` and `/bfr?handoff=<code>`, on a first visit: no entrance, BFR clear of the pane, the conversation under "Continued from Glass Atlas", nothing left in the address bar, and one exchange, also in `npm run dev`. Check in WebKit too.
- [ ] With an earlier guide conversation in the tab, both show, and the next question belongs to the new one.
- [ ] Going back to Glass Atlas, asking more and coming again shows each message once.
- [ ] On arrival focus is on the pane and only the line about the conversation is announced. After an earlier key press or click, focus stays where it was. Wait two seconds before running a script in the page: Playwright's own count as a click.
- [ ] A used code, and no connection, open an ordinary guide with one line about it.
- [ ] No request except the first page's and the exchange's body has the code, in its address or its `Referer`.
- [ ] A link to Glass Atlas in a reply opens `/ask` there with the conversation, and one to a note opens the note. Pressed twice, nothing is there twice. Keep the browser's pop-up blocker on: Playwright turns it off in Chromium unless you leave out `--disable-popup-blocking`.
- [ ] With no answer to `/api/guide/return`, on a phone and with Ctrl held down, the plain address opens.
- [ ] A question asked in the Glass Atlas window opens in a new tab with the conversation, and is asked once. This needs both sites under their real names over HTTPS, because each checks the other's exact origin.
- [ ] With the API blocked, the rest of the desktop works and the pane explains itself.
- [ ] On the page and on a phone, commands for windows say there are none, and light and dark works.
- [ ] On the page and on a phone, actions scroll to the right section and ring the right spot, and the input does not trigger zoom.
- [ ] Reduced motion: no smooth scrolling, no pulsing spotlight, still dots, and text as it arrives.

---

## Page View Checklist

- [ ] At 360, 390, 768, 1024, 1440 and 1920px, light and dark: nothing scrolls sideways, and text is at least 4.5:1, including the name over the wallpaper.
- [ ] From every window, Page lands on its section. From every section, Desktop opens its window at the matching tab. Back returns to the same line.
- [ ] `/page#bfr-stack`, `/#weather` and a reload open the page at that place. `/bfr` opens the window on a computer and the section on a phone.
- [ ] A chosen view is remembered for 30 days. Narrowing below 768px shows the page at the same content, and widening brings the desktop back.
- [ ] With scripts off, every address shows the whole page, and no control is left that does nothing.
- [ ] With reduced motion, switching and scrolling are instant and the cat is still.
- [ ] Every guide request works on the desktop, the page and a phone. What it points at is not under the pane or the sheet, and the conversation survives a switch.
- [ ] Changing a figure in a data file changes both views.
- [ ] The assistant's button covers no text or control while reading, at any width, and Contact can be read above the open pane.
- [ ] At 1440px, a closed project sheet is about one screen tall.
- [ ] Filling a project's `why` puts it first in the account; clearing it leaves no gap.
- [ ] No money amount and no phone number appears in either view, apart from the made-up trip in Waypoint's pictures.

---

## Window State Edge Case Checklist (V1_011C)

Run manually after any window manager change:

- [ ] Open a window, close it, open again — geometry and title are correct; no duplicate window.
- [ ] Minimize a window, then close a second open window — `focusedId` does not point to the minimized window; next focused window is a visible (non-minimized) one.
- [ ] Minimize a project window — it shrinks to the end of the Dock, waits there as a small window, and a click brings it back where it was scrolled to.
- [ ] Maximize a window 5+ times by toggling the green button — window consistently fills desktop area, then restores to previous geometry.
- [ ] Snap left, then snap right, then restore — geometry returns to the pre-snap position each time.
- [ ] Open two windows; close the focused one — the remaining window gains focus automatically.
- [ ] Navigate directly to `/projects` in the browser — projects window opens with desktop shell fully mounted; no duplicate window.
- [ ] Navigate from `/projects` to `/about` via the URL bar — about window opens; projects window remains open but unfocused.

---

## Window Contents Checklist

Run at 1000, 900, 780, 460 and 340px of window width, in both themes:

- [ ] Every section is reachable, by tabs or by the pop-up menu.
- [ ] Exactly one element scrolls vertically, and nothing scrolls or spills sideways.
- [ ] Text meets 4.5:1 against what is behind it.
- [ ] Tab reaches every control with a visible ring; arrow keys move between tabs.
- [ ] A screenshot opens to fill its window, and Escape returns focus to it.
- [ ] The interactive panes work by mouse and keyboard at 340px: BFR's services diagram and activity chart, the digit span sample, PigeonCoop's inspector, the note map, Cloo's attention queue, and buddy's pet and size controls.
- [ ] Dated figures still show their date, and samples are labelled as samples.
- [ ] Reduced motion: the pet, terminal, and Cloo drawing are still, and say the same thing.

---

## Waypoint Phone Checklist

At 340, 390, 768, 1024, 1440 and 1920px, light and dark, on the page and in the phone's window:

- [ ] Nothing is requested from the demo's address before "Try it" or "Open the phone".
- [ ] Started: the app fills the screen exactly, the buttons follow where it is, and Start over returns to Today.
- [ ] With the demo stopped: the picture comes back with a message and Try again.
- [ ] A production build without an address: no "Try it", the window's button says "See the screens", the pictures change by screen and theme, and `localhost` is nowhere in the built files.
- [ ] The page scrolls with the pointer over the phone. Tab goes into the frame, out the other side, and "Skip past the app" passes it.
- [ ] The two windows open, close, minimize and come forward in any order, at 768, 1024, 1366 by 768, 1440 and 1920. The phone never covers the reading where both fit, never leaves the screen, and is never opened twice.
- [ ] A minimized phone waits at the end of the Dock and comes back with the app still running. Closing it stops the app.
- [ ] Focus goes into the phone when it opens and back to its button when it closes.
- [ ] Switching to the page and back with the phone open works.
- [ ] On a phone, "Try it" opens a new tab without `?frame=1`.
- [ ] The phone's window opens clear of the dock on screens 768 and 900px high.
- [ ] No picture or word gives the app's address, its repository, a real date or traveller, or a price source.

---

## Cloo Showcase Checklist

Run manually when the implemented `/cloo` showcase or its shell integration changes:

- [ ] Direct `/cloo` entry opens exactly one centered `900x600` Cloo window and preserves the desktop shell.
- [ ] Opening Cloo on a desktop/fine-pointer layout focuses the command input, shows a visible ready-to-type hint, and accepts `help` immediately; coarse-pointer layouts require a deliberate tap.
- [ ] The Workspace and Status sections clearly identify the experience as an interactive product simulation and Cloo as pre-alpha.
- [ ] `help`, `about`, `features`, `stack`, `architecture`, `status`, `github`, `clear`, and `reset` return deterministic local results; unknown input is rendered as text and cannot execute code or network requests.
- [ ] `github` adds a normal `https://github.com` link without navigating automatically; repeated commands retain no more than 80 transcript entries, 30 history entries, or 120 input characters.
- [ ] Up/Down history, Tab completion, text selection, copy, IME input, and focused-input `Ctrl+L` clearing work without document-wide keyboard capture.
- [ ] Each completed command produces one concise polite live-region update; transcript rendering does not announce output character by character.
- [ ] Supported `C-b` split, focus, zoom, tab, and detach actions match [`CLOO.md`](CLOO.md); unsupported prefix keys recover cleanly.
- [ ] Every prefix action, section, reset, GitHub link, and reattach action is reachable through ordinary labelled controls.
- [ ] A fifth pane or fifth tab is rejected with a concise limit hint; directional movement never leaves focus pointing at a missing pane.
- [ ] Detach and reattach preserve tabs, panes, transcripts, focus, and zoom; reset restores the documented one-tab, one-pane initial workspace.
- [ ] Resize toward `320x200` keeps the focused pane, status, commands, and recovery controls usable without unreadable fixed-width panes.
- [ ] Reduced motion removes automatic typing and simplifies layout motion without hiding state changes.
- [ ] Below `md`, the hidden desktop simulator does not type, animate, autofocus, or consume keys behind the page view.
- [ ] Light and dark portfolio themes preserve themed macOS chrome while the Cloo product surface remains intentionally dark.
- [ ] Cloo appears once as the sixth Dock app with its app icon; magnification, tooltip, open indicator, click-to-open/focus/restore, and source animation work, and no Cloo desktop shortcut or Get Info entry appears.

---

## Writing New Tests

- Vitest stays on version 3 while `@types/node` is on 20: version 5 needs 22. It has no DOM, so test logic and server-rendered markup with it, not interaction.
- Prioritize unit tests for window reducer behavior before testing animation details.
- Prefer behavior-level browser tests for desktop shell workflows: open app, focus app, minimize, restore, close, direct URL entry, and switching to the page view.
- Keep visual tests tolerant of animation timing unless the test is explicitly about motion behavior.
