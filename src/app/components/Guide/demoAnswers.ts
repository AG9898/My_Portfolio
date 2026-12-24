// ─── Demo answers ─────────────────────────────────────────────────────────────
// Scripted stand-in for the chat API, used only when NEXT_PUBLIC_GUIDE_DEMO=1.
// Suggested questions and the tour are the real ones, from guideAnswers.ts. The
// rest comes from resume.json or a project window. Actions are returned as
// unknown on purpose: they take the same route through
// parseGuideAction that real replies will.

import type { AppId } from "../appMetadata";
import type { View } from "../View/viewState";
import { GUIDE_QUESTIONS, GUIDE_TOURS } from "./guideAnswers";
import { GUIDE_REGISTRY } from "./guideRegistry";

export interface GuideReply {
  text: string;
  action?: unknown;
}

export interface GuideContext {
  app: AppId | null;
  section: string | null;
  view: View;
  /** False on screens too small for windows. */
  hasDesktop: boolean;
}

export const DEMO_SUGGESTIONS = [...GUIDE_TOURS, ...GUIDE_QUESTIONS.slice(0, 3)].map(
  (entry) => entry.question
);

const SUMMARIES: Record<AppId, string> = {
  home: "This is the front door: a short introduction and the way into everything else.",
  projects: "Here's everything in one place, from client work to agent tools.",
  about: "This is the longer version of who I am and how I work.",
  contact: "Email is the fastest way to reach me. GitHub and LinkedIn are here too.",
  cv: "Here's my CV. You can download the PDF from the top right of the window.",
  "glass-atlas":
    "Glass Atlas is my blog, with a chat assistant that can answer for me. Its answers come from the notes I've published, and it says so when I haven't written about something.",
  weather:
    "Weather & Wellness is a platform for running research studies. I built it to help out a psychology lab at UBC, and three labs use it now.",
  waypoint:
    "Waypoint is a trip planner for your phone. I built it to plan a trip with friends, and I'm happy with how the mobile design turned out. The app is private, so this is a copy with a made-up trip.",
  pigeoncoop:
    "I'm building PigeonCoop to make working with coding agents feel more like a video game, with agents running in parallel through large workflows. That workspace is still being designed. What works today is the recorder, which keeps a history you can go back through step by step.",
  buddy:
    "buddy is a pixel cat for your Windows desktop that acts out what Claude Code or Codex is doing. I made it for fun, and it's on npm.",
  bfr: "BFR is a free browser version of Brave Frontier, a mobile RPG that shut down. I built it on my own in about a month, and I've run it as a live service since.",
  cloo: "Cloo is my own take on a terminal, for running several coding agents side by side. I took the things I liked from others such as tmux and opencode. It's open source and still pre-alpha, but the basics work.",
};

/** Where a summary points at something only the window has. */
const PAGE_SUMMARIES: Partial<Record<AppId, string>> = {
  cv: "Here's my CV. You can download the PDF from the top of this section.",
};

const STACKS: Partial<Record<AppId, string>> = {
  "glass-atlas": "SvelteKit and TypeScript, with Postgres and pgvector for search, running on Railway.",
  weather: "A Next.js frontend and a FastAPI backend, with Supabase for data and sign-in. The statistics run in Python with statsmodels.",
  waypoint: "Next.js, React and Tailwind CSS, with Postgres for data and MapLibre for the map. A service worker keeps it working offline.",
  pigeoncoop: "A Rust recorder with a command line and an MCP server, and SQLite for the history. The first desktop app uses Tauri and React.",
  buddy: "TypeScript, Electron and Svelte, with a small Rust program that connects WSL to Windows.",
  bfr: "Next.js and TypeScript, Phaser for the battles, and Supabase Postgres. It all runs on Cloudflare Workers.",
  cloo: "Rust with Tokio. A background process owns the terminals, and the window connects to it over a Unix socket.",
};

/** Other ways of asking a suggested question. */
const TOPICS: { match: RegExp; id: string }[] = [
  { match: /\b(tour|walk me|show me around|guide me)\b/, id: "work" },
  { match: /\b(biggest|proud|best|impressive|scale|scaling|most users)\b/, id: "biggest" },
  { match: /\brust\b/, id: "rust" },
  { match: /\b(salary|pay|rate|availab\w*|hire|hiring|email|reach you|get in touch)\b/, id: "contact" },
  { match: /\b(do you do now|current(ly)?|day job|your job|experience|work at|employer)\b/, id: "now" },
  { match: /\b(mobile|phones?|(ui|ux|interface|visual) design|design work)\b/, id: "mobile" },
  { match: /\b(study|studied|degree|education|university)\b/, id: "studied" },
  { match: /\b(rag|retrieval|embeddings?|llms?|ai experience)\b/, id: "rag" },
  { match: /\bhow do you work\b/, id: "how-you-work" },
];

