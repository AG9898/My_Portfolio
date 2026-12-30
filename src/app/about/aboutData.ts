// What the About window and the page view say about Aden. Work history comes
// from resume.json, so it is not repeated here.

import type { AppId } from "../components/appMetadata";

export type AboutSection = "about" | "my-path" | "how-i-work" | "interface-craft" | "what-i-value";

export interface AboutEntry {
  title: string;
  text?: string;
  list?: readonly string[];
  /** The project that shows the claim is true. */
  seenIn?: { app: AppId; text: string };
}

interface AboutPart {
  id: AboutSection;
  label: string;
  title: string;
  lead?: string;
  entries: readonly AboutEntry[];
}

export const ABOUT_PARTS: readonly AboutPart[] = [
  {
    id: "about",
    label: "About Aden",
    title: "I like working on the whole product",
    lead: "That means how it should behave, the frontend and backend behind it, and whether it holds up with real people and real data.",
    entries: [
      {
        title: "What I build",
        text: "Web products, AI tools and mapping systems. The projects here include a research platform that three labs use, a browser game, and desktop and terminal tools for coding agents.",
        seenIn: { app: "projects", text: "All seven projects, with what each one does" },
      },
      {
        title: "What interests me",
        text: "I'm most interested in agents, and in how engineering is changing around them. I learn about them by building things, such as workflows with points where a person has to review, and interfaces that let you see what happened.",
        seenIn: { app: "pigeoncoop", text: "A workspace for coding agents, still being built" },
      },
      {
        title: "Notes to myself",
        list: [
          "Make a screen quick to scan and hard to use wrongly.",
          "Keep the state correct when two things happen at once.",
          "Use motion to show what changed.",
          "Write down the constraints the next person has to keep.",
        ],
      },
    ],
  },
  {
    id: "my-path",
    label: "My Path",
    title: "From geomatics to software",
    lead: "I studied geomatics engineering, where I worked with real spatial data. It taught me to understand where data comes from, make the processing dependable and show the result clearly, and I still work that way.",
    // The dated entries are the résumé's own.
    entries: [],
  },
  {
    id: "how-i-work",
    label: "How I Work",
    title: "I get something working early, then improve it",
    entries: [
      {
        title: "Working in passes",
        text: "I start from a clear idea of what the product is and get a first version working. Then I improve it in passes. Each pass has one job, so it stays small enough to review.",
        seenIn: { app: "bfr", text: "Launched in about a month, and changed many times since" },
      },
      {
        title: "Checking what agents write",
        text: "I use agents for a lot of my code, so checking it is part of the job. Before something goes out I go through my own QA steps, and agents check it as well. I started doing that after shipping an app I had to fix two hours later.",
      },
      {
        title: "Documentation",
        text: "I write documentation along with the code. When a constraint or a decision comes up I record it, so whoever does the next task doesn't have to work it out again.",
      },
      {
        title: "Motion",
        text: "I animate something when its state changes, or when you go somewhere else. If a transition doesn't tell you anything, I leave it out.",
      },
    ],
  },
  {
    id: "interface-craft",
    label: "Interface Craft",
    title: "I build on what people already know",
    entries: [
      {
        title: "Familiar patterns",
        text: "The desktop view of this portfolio has windows, a dock and icons to open, because most people have used a computer like that. I like designs that use what people have already learned, and only show more detail when it's asked for.",
      },
      {
        title: "Looks and behaviour",
        text: "I want the two to match. If a transition doesn't fit what triggered it, a focus ring disappears or the layout jumps, it gets harder to understand how the thing works.",
      },
      {
        title: "Polish",
        text: "I don't treat polish as a last step. Most of it comes from getting the behaviour exact, and from making sure the screen shows what the system is really doing.",
        seenIn: { app: "cloo", text: "Every signal says where it came from" },
      },
    ],
  },
  {
    id: "what-i-value",
    label: "What I Value",
    title: "I want software to do what it says it will",
    entries: [
      {
        title: "Being predictable",
        text: "The same action should always have the same result. I try to rule out race conditions, half-finished states and bugs that only appear when the timing is wrong.",
        seenIn: { app: "bfr", text: "The server can replay a battle and get the same result" },
      },
      {
        title: "Respecting settings",
        text: "If someone has told their computer to reduce motion, I follow that. An animation that can't be turned off is a bug.",
      },
      {
        title: "Making it easy to hand over",
        text: "I think the decisions behind a system deserve the same care as its code. Writing them down makes the system faster to extend and easier to pass on.",
      },
    ],
  },
];

export function getAboutPart(id: AboutSection): AboutPart {
  return ABOUT_PARTS.find((part) => part.id === id) ?? ABOUT_PARTS[0];
}

export const EDUCATION_NOTE =
  "My software work started there, with spatial databases, data analysis and Python.";
