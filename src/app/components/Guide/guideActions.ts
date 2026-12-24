// ─── Guide actions ────────────────────────────────────────────────────────────
// The complete set of things the guide can do. Replies are untrusted input:
// parseGuideAction rebuilds each action from registry entries and returns null
// for anything it does not recognise.

import { APPS, type AppId } from "../appMetadata";
import type { View } from "../View/viewState";
import { GUIDE_REGISTRY, describePlace } from "./guideRegistry";

export interface GuidePlace {
  app: AppId;
  section?: string;
  spot?: string;
}

export interface GuideStop extends GuidePlace {
  say: string;
}

export type GuideAction =
  | ({ type: "open" } & GuidePlace)
  | { type: "compare"; left: GuidePlace; right: GuidePlace }
  | { type: "close"; app: AppId }
  /** Without a place, the switch keeps the one the visitor is at. */
  | { type: "view"; view: View; place?: GuidePlace }
  | { type: "tour"; steps: GuideStop[] };

/** An action that does one thing. A tour is a series of `open`. */
export type RunnableAction = Exclude<GuideAction, { type: "tour" }>;

const MAX_TOUR_STEPS = 8;
const MAX_SAY_LENGTH = 600;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseAppId(value: unknown): AppId | null {
  return APPS.find((app) => app.id === value)?.id ?? null;
}

/** An unknown app is rejected; an unknown section or spot is dropped. */
export function parsePlace(value: unknown): GuidePlace | null {
  if (!isRecord(value)) return null;
  const app = parseAppId(value.app);
  if (!app) return null;

  const { sections } = GUIDE_REGISTRY[app];
  const section =
    typeof value.section === "string" && Object.hasOwn(sections, value.section)
      ? value.section
      : undefined;
  if (!section) return { app };

  const spot = sections[section].spots?.find((id) => id === value.spot);
  return spot ? { app, section, spot } : { app, section };
}

export function parseGuideAction(value: unknown): GuideAction | null {
  if (!isRecord(value)) return null;

  switch (value.type) {
    case "open": {
      const place = parsePlace(value);
      return place && { type: "open", ...place };
    }
    case "compare": {
      const left = parsePlace(value.left);
      const right = parsePlace(value.right);
      if (!left || !right || left.app === right.app) return null;
      return { type: "compare", left, right };
    }
    case "close": {
      const app = parseAppId(value.app);
      return app && { type: "close", app };
    }
    case "view": {
      if (value.view !== "desktop" && value.view !== "page") return null;
      return { type: "view", view: value.view, place: parsePlace(value) ?? undefined };
    }
    case "tour": {
      if (!Array.isArray(value.steps)) return null;
      const steps: GuideStop[] = [];
      for (const step of value.steps.slice(0, MAX_TOUR_STEPS)) {
        const place = parsePlace(step);
        if (place && isRecord(step) && typeof step.say === "string") {
          steps.push({ ...place, say: step.say.slice(0, MAX_SAY_LENGTH) });
        }
      }
      return steps.length > 1 ? { type: "tour", steps } : null;
    }
    default:
      return null;
  }
}

export interface GuideSurroundings {
  view: View;
  /** False on screens too small for windows. */
  hasDesktop: boolean;
  openApps: readonly AppId[];
}

/**
 * What an action comes to where the visitor is. One that can't be done there
 * leaves a line saying why, and still goes to the place it named.
 */
export function settleAction(
  action: RunnableAction,
  { view, hasDesktop, openApps }: GuideSurroundings
): { action: RunnableAction | null; note?: string } {
  if (action.type === "close") {
    if (view === "page") {
      return { action: null, note: "There are no windows to close on the page" };
    }
    if (!openApps.includes(action.app)) {
      return { action: null, note: `${describePlace(action.app)} isn't open` };
    }
  }
  if (action.type === "view") {
    const open: RunnableAction | null = action.place ? { type: "open", ...action.place } : null;
    if (action.view === view) {
      return open ? { action: open } : { action: null, note: `This is already the ${view}` };
    }
    if (action.view === "desktop" && !hasDesktop) {
      return { action: open, note: "The desktop needs a wider screen than this one" };
    }
  }
  return { action };
}

/** The line left in the conversation after an action runs. */
export function describeAction(action: RunnableAction, view: View): string {
  switch (action.type) {
    case "open":
      return `${view === "page" ? "Went to" : "Opened"} ${describePlace(action.app, action.section)}`;
    case "compare":
      return `Opened ${describePlace(action.left.app)} beside ${describePlace(action.right.app)}`;
    case "close":
      return `Closed ${describePlace(action.app)}`;
    case "view":
      return `Switched to the ${action.view}${
        action.place ? `, at ${describePlace(action.place.app, action.place.section)}` : ""
      }`;
  }
}
