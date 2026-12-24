/**
 * buddyData.ts — Data constants for the buddy portfolio page.
 *
 * Sourced from:
 *   /projects/buddy/pets/default/pet.json   — animation state machine
 *   /projects/buddy/docs/CLI.md             — command contract and terminal UX
 *   /projects/buddy/src/cli/output.ts       — ANSI output format and banner
 *   /projects/buddy/README.md               — project overview and architecture
 *   /projects/buddy/docs/ARCHITECTURE.md    — system topology
 *   /projects/buddy/package.json            — dependencies
 */

// ── Sections and links ────────────────────────────────────────────────────────

export type BuddySection = "overview" | "features" | "stack" | "links"

export const BUDDY_SECTIONS: { id: BuddySection; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "features", label: "Features" },
  { id: "stack", label: "How it's built" },
  { id: "links", label: "Install" },
]

export const BUDDY_LINKS = {
  npm: {
    href: "https://www.npmjs.com/package/@ag9898/buddy",
    label: "npmjs.com/package/@ag9898/buddy",
  },
  github: { href: "https://github.com/AG9898/buddy", label: "github.com/AG9898/buddy" },
}

export const BUDDY_INSTALL = "npm install -g @ag9898/buddy"

/** Backticks mark the commands. */
export const BUDDY_AFTER_INSTALL =
  "Then run `buddy hooks install` to connect it to your agent, and `buddy start` to see it."

export type PetId = "ragdoll" | "penguin"

/** The two pets that ship with buddy. */
export const PETS: { id: PetId; name: string; sheet: string }[] = [
  { id: "ragdoll", name: "Ragdoll", sheet: "/buddy/spritesheet.webp" },
  { id: "penguin", name: "Penguin", sheet: "/buddy/penguin.webp" },
]

// ── What the agent does, and what the pet does about it ───────────────────────

export const AGENT_EVENTS: { event: string; label: string; petState: string; action: string }[] = [
  { event: "UserPromptSubmit", label: "You send a prompt", petState: "jumping", action: "jumps" },
  { event: "PreToolUse", label: "A tool starts", petState: "running", action: "gets to work" },
  { event: "PostToolUse", label: "The tool finishes", petState: "idle", action: "sits back down" },
  { event: "PermissionRequest", label: "It needs permission", petState: "waiting", action: "waits for you" },
  { event: "Stop", label: "The agent stops", petState: "waving", action: "waves" },
]

// ── Features ──────────────────────────────────────────────────────────────────

export interface Feature {
  title: string
  result: string
  detail: string
}

export const FEATURES: Feature[] = [
  {
    title: "It stays out of the way",
    result: "It floats above your windows, and clicks go straight through it.",
    detail:
      "The window has no frame or taskbar button, and never takes focus. It only becomes clickable while the pointer is over the cat.",
  },
  {
    title: "It remembers where you put it",
    result: "Its place and size are the same after a restart.",
    detail:
      "They're saved when you finish moving it, when your displays change and when it closes. If a monitor has gone, the cat moves to the nearest one that's left.",
  },
  {
    title: "It works from inside WSL",
    result: "Your agent can run in Linux while the cat stays on Windows.",
    detail:
      "The command detects which side it is on. In WSL, a small Rust program passes each event across to Windows over localhost, so there are no ports to forward. For now you build that program from source; an npm version is planned.",
  },
  {
    title: "Only your tools can move it",
    result: "Every update needs a token kept on your machine.",
    detail:
      "The pet listens on 127.0.0.1:7777. A request without the right token is refused with a 401, which keeps other local programs out.",
  },
  {
    title: "You can hatch your own",
    result: "Describe a pet, and Codex draws it.",
    detail:
      "buddy hatch hands the drawing to Codex, so buddy never holds any image credentials. It checks the animation file and spritesheet that come back before adding the new pet.",
  },
  {
    title: "Errors say what to do next",
    result: "buddy doctor helps when something isn't working.",
    detail:
      "It checks the app, the token and the hooks. Output falls back to plain text in CI, or when colour is turned off.",
  },
]

