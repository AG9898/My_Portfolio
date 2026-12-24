// Typed, UI-free source for the /glass-atlas window.

export type GlassAtlasSection = "overview" | "about" | "map" | "stack" | "links";

export const GLASS_ATLAS_SECTIONS: { id: GlassAtlasSection; label: string }[] = [
  { id: "overview", label: "Live site" },
  { id: "about", label: "About" },
  { id: "map", label: "Note map" },
  { id: "stack", label: "How it's built" },
  { id: "links", label: "Links" },
];

export const GLASS_ATLAS_LINKS = {
  site: { href: "https://glassatlas.dev", label: "glassatlas.dev" },
  github: {
    href: "https://github.com/AG9898/Glass-Atlas",
    label: "github.com/AG9898/Glass-Atlas",
  },
};

/** What happens to a question about a topic, by how well the notes cover it. */
export const EVIDENCE_LEVELS = [
  {
    id: "strong",
    label: "Covered well",
    found: "Notes that clearly match",
    model: "Is told to answer from those passages",
    reply: "An answer drawn from the notes, with links to them",
  },
  {
    id: "partial",
    label: "Partly covered",
    found: "Something close, but thin",
    model: "Is told to stay inside what was found",
    reply: "An answer that says the notes only partly cover it",
  },
  {
    id: "none",
    label: "Not covered",
    found: "Nothing close enough",
    model: "Gets a list of my notes, and is asked not to answer",
    reply: "A reply saying no note covers it, with links to nearby ones if there are any",
  },
] as const;

export type EvidenceId = (typeof EVIDENCE_LEVELS)[number]["id"];

export const GLASS_ATLAS_HIGHLIGHTS: { title: string; result: string; detail: string }[] = [
  {
    title: "Two kinds of search",
    result: "Finds a note by its meaning, and by its title, tags and category.",
    detail:
      "A vector search over note passages in pgvector runs alongside a plain text match on titles, tags and categories, and the two sets of results are merged.",
  },
  {
    title: "Searching notes in pieces",
    result: "It can find the right paragraph in a long note.",
    detail:
      "Each note is split by section and paragraph. The title and tags are stored with every piece, so a passage still knows which note it belongs to.",
  },
  {
    title: "Preparing notes when I save them",
    result: "Only the question has to be processed when someone asks one.",
    detail:
      "To search by meaning, text is turned into a list of numbers called a vector. The vectors for a note and its passages are made when I save it.",
  },
  {
    title: "A message limit without accounts",
    result: "50 messages a day for each browser, and no sign-up.",
    detail:
      "The limit is tied to an anonymous ID in a cookie. The server keeps only a hash of it. Conversations are kept under that hash and deleted after 24 hours.",
  },
];

/** Checked in this order. Only the last kind goes through the evidence check. */
export const QUESTION_KINDS: { label: string; value: string }[] = [
  { label: "How the site works", value: "A fixed answer I wrote. No search, no model" },
  { label: "A greeting", value: "A fixed reply" },
  {
    label: "The notes as a set",
    value: '"How many have you written?" is read from the list of notes, and the model words it',
  },
  {
    label: "My projects, work or studies",
    value: "Answered from this portfolio unless the notes cover it, with a link here",
  },
  { label: "Anything else", value: "A search, then an answer only if the notes cover it" },
];

// ─── Note map ─────────────────────────────────────────────────────────────────

export const NOTE_MAP_DATE = "22 December 2026";
export const NOTE_URL = "https://glassatlas.dev/notes";

export type NoteId =
  "inspiration" | "infinite" | "docs" | "loop" | "integration" | "persistent" | "terminal";

/** `lines` is the title as it is broken across lines on the map. */
export const NOTES: { id: NoteId; slug: string; title: string; lines: string[] }[] = [
  {
    id: "terminal",
    slug: "still-in-the-terminal-for-now",
    title: "Terminal or App?",
    lines: ["Terminal or App?"],
  },
  {
    id: "integration",
    slug: "the-agent-integration-problem",
    title: "The Agent Integration Problem",
    lines: ["The Agent", "Integration Problem"],
  },
  {
    id: "persistent",
    slug: "building-myself-a-persistent-agent-on-paper-for-now",
    title: "Building Myself a Persistent Agent (On Paper, For Now)",
    lines: ["Building Myself a", "Persistent Agent"],
  },
  {
    id: "loop",
    slug: "the-loop-is-the-skill",
    title: "The Loop Is the Skill",
    lines: ["The Loop", "Is the Skill"],
  },
  {
    id: "docs",
    slug: "documentation-is-agent-infrastructure",
    title: "Documentation Is Agent Infrastructure",
    lines: ["Documentation Is", "Agent Infrastructure"],
  },
  {
    id: "infinite",
    slug: "against-infinite-context",
    title: "Against Infinite Context",
    lines: ["Against Infinite", "Context"],
  },
  {
    id: "inspiration",
    slug: "the-inspiration",
    title: "The Inspiration",
    lines: ["The Inspiration"],
  },
];

