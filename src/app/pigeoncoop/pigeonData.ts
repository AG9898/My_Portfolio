// Typed, UI-free source for the /pigeoncoop window, and the sample session that
// its replay and inspector show. Facts follow the public repository as of
// 8 December 2026.

export type PigeonSection = "overview" | "inspector" | "features" | "stack" | "links";

export const PIGEON_SECTIONS: { id: PigeonSection; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "inspector", label: "Inspector" },
  { id: "features", label: "Features" },
  { id: "stack", label: "How it's built" },
  { id: "links", label: "Links" },
];

export const PIGEON_GITHUB = {
  href: "https://github.com/AG9898/PigeonCoop",
  label: "github.com/AG9898/PigeonCoop",
};

// ─── Sample session ───────────────────────────────────────────────────────────

export type TrackId = "session" | "plan" | "tasks" | "cycle1" | "cycle2" | "cycle3" | "request";

export type TrackState = "idle" | "active" | "done" | "quiet" | "waiting";

export const SESSION_TRACKS: { id: TrackId; name: string; before: string }[] = [
  { id: "session", name: "Session", before: "Not open" },
  { id: "plan", name: "Plan", before: "Not started" },
  { id: "tasks", name: "Task list", before: "Not started" },
  { id: "cycle1", name: "Task 1", before: "Not started" },
  { id: "cycle2", name: "Task 2", before: "Not started" },
  { id: "cycle3", name: "Task 3", before: "Not started" },
  { id: "request", name: "Your request", before: "None" },
];

/**
 * The built-in template: a plan, a task list, then a bounded loop with a fresh
 * worker for each task. Replaying is applying the first N records.
 */
export const SESSION_RECORDS: {
  text: string;
  from: string;
  changes: { track: TrackId; state: TrackState; label: string }[];
}[] = [
  {
    text: "A Claude Code session opens a recording",
    from: "assistant_report",
    changes: [{ track: "session", state: "active", label: "In contact" }],
  },
  {
    text: "The plan is written",
    from: "assistant_report",
    changes: [{ track: "plan", state: "done", label: "Done" }],
  },
  {
    text: "Three tasks go on the list",
    from: "artifact",
    changes: [{ track: "tasks", state: "done", label: "3 tasks" }],
  },
  {
    text: "A fresh worker takes the first task",
    from: "hook",
    changes: [{ track: "cycle1", state: "active", label: "Running" }],
  },
  {
    text: "Its tests finish with exit code 0",
    from: "hook",
    changes: [{ track: "cycle1", state: "active", label: "Running" }],
  },
  {
    text: "The worker reports success",
    from: "assistant_report",
    changes: [{ track: "cycle1", state: "done", label: "Success" }],
  },
  {
    text: "A second worker starts",
    from: "hook",
    changes: [{ track: "cycle2", state: "active", label: "Running" }],
  },
  {
    text: "The session goes quiet. Task 2 is not marked as failed",
    from: "contact_lost",
    changes: [
      { track: "session", state: "quiet", label: "No contact" },
      { track: "cycle2", state: "quiet", label: "Last seen running" },
    ],
  },
  {
    text: "It comes back, and the gap stays on the record",
    from: "hook",
    changes: [
      { track: "session", state: "active", label: "In contact" },
      { track: "cycle2", state: "active", label: "Running" },
    ],
  },
  {
    text: "You ask it to stop. Nothing has stopped yet",
    from: "control request",
    changes: [{ track: "request", state: "waiting", label: "Waiting" }],
  },
  {
    text: "The session receives your request",
    from: "hook",
    changes: [{ track: "request", state: "waiting", label: "Delivered" }],
  },
  {
    text: "The second worker reports success",
    from: "assistant_report",
    changes: [{ track: "cycle2", state: "done", label: "Success" }],
  },
  {
    text: "The loop stops. Task 3 never starts",
    from: "assistant_report",
    changes: [
      { track: "session", state: "done", label: "Stopped" },
      { track: "request", state: "done", label: "Applied" },
    ],
  },
];

