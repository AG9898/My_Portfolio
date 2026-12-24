/** Typed, UI-free source of truth for the Cloo portfolio simulation. */

export type ClooCommandName =
  | "help"
  | "about"
  | "features"
  | "stack"
  | "architecture"
  | "status"
  | "github"
  | "clear"
  | "reset";

export type ClooCommandResult =
  | { kind: "text"; lines: readonly string[] }
  | { kind: "link"; linkId: "github"; lines: readonly string[] }
  | { kind: "clear" }
  | { kind: "reset" };

export interface ClooCommand {
  name: ClooCommandName;
  summary: string;
  result: ClooCommandResult;
}

/** Shown in the window's toolbar. Ids match the guide registry. */
export type ClooSection = "workspace" | "overview" | "features" | "stack" | "status";

export const CLOO_SECTIONS: readonly { id: ClooSection; label: string }[] = [
  { id: "workspace", label: "Workspace" },
  { id: "overview", label: "Overview" },
  { id: "features", label: "Features" },
  { id: "stack", label: "How it's built" },
  { id: "status", label: "Status" },
];

export interface ClooFeature {
  title: string;
  /** What it means for the person using it. */
  result: string;
  detail: string;
}

export interface ClooStackGroup {
  label: string;
  items: readonly string[];
}

export interface ClooArchitectureLayer {
  label: string;
  detail: string;
}

export interface ClooTranscriptEntry {
  id: string;
  kind: "system" | "command" | "output";
  text: string;
}

export const CLOO_PROJECT = {
  name: "cloo",
  label: "Interactive product simulation",
  status: "Pre-alpha",
  license: "MIT",
  platform: "Linux x64",
  lead:
    "Cloo is an open-source terminal app for running several coding agents side by side. I wanted to see if I could make a more personal terminal, with the things I liked from others such as tmux and opencode. It's still at an early stage.",
  overview:
    "Panes, tabs and sessions work today. A background process on your own machine runs everything, and the window only displays it. If you close the window your agents keep working, and when you open it again everything is where you left it.",
  audience:
    "I made it for one developer with Codex, Claude Code and a few ordinary shells open at the same time. The default keys follow tmux, so they'll be familiar if you've used that.",
} as const;

/** Above the simulation, so nobody takes it for the real thing. */
export const CLOO_WORKSPACE_NOTE = `${CLOO_PROJECT.label}. Cloo itself is ${CLOO_PROJECT.status.toLowerCase()} and runs on ${CLOO_PROJECT.platform}.`;

export const CLOO_STATUS = {
  runtime:
    "You can leave a session running and come back to it. Panes, tabs, copy mode, agent profiles and signals from agents are built and tested too.",
  distribution:
    "Version 0.0.4 has been on npm since 4 August 2026, as clooterminal. It adds a cloo command.",
  platform:
    "Ready-built for Linux x64. macOS and Linux on ARM build from source, and Windows is not planned for version 1.",
} as const;

export const CLOO_FEATURES: readonly ClooFeature[] = [
  {
    title: "Sessions that keep running",
    result: "Close the terminal, come back later, and pick up the same session.",
    detail:
      "The background process holds the running programs, their output, the scrollback and the layout. A window connects to it and can disconnect at any time. More than one window can show the same session.",
  },
  {
    title: "Panes and tabs",
    result: "Split, move, resize and zoom from the keyboard, much as in tmux.",
    detail:
      "Ctrl+B is the prefix. Splits are stored as proportions, so a layout keeps its shape when the terminal is resized instead of collapsing.",
  },
  {
    title: "Seeing which agent needs you",
    result: "You can tell without reading every pane.",
    detail:
      "Profiles start Codex, Claude Code or a plain shell with a name and a task. Every signal says where it came from.",
  },
  {
    title: "Ordinary terminal programs",
    result: "Editors, pagers and full-screen tools run inside a pane.",
    detail:
      "Terminal emulation is built on alacritty_terminal. Paste, focus, mouse and alternate-screen modes are passed through, and your terminal is put back the way it was when Cloo exits.",
  },
  {
    title: "Looks are set for each window",
    result: "Two windows on one session can look different.",
    detail:
      "The background process sends only text and positions. Frames, focus, themes and motion are drawn by whichever window is attached, so a visual setting never changes the session.",
  },
] as const;

