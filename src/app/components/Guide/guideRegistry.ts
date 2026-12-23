// ─── Guide registry ───────────────────────────────────────────────────────────
// Every app, section, and spot the guide may point at. Actions are checked
// against this list before they run, so an id that is not here can do nothing.
// App ids and titles come from appMetadata; section ids are the pages' own.

import { APPS, type AppId } from "../appMetadata";

export interface GuideSection {
  label: string;
  /** Marked in the page with data-guide-spot. */
  spots?: readonly string[];
}

export interface GuideApp {
  /** Lowercase names a visitor might type. */
  names: readonly string[];
  sections: Readonly<Record<string, GuideSection>>;
}

export const GUIDE_REGISTRY: Record<AppId, GuideApp> = {
  home: { names: ["home"], sections: {} },
  projects: {
    names: ["projects", "finder"],
    sections: {
      all: { label: "All projects" },
      frontend: { label: "Frontend" },
      "agent-tools": { label: "Agent Tools" },
      "client-work": { label: "Client Work" },
    },
  },
  about: {
    names: ["about"],
    sections: {
      about: { label: "About Aden" },
      "my-path": { label: "My Path" },
      "how-i-work": { label: "How I Work" },
      "interface-craft": { label: "Interface Craft" },
      "what-i-value": { label: "What I Value" },
    },
  },
  contact: {
    names: ["contact"],
    sections: { paths: { label: "Ways to reach me", spots: ["paths"] } },
  },
  cv: {
    names: ["cv", "resume", "résumé"],
    sections: {
      experience: { label: "Experience", spots: ["experience", "current-role"] },
      education: { label: "Education", spots: ["education"] },
      projects: { label: "Projects", spots: ["projects"] },
      skills: { label: "Technical Skills", spots: ["skills"] },
    },
  },
  "glass-atlas": {
    names: ["glass atlas", "glassatlas"],
    sections: {
      overview: { label: "Live site" },
      about: { label: "About", spots: ["highlights"] },
      map: { label: "Note map", spots: ["note-map"] },
      stack: { label: "How it's built" },
      links: { label: "Links" },
    },
  },
  weather: {
    names: ["weather & wellness", "weather and wellness", "weather", "ubc", "yonsei", "ihtt"],
    sections: {
      overview: { label: "Overview", spots: ["labs"] },
      task: { label: "Try a task", spots: ["digit-span"] },
      features: { label: "How a study runs" },
      stack: { label: "How it's built" },
      links: { label: "Links" },
    },
  },
  waypoint: {
    names: ["waypoint", "trip planner", "travel app", "trip app"],
    sections: {
      overview: { label: "Overview", spots: ["phone"] },
      features: { label: "What's in it" },
      design: { label: "Design", spots: ["themes"] },
      stack: { label: "How it's built" },
    },
  },
  pigeoncoop: {
    names: ["pigeoncoop", "pigeon coop", "pigeon"],
    sections: {
      overview: { label: "Overview", spots: ["replay"] },
      inspector: { label: "Inspector", spots: ["inspector"] },
      features: { label: "Features", spots: ["review"] },
      stack: { label: "How it's built" },
      links: { label: "Links" },
    },
  },
  buddy: {
    names: ["buddy"],
    sections: {
      overview: { label: "Overview" },
      features: { label: "Features" },
      stack: { label: "How it's built" },
      links: { label: "Install" },
    },
  },
  bfr: {
    names: ["bfr", "brave frontier"],
    sections: {
      overview: { label: "Overview", spots: ["stats", "build-facts"] },
      battle: { label: "Battle" },
      activity: { label: "Activity", spots: ["activity"] },
      scaling: { label: "Scaling", spots: ["chart", "cost"] },
      stack: { label: "How it's built", spots: ["services"] },
      links: { label: "Links" },
    },
  },
  cloo: {
    names: ["cloo"],
    sections: {
      workspace: { label: "Workspace" },
      overview: { label: "Overview", spots: ["cloo-overview"] },
      features: { label: "Features", spots: ["cloo-attention", "cloo-features"] },
      stack: { label: "How it's built", spots: ["cloo-stack"] },
      status: { label: "Status", spots: ["cloo-status"] },
    },
  },
};

export function getApp(id: AppId) {
  const app = APPS.find((candidate) => candidate.id === id);
  if (!app) throw new Error(`Unknown app: ${id}`);
  return app;
}

export function describePlace(app: AppId, section?: string): string {
  const label = getApp(app).label;
  const sectionLabel = section
    ? GUIDE_REGISTRY[app].sections[section]?.label
    : undefined;
  return sectionLabel ? `${label}, ${sectionLabel}` : label;
}