/** Opens on the lost contact: the moment this record is for. */
export const QUIET_STEP = 8;

// ─── Inspector ────────────────────────────────────────────────────────────────

/** One record of each sort, under the field names in the project's own schemas. */
export const SAMPLE_RECORDS: {
  id: string;
  name: string;
  tag: string;
  purpose: string;
  fields: { label: string; value: string }[];
}[] = [
  {
    id: "command",
    name: "A command finishes",
    tag: "hook",
    purpose: "Recorded by the coding tool itself when the command finished.",
    fields: [
      { label: "source", value: "hook" },
      { label: "event_type", value: "command.completed" },
      { label: "command", value: "cargo test index" },
      { label: "exit_code", value: "0" },
      { label: "evidence", value: "hook_payload" },
    ],
  },
  {
    id: "worker",
    name: "A worker reports back",
    tag: "assistant_report",
    purpose: "This is what the worker said. It's kept as a report and never shown as proof.",
    fields: [
      { label: "source", value: "assistant_report" },
      { label: "status", value: "success" },
      { label: "checks", value: "cargo test index, passed" },
      { label: "docs", value: "updated" },
      { label: "files_changed", value: "src/index.rs" },
    ],
  },
  {
    id: "secret",
    name: "A secret is removed",
    tag: "redaction",
    purpose: "The text is taken out before anything is saved, and a marker shows where it was.",
    fields: [
      { label: "field_path", value: "/body/payload/stdout" },
      { label: "reason", value: "secret_pattern" },
      { label: "removed_bytes", value: "40" },
    ],
  },
  {
    id: "quiet",
    name: "The session goes quiet",
    tag: "contact_lost",
    purpose: "A gap in the record. The task keeps the last state anyone reported.",
    fields: [
      { label: "kind", value: "contact_lost" },
      { label: "last_contact_at", value: "14:06" },
    ],
  },
  {
    id: "stop",
    name: "You ask it to stop",
    tag: "request",
    purpose: "A request. The assistant still has to receive it and act on it.",
    fields: [
      { label: "origin", value: "cli" },
      { label: "action", value: "cancel" },
      { label: "phase", value: "delivered, then acknowledged, then outcome_observed" },
      { label: "outcome", value: "applied" },
    ],
  },
];

export const SOURCE_TIERS: { label: string; value: string }[] = [
  { label: "hook", value: "The coding tool caught it as it happened" },
  { label: "transcript", value: "Read from the session's own transcript, which can be partial" },
  { label: "artifact", value: "A file, diff or test output found on disk" },
  // The zero-width space lets it wrap in a narrow column.
  { label: "assistant_\u200Breport", value: "The assistant said so" },
];

// ─── Features ─────────────────────────────────────────────────────────────────

export const PIGEON_WORKING: { title: string; result: string; detail: string }[] = [
  {
    title: "The recorder",
    result: "Several programs can write to one session without losing or repeating a record.",
    detail:
      "Each record is checked before it is saved and given the next number in its session. Sending the same one twice adds nothing. Sending a different one under the same name is refused.",
  },
  {
    title: "A command line for scripts",
    result: "It opens recordings, adds to them, reads them back and exports them.",
    detail:
      "Every command answers with one line of JSON, and works without a screen, so another program or a CI job can use it.",
  },
  {
    title: "The same operations over MCP",
    result: "A coding assistant can use them as tools.",
    detail:
      "The MCP server runs the same code as the command line, so both leave the same history. None of its tools can start or replace an agent.",
  },
  {
    title: "Secrets come out before saving",
    result: "Tokens, environment values and the contents of files you name are never saved.",
    detail:
      "Each removal leaves a marker with its place, reason and size. Full transcripts are off unless you turn them on, and old sessions can be cleared after a set number of days.",
  },
  {
    title: "Practice runs",
    result: "A workflow can be tried with made-up results, kept apart from real history.",
    detail:
      "The simulator can't run a command, call an agent or change a file. It works inside the source for now: no command opens it yet.",
  },
  {
    title: "The first desktop app",
    result: "It draws workflows on a canvas, runs them and replays them.",
    detail:
      "This is where PigeonCoop began. It is still in the source, and the new workspace is meant to replace it.",
  },
];