export const CLOO_STACK: readonly ClooStackGroup[] = [
  {
    label: "Language and runtime",
    items: [
      "Rust 2024 edition (minimum Rust 1.85)",
      "Tokio actor-shaped async runtime",
      "Linux PTYs and Unix domain sockets via libc",
    ],
  },
  {
    label: "Rust workspace crates",
    items: [
      "cloo: CLI and composition root",
      "cloo-server: daemon, PTY reactor, sessions, and damage tracking",
      "cloo-client: attach loop, raw mode, rendering, input, and themes",
      "cloo-core: session, tab, pane, layout, profile, keymap, and config models",
      "cloo-proto: versioned wire types and length-framed transport",
      "cloo-term: isolated alacritty_terminal emulation wrapper",
    ],
  },
  {
    label: "Core dependencies",
    items: [
      "alacritty_terminal (exactly pinned terminal backend)",
      "Serde + Postcard (typed local protocol)",
      "TOML (configuration parsing)",
      "Regex (server-owned copy-mode search)",
    ],
  },
] as const;

export const CLOO_ARCHITECTURE: readonly ClooArchitectureLayer[] = [
  {
    label: "Your programs",
    detail: "Codex, Claude Code, a shell. Each runs in its own Linux pseudo-terminal.",
  },
  {
    label: "Background process",
    detail:
      "One task per session makes every change in order. It owns the screens, scrollback, tabs, panes and layout. There is no database.",
  },
  {
    label: "Unix socket",
    detail:
      "A versioned local protocol. A window gets a snapshot when it attaches, then only what changed.",
  },
  {
    label: "The window",
    detail:
      "Draws the frames, themes and overlays, reads your keys, and sends them back.",
  },
] as const;

export const CLOO_INSTALL = "npm install -g clooterminal";

export const CLOO_LINKS = {
  github: {
    label: "github.com/AG9898/cloo",
    href: "https://github.com/AG9898/cloo",
  },
} as const;

const ABOUT_LINES = [
  CLOO_PROJECT.lead,
  CLOO_PROJECT.overview,
  CLOO_PROJECT.audience,
] as const;

const FEATURE_LINES = CLOO_FEATURES.map(
  ({ title, result }) => `${title}: ${result}`,
);

const STACK_LINES = CLOO_STACK.flatMap(({ label, items }) => [
  `${label}:`,
  ...items.map((item) => `  ${item}`),
]);

const ARCHITECTURE_LINES = CLOO_ARCHITECTURE.map(
  ({ label, detail }) => `${label}: ${detail}`,
);

const STATUS_LINES = [
  `Status: ${CLOO_PROJECT.status}`,
  `Platform: ${CLOO_PROJECT.platform}`,
  `License: ${CLOO_PROJECT.license}`,
  CLOO_STATUS.runtime,
  CLOO_STATUS.distribution,
] as const;

export const CLOO_COMMAND_ORDER: readonly ClooCommandName[] = [
  "help",
  "about",
  "features",
  "stack",
  "architecture",
  "status",
  "github",
  "clear",
  "reset",
] as const;