export const BUDDY_ROUTE: { name: string; detail: string }[] = [
  {
    name: "A hook in Claude Code or Codex",
    detail: "Fires when something happens, such as a tool starting. buddy hooks install writes them for you.",
  },
  {
    name: "The Rust bridge, if you are in WSL",
    detail: "Reads the token and sends the event across to Windows.",
  },
  {
    name: "A local server inside Electron",
    detail: "Checks the token and decides which animation the event means.",
  },
  {
    name: "The Svelte window",
    detail: "Plays the animation it's told to. It knows nothing about agents or hooks.",
  },
]

export const STACK_GROUPS: { label: string; items: string[] }[] = [
  { label: "Command line", items: ["Node.js 18+", "TypeScript 5.7", "commander 12", "Vite"] },
  { label: "Desktop app", items: ["Electron 35", "electron-vite 3", "electron-builder 25"] },
  { label: "The pet", items: ["Svelte 5", "Vite 6", "CSS spritesheet, 8 by 9 frames"] },
  { label: "WSL bridge", items: ["Rust", "built with cargo"] },
  { label: "Testing", items: ["Vitest 2", "Playwright", "svelte-check"] },
]

// ── Terminal demo script ───────────────────────────────────────────────────────

export interface TerminalEntry {
  command: string
  output: string[]
  petState: string
}

/** Canonical Buddy ASCII logo from docs/CLI.md, used as the banner. */
export const BUDDY_BANNER = `    ____            __    __
   / __ )__  ______/ /___/ /_  __
  / __  / / / / __  / __  / / / /
 / /_/ / /_/ / /_/ / /_/ / /_/ /
/_____/\\__,_/\\__,_/\\__,_/\\__, /
                        /____/`

/** Windows floating desktop pet */
export const BUDDY_TAGLINE = "Windows floating desktop pet"

const RULE = "────────────────────────────────────────"

/** Wording from version 1.0.3, shortened where noted. */
export const TERMINAL_SCRIPT: TerminalEntry[] = [
  {
    command: "buddy start",
    output: ["✔ buddy started."],
    petState: "running",
  },
  {
    // Leaves out the runtime path and the pointer to buddy doctor.
    command: "buddy hooks install",
    output: [
      RULE,
      "  ✔  claude-code",
      "       5 installed",
      "  ✔  codex-cli",
      "       5 installed",
      RULE,
      "✔ Hooks installed (10 new, 0 already present).",
    ],
    petState: "waiting",
  },
  {
    command: "buddy pets list",
    output: [
      "✔ 2 pet(s) available.",
      "  → default: Ragdoll (packaged)",
      "  → penguin: Penguin (packaged)",
    ],
    petState: "idle",
  },
  {
    command: "buddy state waving",
    output: ["✔ State updated.", "  → State: waving"],
    petState: "waving",
  },
]

// ── Pet animation state map ────────────────────────────────────────────────────

export interface AnimationFrame {
  row: number
  col: number
  ms: number
}

export interface AnimationState {
  frames: AnimationFrame[]
  once?: boolean
  fallback?: string
}

/**
 * PET_ANIMATION_STATES — derived from /projects/buddy/pets/default/pet.json.
 * Spritesheet: 8 columns × 9 rows, 192×208 px per frame.
 */