/** The written answer to a suggested question, however it was asked. */
function getWrittenReply(message: string): GuideReply | null {
  const asked = [...GUIDE_TOURS, ...GUIDE_QUESTIONS].find(
    (entry) => entry.question.toLowerCase() === message
  );
  const id = asked?.id ?? TOPICS.find((topic) => topic.match.test(message))?.id;
  const tour = GUIDE_TOURS.find((candidate) => candidate.id === id);
  if (tour) return { text: tour.steps[0].say, action: { type: "tour", steps: tour.steps } };
  const written = GUIDE_QUESTIONS.find((candidate) => candidate.id === id);
  return written ? { text: written.answer, action: written.action } : null;
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Apps named in a message, in the order they appear. */
function findApps(message: string): AppId[] {
  return (Object.keys(GUIDE_REGISTRY) as AppId[])
    .map((id) => {
      const positions = GUIDE_REGISTRY[id].names
        .map((name) => message.search(new RegExp(`(^|\\W)${escapeRegExp(name)}(?=\\W|$)`)))
        .filter((position) => position >= 0);
      return { id, position: positions.length ? Math.min(...positions) : -1 };
    })
    .filter((entry) => entry.position >= 0)
    .sort((a, b) => a.position - b.position)
    .map((entry) => entry.id);
}

function findSection(message: string, app: AppId): string | undefined {
  const entries = Object.entries(GUIDE_REGISTRY[app].sections);
  if (/\b(stack|built with|made with|technolog\w*)\b/.test(message)) {
    const stack = entries.find(([id]) => id === "stack" || id === "skills");
    if (stack) return stack[0];
  }
  // Longest match wins, so "about, my path" means My Path rather than About.
  return entries
    .map(([id, section]) => {
      const matches = [section.label.toLowerCase(), id.replace(/-/g, " ")].filter(
        (name) => message.includes(name)
      );
      return { id, length: Math.max(0, ...matches.map((name) => name.length)) };
    })
    .filter((entry) => entry.length > 0)
    .sort((x, y) => y.length - x.length)[0]?.id;
}

/** "cv projects" is one place; "bfr and cloo" is two. */
function isComparison(message: string, apps: AppId[]) {
  if (apps.length < 2) return false;
  if (/\b(and|or|vs|versus|with|beside|next to|compare)\b|&/.test(message)) return true;
  return !Object.hasOwn(GUIDE_REGISTRY[apps[0]].sections, apps[1]);
}

/** "Show me the BFR page" is about BFR, so the view has to be named as one. */
function findView(message: string): View | null {
  if (/\b(in|as) (a|its|their own|the) windows?\b/.test(message)) return "desktop";
  const named =
    message.match(/\b(?:to|on|as|the|a|in) (desktop|page)\b(?! (?:pet|app))/) ??
    message.match(/\b(desktop|page) (?:view|version|mode)\b/);
  return (named?.[1] as View | undefined) ?? null;
}

function getViewReply(view: View, message: string, context: GuideContext): GuideReply {
  const app = findApps(message)[0];
  if (view === "desktop" && !context.hasDesktop) {
    return {
      text: "The desktop needs a wider screen than this one, because it has real windows to move around. Every project is here on the page.",
      action: app && { type: "open", app, section: findSection(message, app) },
    };
  }
  if (view === context.view && !app) {
    return {
      text:
        view === "page"
          ? "This is the page. The switch at the top goes to the desktop."
          : "This is the desktop. The switch in the menu bar goes to the page.",
    };
  }
  return {
    text:
      view === "page"
        ? "Here's the same work as one page to read."
        : "Here's the desktop, with everything in its own window.",
    action: { type: "view", view, app, section: app && findSection(message, app) },
  };
}

export function getDemoReply(raw: string, context: GuideContext): GuideReply {
  const message = raw.toLowerCase();
  const apps = findApps(message);
  const refersToCurrent = /\b(this|it|here|that)\b/.test(message);
  const target = apps[0] ?? (refersToCurrent ? context.app : null);
  const isPage = context.view === "page";
  const summaries = isPage ? { ...SUMMARIES, ...PAGE_SUMMARIES } : SUMMARIES;

  const view = findView(message);
  if (view) return getViewReply(view, message, context);

  if (/\b(close|dismiss)\b/.test(message) && target) {
    if (isPage) {
      return {
        text: "There are no windows to close on the page. I can take you to another part of it instead.",
      };
    }
    return { text: "Closed.", action: { type: "close", app: target } };
  }

  if (isComparison(message, apps)) {
    return {
      text: `${summaries[apps[0]]} ${summaries[apps[1]]}`,
      action: {
        type: "compare",
        left: { app: apps[0], section: findSection(message, apps[0]) },
        right: { app: apps[1], section: findSection(message, apps[1]) },
      },
    };
  }

  // A named app beats a general topic, unless the message is clearly a topic.
  if (apps.length === 0) {
    const written = getWrittenReply(message);
    if (written) return written;
  }

  // Asking to see the app itself opens its phone.
  if (target === "waypoint" && /\b(phone|try|demo|running|screens?|show me the app)\b/.test(message)) {
    return {
      text: "Here it is on its phone, with a made-up trip.",
      action: { type: "open", app: target, section: "overview", spot: "phone" },
    };
  }

  if (target) {
    const section = findSection(message, target);
    const text =
      section === "stack" ? STACKS[target] ?? summaries[target] : summaries[target];
    return { text, action: { type: "open", app: target, section } };
  }

  return {
    text: `This is a prototype with scripted answers, so I can't answer that one yet. I can ${
      isPage ? "take you to" : "open"
    } any project, compare two, or walk you through my work.`,
  };
}

/** Stands in for the conversation a real handoff code would return. */
export function getDemoHandoff(view: View) {
  return {
    earlier: [
      { role: "visitor", text: "Have you built anything with a lot of users?" },
      { role: "guide", text: "Yes, BFR, a browser game I built and run. It's on my portfolio, so I can show you there." },
    ] as const,
    reply: {
      text:
        view === "page"
          ? "Here it is. These are the numbers from the first ten days. What I've changed since launch is just above."
          : "Here it is. These are the numbers from the first ten days. The Scaling tab has what I've changed since launch.",
      action: { type: "open", app: "bfr", section: "overview", spot: "stats" },
    },
  };
}
