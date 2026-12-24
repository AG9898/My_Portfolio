import type { AppId } from "../components/appMetadata";

export type Category = "frontend" | "agent-tools" | "client-work";

export type Project = {
  /** The window this project opens. */
  app: AppId;
  name: string;
  kind: string;
  status: string;
  /** One line: the reason to open it. */
  summary: string;
  description: string;
  stack: string[];
  category: Category;
  /** Left out for a private project with nowhere to send people. */
  link?: string;
  linkLabel?: string;
  /**
   * Why Aden made it, in his own sentence or two. Opens the project's sheet on
   * the page. Leave it out until he has said it: never write one for him.
   */
  why?: string;
};

export const PROJECTS: Project[] = [
  {
    app: "bfr",
    name: "BFR",
    kind: "Browser game",
    status: "Live",
    summary: "A free browser version of a mobile RPG that shut down. Nearly 24,000 players, and I run it on my own.",
    description:
      "BFR brings back the mobile RPG Brave Frontier as a free browser game. I built it on my own, launched it in about a month, and have run it as a live service since. The first version was very expensive to host, so I've kept changing how it loads and saves data. The first big change cut server calls by about 88%. Unofficial and non-commercial; not affiliated with Alim or gumi.",
    stack: ["Next.js", "TypeScript", "Phaser", "Supabase", "Cloudflare Workers"],
    category: "frontend",
    link: "https://rebornbf.com",
    linkLabel: "Play",
  },
  {
    app: "weather",
    name: "Weather & Wellness",
    kind: "Research platform",
    status: "In use",
    summary: "The platform three research labs use to run their studies.",
    description:
      "I wanted to help out a UBC Psychology lab with better tools than the ones it was using, so I built it a platform for running studies. Participants work through tasks and surveys, and it scores them as they finish. Yonsei University's Department of Psychology in Seoul and the Interhemispheric Transfer Time (IHTT) lab use it now too, and each lab's data is kept separate.",
    stack: ["Next.js", "FastAPI", "Supabase", "statsmodels", "Upstash Redis"],
    category: "client-work",
    link: "https://ubcpsych.com",
    linkLabel: "Open site",
  },
  {
    app: "waypoint",
    name: "Waypoint",
    kind: "Trip planner",
    status: "Private",
    summary: "A trip planner for your phone, designed around a metro line.",
    description:
      "I built Waypoint to plan a trip with friends. It ties the planning, the itinerary, the costs and the map together in one phone app that works offline and checks fares every day. I'm happy with how the mobile design turned out. The trip is a metro line, and the app's colour is the city you're in. The app is private, so what you see here is a copy with a made-up trip.",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Postgres", "MapLibre"],
    category: "frontend",
  },
  {
    app: "pigeoncoop",
    name: "PigeonCoop",
    kind: "Developer tool",
    status: "In development",
    summary: "A game-like workspace for coding agents, still being built. The recorder behind it works today.",
    description:
      "I'm building PigeonCoop to make working with coding agents feel more like a video game, with agents running in parallel through large workflows. That workspace is still being designed. What works today is the recorder, which keeps an ordered history of what ran, what changed and where there are gaps. Connecting it to live sessions is next.",
    stack: ["Rust", "Tauri", "React", "SQLite"],
    category: "agent-tools",
    link: "https://github.com/AG9898/PigeonCoop",
    linkLabel: "GitHub",
  },
  {
    app: "cloo",
    name: "Cloo",
    kind: "Terminal app",
    status: "Pre-alpha",
    summary: "A terminal for running several coding agents side by side. They keep working after you close the window.",
    description:
      "I wanted a more personal terminal, with the things I liked from others such as tmux and opencode. Cloo is open source and written in Rust. A background process runs every session, so your agents keep working when you close the window. It's at an early stage, but the basics work today.",
    stack: ["Rust", "Tokio", "Linux PTYs", "alacritty_terminal"],
    category: "agent-tools",
    link: "https://github.com/AG9898/cloo",
    linkLabel: "GitHub",
  },
  {
    app: "glass-atlas",
    name: "Glass Atlas",
    kind: "Writing site",
    status: "Live",
    summary: "My blog, with a chat assistant that can answer for me from what I've published.",
    description:
      "This is where I publish longer notes. I tied a chat assistant to it, so you can ask what I know about something and get an answer drawn from those notes, with links to them. Questions about my work are answered from this portfolio. If there's nothing about it in either, the assistant says so.",
    stack: ["SvelteKit", "TypeScript", "Postgres + pgvector", "OpenRouter", "Railway"],
    category: "frontend",
    link: "https://glassatlas.dev",
    linkLabel: "Open site",
  },
  {
    app: "buddy",
    name: "buddy",
    kind: "Desktop pet",
    status: "Published on npm",
    summary: "A pixel cat for Windows that reacts while Claude Code or Codex works.",
    description:
      "A small cat that sits on your Windows desktop while your coding agent works. It runs while a tool runs, waits when the agent needs permission and waves when it stops. I made it for fun.",
    stack: ["TypeScript", "Electron", "Svelte", "Rust"],
    category: "agent-tools",
    link: "https://www.npmjs.com/package/@ag9898/buddy",
    linkLabel: "npm",
  },
];

export function getProjectWhy(app: AppId) {
  return PROJECTS.find((project) => project.app === app)?.why;
}