export const PET_ANIMATION_STATES: Record<string, AnimationState> = {
  idle: {
    frames: [
      { row: 0, col: 0, ms: 280 },
      { row: 0, col: 1, ms: 110 },
      { row: 0, col: 2, ms: 110 },
      { row: 0, col: 3, ms: 140 },
      { row: 0, col: 4, ms: 140 },
      { row: 0, col: 5, ms: 320 },
    ],
  },
  "running-right": {
    frames: [
      { row: 1, col: 0, ms: 120 },
      { row: 1, col: 1, ms: 120 },
      { row: 1, col: 2, ms: 120 },
      { row: 1, col: 3, ms: 120 },
      { row: 1, col: 4, ms: 120 },
      { row: 1, col: 5, ms: 120 },
      { row: 1, col: 6, ms: 120 },
      { row: 1, col: 7, ms: 220 },
    ],
  },
  "running-left": {
    frames: [
      { row: 2, col: 0, ms: 120 },
      { row: 2, col: 1, ms: 120 },
      { row: 2, col: 2, ms: 120 },
      { row: 2, col: 3, ms: 120 },
      { row: 2, col: 4, ms: 120 },
      { row: 2, col: 5, ms: 120 },
      { row: 2, col: 6, ms: 120 },
      { row: 2, col: 7, ms: 220 },
    ],
  },
  waving: {
    frames: [
      { row: 3, col: 0, ms: 140 },
      { row: 3, col: 1, ms: 140 },
      { row: 3, col: 2, ms: 140 },
      { row: 3, col: 3, ms: 280 },
    ],
    once: true,
    fallback: "idle",
  },
  jumping: {
    frames: [
      { row: 4, col: 0, ms: 140 },
      { row: 4, col: 1, ms: 140 },
      { row: 4, col: 2, ms: 140 },
      { row: 4, col: 3, ms: 140 },
      { row: 4, col: 4, ms: 280 },
    ],
    once: true,
    fallback: "idle",
  },
  failed: {
    frames: [
      { row: 5, col: 0, ms: 140 },
      { row: 5, col: 1, ms: 140 },
      { row: 5, col: 2, ms: 140 },
      { row: 5, col: 3, ms: 140 },
      { row: 5, col: 4, ms: 140 },
      { row: 5, col: 5, ms: 140 },
      { row: 5, col: 6, ms: 140 },
      { row: 5, col: 7, ms: 240 },
    ],
  },
  waiting: {
    frames: [
      { row: 6, col: 0, ms: 150 },
      { row: 6, col: 1, ms: 150 },
      { row: 6, col: 2, ms: 150 },
      { row: 6, col: 3, ms: 150 },
      { row: 6, col: 4, ms: 150 },
      { row: 6, col: 5, ms: 260 },
    ],
  },
  running: {
    frames: [
      { row: 7, col: 0, ms: 120 },
      { row: 7, col: 1, ms: 120 },
      { row: 7, col: 2, ms: 120 },
      { row: 7, col: 3, ms: 120 },
      { row: 7, col: 4, ms: 120 },
      { row: 7, col: 5, ms: 220 },
    ],
  },
  review: {
    frames: [
      { row: 8, col: 0, ms: 150 },
      { row: 8, col: 1, ms: 150 },
      { row: 8, col: 2, ms: 150 },
      { row: 8, col: 3, ms: 150 },
      { row: 8, col: 4, ms: 150 },
      { row: 8, col: 5, ms: 280 },
    ],
  },
}

// ── Copy ─────────────────────────────────────────────────────────────────────
// Read by both the window and the page view, so neither can drift.

export const BUDDY_LEAD =
  "I made buddy for fun. It's a pixel cat that sits on your Windows desktop and acts out what Claude Code or Codex is doing. It jumps when you send a prompt, and waves when the agent stops."

export const BUDDY_MOVES = AGENT_EVENTS.map((item) => ({
  label: item.label,
  value: `It ${item.action}`,
}))

export const BUDDY_NOTES = [
  {
    title: "Getting from Linux to Windows.",
    detail:
      "The agent might be running in WSL, which is Linux inside Windows, while the cat is on the Windows side. A small Rust program passes each event across.",
  },
  {
    title: "Staying out of the way.",
    detail: "The cat stays on top of your other windows, but you can click through everything except the cat.",
  },
] as const

export const BUDDY_FACTS: { label: string; value: string }[] = [
  { label: "Works with", value: "Claude Code and Codex, through the same five events" },
  { label: "Pets", value: "A ragdoll cat and a penguin, or one you hatch" },
  { label: "Version", value: "1.0.3, on npm since 4 August 2026" },
  {
    label: "Runs on",
    value:
      "Windows 10 and 11. Agents in WSL also need the bridge, which you build from source until its planned npm release",
  },
]

export const BUDDY_DOES = {
  title: "What buddy does",
  lead: "How it behaves on your desktop, and the tools that come with it.",
} as const

export const BUDDY_BUILT = {
  title: "How buddy is built",
  lead: "One part listens for events from the agent and another part draws the cat. The first tells the second which animation to play.",
} as const