export const CLOO_COMMANDS = {
  help: {
    name: "help",
    summary: "List the finite command catalog and simulated C-b controls.",
    result: {
      kind: "text",
      lines: [
        "Commands: help, about, features, stack, architecture, status, github, clear, reset",
        'Prefix controls: C-b %, C-b \", C-b h/j/k/l, C-b z, C-b c, C-b n/p, C-b d',
        "This is a simulation made for this portfolio, not a live shell or Cloo process.",
      ],
    },
  },
  about: {
    name: "about",
    summary: "Describe Cloo and its intended users.",
    result: { kind: "text", lines: ABOUT_LINES },
  },
  features: {
    name: "features",
    summary: "Show the implemented product foundations.",
    result: { kind: "text", lines: FEATURE_LINES },
  },
  stack: {
    name: "stack",
    summary: "Show the Rust workspace and core dependencies.",
    result: { kind: "text", lines: STACK_LINES },
  },
  architecture: {
    name: "architecture",
    summary: "Explain daemon, transport, client, and agent-signal boundaries.",
    result: { kind: "text", lines: ARCHITECTURE_LINES },
  },
  status: {
    name: "status",
    summary: "Report runtime, platform, and release status.",
    result: { kind: "text", lines: STATUS_LINES },
  },
  github: {
    name: "github",
    summary: "Offer the public source repository as a normal link.",
    result: {
      kind: "link",
      linkId: "github",
      lines: ["Cloo is public and MIT-licensed. Open the source repository:"],
    },
  },
  clear: {
    name: "clear",
    summary: "Clear the focused simulated transcript.",
    result: { kind: "clear" },
  },
  reset: {
    name: "reset",
    summary: "Restore the deterministic initial simulated workspace.",
    result: { kind: "reset" },
  },
} as const satisfies Record<ClooCommandName, ClooCommand>;

export const CLOO_BOUNDARY = "Nothing typed here runs on a real machine.";

export const CLOO_INITIAL_TRANSCRIPT: readonly ClooTranscriptEntry[] = [
  {
    id: "simulation-label",
    kind: "system",
    text: "Interactive product simulation | Pre-alpha | Linux x64",
  },
  {
    id: "simulation-boundary",
    kind: "system",
    text: CLOO_BOUNDARY,
  },
  {
    id: "welcome-command",
    kind: "command",
    text: "cloo status",
  },
  {
    id: "welcome-output",
    kind: "output",
    text: "Sessions, panes, tabs, reattaching and agent profiles work today.",
  },
  {
    id: "help-hint",
    kind: "system",
    text: "Type help and press Enter, or split the pane with the buttons above.",
  },
] as const;

// ─── Copy ─────────────────────────────────────────────────────────────────────
// Read by both the window and the page view, so neither can drift.

export const CLOO_NOTES = [
  {
    title: "Running ordinary programs.",
    detail:
      "Editors, mouse input, paste and full-screen programs all have to work inside a pane. When Cloo closes, it also has to put your own terminal back the way it was.",
  },
  {
    title: "Knowing when an agent needs you.",
    detail:
      "Cloo doesn't read an agent's output and guess, because the guess would often be wrong. It only shows a signal it was sent, and says who sent it.",
  },
] as const;

export const CLOO_ATTENTION = {
  title: "What Cloo does",
  text: "Panes that need input, have failed or are ready are listed in one queue. You can jump to one, or acknowledge it to take it off the list.",
  note: "A model with made-up panes. In Cloo, press Ctrl+B and then ! to open it.",
} as const;

export const CLOO_BUILT = {
  title: "How Cloo is built",
  lead: "Cloo has two parts, a background process and the windows that connect to it. Both run on your own machine, and there's no cloud service.",
} as const;

export const CLOO_STATUS_TITLE = "Where it stands";

export const CLOO_STATUS_FACTS = [
  { label: "Working", value: CLOO_STATUS.runtime },
  { label: "Platform", value: CLOO_STATUS.platform },
  { label: "Getting it", value: CLOO_STATUS.distribution },
  { label: "Licence", value: CLOO_PROJECT.license },
] as const;

export const CLOO_INSTALL_NOTE =
  "Expect rough edges. The newest changes, such as live redraw in every visible pane, are in the source and not in this version yet.";

export const CLOO_ROUTE = CLOO_ARCHITECTURE.map((layer) => ({
  name: layer.label,
  detail: layer.detail,
}));
