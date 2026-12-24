// ─── Suggested questions and tours ────────────────────────────────────────────
// Answers written in advance. They show at once, need no model, and work when
// the chat service is down. Every fact and figure here is on a page already; a
// test checks the figures. The same answer is given on the desktop and on the
// page, so none of them mentions windows or tabs.

import type { GuideAction, GuideStop } from "./guideActions";
import type { GuideLinkId } from "./guideLinks";

export interface GuideQuestion {
  id: string;
  question: string;
  answer: string;
  action?: Extract<GuideAction, { type: "open" | "compare" }>;
  /** Offered as buttons under the answer. */
  links?: readonly GuideLinkId[];
}

export interface GuideTour {
  id: string;
  /** Asking this starts the tour. */
  question: string;
  steps: readonly GuideStop[];
}

/** The most useful first: a small pane shows only the first few. */
export const GUIDE_QUESTIONS: readonly GuideQuestion[] = [
  {
    id: "biggest",
    question: "What's the biggest thing you've shipped?",
    answer:
      "BFR, a browser game I built and run on my own. It has nearly 24,000 players. The first version was very expensive to run, and this chart shows the first big change I made. The menus became static pages, and server calls fell by about 88%.",
    action: { type: "open", app: "bfr", section: "scaling", spot: "chart" },
    links: ["bfr-site"],
  },
  {
    id: "rust",
    question: "Do you know Rust?",
    answer:
      "Yes. PigeonCoop's recorder is written in Rust, and so is all of Cloo, which keeps terminal sessions running after you close it. buddy has a small Rust program too, for passing events from WSL to Windows.",
    action: {
      type: "compare",
      left: { app: "pigeoncoop", section: "stack" },
      right: { app: "cloo", section: "workspace" },
    },
    links: ["pigeoncoop-github", "cloo-github"],
  },
  {
    id: "now",
    question: "What do you do now?",
    answer:
      "I'm a GIS Technologist at Canada West Land in Calgary. I build AI assistants that 100 colleagues use, and internal APIs on Azure. I also automated map checks that used to take two days and now take an hour.",
    action: { type: "open", app: "cv", section: "experience", spot: "current-role" },
  },
  {
    id: "mobile",
    question: "Have you designed anything for phones?",
    answer:
      "Yes, Waypoint, a trip planner. The trip is a metro line, every screen is a station on it, and the app's colour is the city you're in. The app is private, so what you see here is a copy with a made-up trip.",
    action: { type: "open", app: "waypoint", section: "overview", spot: "phone" },
  },
  {
    id: "rag",
    question: "Have you built anything with RAG?",
    answer:
      "Yes, Glass Atlas is the clearest example. Its assistant searches my notes by meaning, and by title, tags and category. Questions about my work are answered from this portfolio. If neither covers a question, it says so.",
    action: { type: "open", app: "glass-atlas", section: "about", spot: "highlights" },
    links: ["glass-atlas-site"],
  },
  {
    id: "studied",
    question: "What did you study?",
    answer:
      "Geomatics engineering at the University of Calgary. I started writing software there, working with spatial databases, data analysis and Python.",
    action: { type: "open", app: "cv", section: "education", spot: "education" },
  },
  {
    id: "how-you-work",
    question: "How do you work?",
    answer:
      "I get a first version working early, then improve it in small passes. I write down decisions as I go, so the next person doesn't have to work them out again.",
    action: { type: "open", app: "about", section: "how-i-work" },
  },
  {
    id: "contact",
    question: "How do I get in touch?",
    answer:
      "Email is the quickest way. Tell me a bit about the role or the project, and I can give you a proper answer.",
    action: { type: "open", app: "contact", section: "paths", spot: "paths" },
    links: ["email", "linkedin"],
  },
];

export const GUIDE_TOURS: readonly GuideTour[] = [
  {
    id: "work",
    question: "Walk me through your work",
    steps: [
      {
        app: "bfr",
        section: "scaling",
        spot: "chart",
        say: "I'll start with BFR, a browser game I built and run on my own. At first a server drew every menu, which came to about 2.7 million calls a day. I rebuilt the menus as static pages, and that fell to about 300,000.",
      },
      {
        app: "weather",
        section: "overview",
        spot: "labs",
        say: "Weather & Wellness is used for real research. I built it to help out a psychology lab at UBC with better tools, and three labs use it now.",
      },
      {
        app: "pigeoncoop",
        section: "overview",
        spot: "replay",
        say: "PigeonCoop is meant to make working with coding agents feel more like a video game. That workspace is still being designed. The recorder works today, and this made-up session shows what it keeps.",
      },
      {
        app: "cv",
        section: "experience",
        spot: "current-role",
        say: "My day job is at Canada West Land in Calgary, where I build internal AI assistants and APIs. 100 colleagues have the assistants, and they're used daily.",
      },
      {
        app: "contact",
        section: "paths",
        spot: "paths",
        say: "That's the short version. If something here is useful to you, email is the quickest way to reach me.",
      },
    ],
  },
];

const WRITTEN: readonly (GuideQuestion | GuideTour)[] = [...GUIDE_TOURS, ...GUIDE_QUESTIONS];

/** Only the words count, so a typed "whats the biggest thing youve shipped" matches. */
const getWords = (text: string) =>
  text.toLowerCase().replace(/['’]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();

/** The written answer or tour for a suggested question. Any other wording has none. */
export function findWritten(message: string): GuideQuestion | GuideTour | null {
  const words = getWords(message);
  return WRITTEN.find(({ question }) => getWords(question) === words) ?? null;
}

/** Questions to suggest, tours first, without the ones already asked. */
export function getSuggestions(count: number, asked: readonly string[] = []): string[] {
  const done = asked.map(getWords);
  return WRITTEN.map(({ question }) => question)
    .filter((question) => !done.includes(getWords(question)))
    .slice(0, count);
}
