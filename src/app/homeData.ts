// The introduction, read by the Home window and the top of the page view, and
// the places Home leads to besides the projects.

import type { AppId } from "./components/appMetadata";

export const INTRO = {
  what: "I'm a software engineer in Calgary. I build web apps, AI tools and mapping systems, from the database to the screen.",
  now: "At Canada West Land I build AI assistants that 100 colleagues use, connected to the company's own data and tools.",
} as const;

export const HOME_PLACES: { id: AppId; label: string; meta: string }[] = [
  { id: "cv", label: "CV", meta: "One page, with a PDF" },
  { id: "about", label: "About", meta: "My path and how I work" },
  { id: "contact", label: "Contact", meta: "Email, GitHub, LinkedIn" },
];