export const PIGEON_PLANNED: { label: string; value: string }[] = [
  {
    label: "Live capture",
    value: "Record Claude Code and Codex through their hooks and transcripts",
  },
  {
    label: "A packaged skill",
    value: "Plan, write the tasks, then work through them up to a limit",
  },
  { label: "Requests", value: "Pass approve, stop and resume on to a running session" },
  { label: "Viewers", value: "The game-like desktop workspace, and a simpler one for the terminal" },
  { label: "A release", value: "Tested and packaged for Windows and Linux" },
];

// ─── How it's built ───────────────────────────────────────────────────────────

export const PIGEON_ROUTE: { name: string; detail: string }[] = [
  {
    name: "Claude Code or Codex",
    detail: "Does the work and makes the decisions. Connecting a live session is still to come.",
  },
  {
    name: "Command line or MCP server",
    detail: "Two ways to send a record in or read one back, over the same Rust code.",
  },
  {
    name: "Recorder",
    detail: "Checks the record, removes secrets, then gives it its place in the session.",
  },
  { name: "SQLite", detail: "Keeps every record in one file on your disk. There is no server." },
  {
    name: "Viewers",
    detail: "Will read the record. Opening or closing one never starts, stops or changes work.",
  },
];

export const PIGEON_DECISIONS: { title: string; detail: string }[] = [
  {
    title: "The assistant runs the agents",
    detail:
      "The first version ran agents itself. Coding assistants already do that well, so in October I changed PigeonCoop to record the work instead, and to keep that record after the session ends.",
  },
  {
    title: "Lost contact is stored as a gap",
    detail:
      "When a session stops answering, there's no way to tell whether the work failed. PigeonCoop doesn't mark it as a success, a failure or a cancellation.",
  },
  {
    title: "One fresh worker for each task",
    detail:
      "In the built-in workflow, each task gets its own worker and its own git worktree, and the loop stops at a limit set beforehand. The record format supports this already; the packaged workflow is still to come.",
  },
  {
    title: "SQLite comes with it",
    detail: "SQLite is bundled into the binary, so there is no system library to match.",
  },
];

export const PIGEON_STACK: { label: string; items: string[] }[] = [
  {
    label: "Rust crates in the project",
    items: [
      "core-engine",
      "workflow-model",
      "event-model",
      "runtime-adapters",
      "persistence",
      "simulation",
      "cli",
    ],
  },
  {
    label: "Libraries",
    items: [
      "Tokio",
      "Serde",
      "rusqlite (bundled SQLite)",
      "uuid",
      "chrono",
      "tracing",
      "thiserror",
    ],
  },
  { label: "Record formats", items: ["JSON Schema", "Model Context Protocol"] },
  {
    label: "First desktop app",
    items: ["Tauri 2", "React 18", "ReactFlow 11", "TypeScript 5", "Vite 5"],
  },
  { label: "Workspace prototype", items: ["PixiJS 8", "Rust compiled to WebAssembly"] },
  { label: "Testing", items: ["cargo test", "Vitest", "Testing Library", "WebdriverIO"] },
];

// ─── Copy ─────────────────────────────────────────────────────────────────────
// Read by both the window and the page view, so neither can drift.

/** The purpose first. It must never read as something that already works. */
export const PIGEON_LEAD =
  "I'm building PigeonCoop to make working with coding agents feel more like a video game. The idea is one workspace for running agents in parallel and getting through large workflows, where each agent session is a character you can watch. That workspace isn't built yet. So far it's a set of designs and a small prototype.";