export const AUTHORED_LINKS: readonly (readonly [NoteId, NoteId])[] = [
  ["infinite", "docs"],
  ["docs", "loop"],
  ["infinite", "loop"],
  ["persistent", "integration"],
  ["infinite", "integration"],
  ["docs", "integration"],
  ["terminal", "loop"],
  ["persistent", "terminal"],
];

export const SIMILAR_LINKS: readonly (readonly [NoteId, NoteId])[] = [
  ["infinite", "docs"],
  ["infinite", "loop"],
  ["docs", "loop"],
  ["terminal", "integration"],
  ["persistent", "terminal"],
  ["persistent", "integration"],
];

export const GLASS_ATLAS_ROUTE: { name: string; detail: string }[] = [
  { name: "SvelteKit page", detail: "Sends the question and shows the reply as it arrives." },
  {
    name: "Server route",
    detail:
      "Checks the limit, embeds the question, and searches the notes. No key ever reaches the browser.",
  },
  {
    name: "Postgres with pgvector",
    detail: "Holds the notes, the links between them, and a vector for each passage.",
  },
  {
    name: "OpenRouter",
    detail:
      "Writes the answer. When the search doesn't find enough, and the question isn't about my work, it is asked to point to nearby notes instead.",
  },
];

export const GLASS_ATLAS_STACK: { label: string; items: string[] }[] = [
  {
    label: "Site",
    items: ["SvelteKit 2", "Svelte 5", "TypeScript", "Tailwind CSS v4", "Bits UI"],
  },
  { label: "Data", items: ["Neon Postgres", "pgvector", "Drizzle ORM"] },
  { label: "Answers", items: ["OpenRouter", "text-embedding-3-small"] },
  {
    label: "Writing and media",
    items: ["CodeMirror 6", "Auth.js with GitHub sign-in", "Railway Storage Buckets"],
  },
  { label: "Running it", items: ["Bun", "Railway", "Vitest", "svelte-check", "ESLint"] },
];

// ─── Copy ─────────────────────────────────────────────────────────────────────
// Read by both the window and the page view, so neither can drift.

export const GLASS_ATLAS_LEAD =
  "This is my blog, and it has a chat assistant that can answer for me. You can ask what I know about something, and it searches the notes I've published, answers from them and links to the ones it used.";

export const GLASS_ATLAS_REASON =
  "I liked the idea of tying an assistant to a blog, and it's not something I see often. A recruiter or another engineer can ask about one topic and get an answer straight away, without reading everything I've written.";

export const GLASS_ATLAS_GAPS = {
  title: "When the notes don't cover it.",
  detail:
    "A language model will answer from its own general knowledge if you let it. To avoid that, the search runs first. If it finds nothing close, the model gets a list of my notes and is asked to point to nearby ones, not to answer. Questions about my work are answered from this portfolio instead.",
} as const;

/** Backticks mark what is typed. */
export const GLASS_ATLAS_WRITING =
  "I write in Markdown with a live preview beside it. Typing `[[` links to another note, and those links help build the map of how the notes relate. I can ask for a critique of a draft before I publish it.";

export const GLASS_ATLAS_ACCESS =
  "The site and its source are open to everyone. Only the writing desk needs a sign-in.";

export const GLASS_ATLAS_MAP = {
  title: "Seven notes, and how they connect",
  lead: "Some links are ones I wrote. Others are drawn because two notes are close in meaning.",
  note: `Copied from the site's own map on ${NOTE_MAP_DATE}. Notes published later are on Glass Atlas.`,
} as const;

export const GLASS_ATLAS_BUILT = {
  title: "How a question gets answered",
  lead: "The search runs before the model does. The model gets the passages that were found, or this portfolio's text when the question is about my work, and is told to answer only from that.",
} as const;