export const PIGEON_STATE = {
  working: {
    title: "What works today",
    detail:
      "The recorder keeps an ordered history of a coding session, with what ran, what changed and where there are gaps. So far it only records what it's sent, either from the command line or by a coding assistant through MCP, a standard for giving assistants tools. It removes secrets before saving, and everything stays on your own disk.",
  },
  building: {
    title: "Still being built",
    detail:
      "Recording live Claude Code and Codex sessions comes next. After that come the workspace, and a packaged workflow that plans a job, writes the tasks and works through them.",
  },
} as const;

export const PIGEON_WHY = {
  title: "Why it keeps a record",
  text: "When an agent has worked through a list of tasks, it's hard to tell afterwards which plan led to a change, or whether the tests ran or the agent only said so. With a record, you can still look that up after the session has ended.",
  sources:
    "A test result caught by the tool counts for more than a message saying “tests pass”, so every record says where it came from.",
} as const;

export const PIGEON_STATUS: { label: string; value: string }[] = [
  {
    label: "Working",
    value: "The recorder, its command line and its MCP server, in the source",
  },
  { label: "Next", value: "Recording a live Claude Code or Codex session" },
  { label: "In design", value: "The game-like workspace" },
  { label: "Release", value: "None yet" },
  { label: "Your data", value: "Stays on your disk. No account, no cloud" },
];

export const PIGEON_STATUS_NOTE = "As of 8 December 2026.";

export const PIGEON_FUTURE = {
  title: "The workspace",
  text: "The first version was a desktop app where you drew a workflow and it ran the agents. In the new one, your coding assistant runs the agents and PigeonCoop shows them. Each session is a pixel-art character, standing at the desk for the step it's on.",
} as const;

export const PIGEON_SAMPLE_NOTE =
  "A made-up session, drawn for this page to show what the record holds.";

export const PIGEON_NO_RELEASE =
  "There is no release to download yet. Issues and feedback are welcome on the repository.";

/** Captions must keep saying which of these are designs and prototypes. */
export const PIGEON_SHOTS = {
  workspace: {
    src: "/PigeonCoop/workspace-study.png",
    alt: "Design study of a workspace: a task list on the left, three pixel-art characters among desks marked Plan, Work and Check, and the selected task's evidence on the right",
    width: 1440,
    height: 661,
    caption: "A design study, not a working screen. Everything in it is sample content.",
  },
  states: {
    src: "/PigeonCoop/workspace-states-study.png",
    alt: "Design study of six scenes with the same two pixel-art characters: review waiting, failure, stale contact, replay, simulation, and reduced motion",
    width: 1440,
    height: 724,
    caption: "A design study: how waiting, failure and lost contact should each look different.",
  },
  handoff: {
    src: "/PigeonCoop/handoff-prototype.png",
    alt: "Prototype of one pixel-art character handing a sheet of paper to another, with a replay slider and the recorded status beside them",
    width: 1024,
    height: 600,
    caption: "A prototype: one worker hands its result over, drawn from made-up records.",
  },
} as const;

export const PIGEON_RECORDS = {
  title: "What a record is made of",
  lead: "Select one to see what PigeonCoop would keep. The field names are the project's own; the values are samples.",
  sources: "Every record of the work names one of four sources.",
} as const;

export const PIGEON_PROGRESS = {
  title: "What works today, and what's still to come",
  lead: "The recorder is built and tested in the source. It isn't connected to a live session yet, the workspace is still being designed, and there's no release.",
} as const;

export const PIGEON_REPLAY =
  "Records keep one fixed order, so a session can be read back exactly as it was accepted, from any point. Replaying only reads. It can't run a command again or change what was saved.";

export const PIGEON_REVIEW = {
  title: "Sending requests to a session",
  text: "You can leave a request to approve, reject, pause, resume or cancel. It is marked as waiting until the assistant has received it, and as done only once the result has been seen. PigeonCoop never approves anything for you.",
  note: "Requests are stored today. Passing them to a live session is still to come.",
} as const;

export const PIGEON_BUILT = {
  title: "How the recorder is built",
  lead: "The recorder is written in Rust. It checks what it's sent, saves it in order and reads it back. The assistant decides what an agent does next.",
} as const;
