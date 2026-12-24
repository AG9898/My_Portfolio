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

/** Goes somewhere. Its line in the conversation is a button that goes there again. */
export type PlaceAction =
  | ({ type: "open" } & GuidePlace)
  | { type: "compare"; left: GuidePlace; right: GuidePlace }
  /** Without a place, the switch keeps the one the visitor is at. */
  | { type: "view"; view: View; place?: GuidePlace };

type SomeOrAll = { apps: AppId[] } | { all: true };

/** Changes the windows or the theme. It runs once, and only leaves words. */
export type GuideCommand =
  | ({ type: "close" } & ({ app: AppId } | SomeOrAll))
  | ({ type: "minimize" } & SomeOrAll)
  | { type: "maximize"; app: AppId }
  | { type: "arrange"; layout: "tidy" }
  | { type: "theme"; theme: "light" | "dark" };

export type GuideAction = PlaceAction | GuideCommand | { type: "tour"; steps: GuideStop[] };

const COMMANDS = ["close", "minimize", "maximize", "arrange", "theme"];

export const isCommand = (action: GuideAction): action is GuideCommand =>
  COMMANDS.includes(action.type);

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

/** Commands take no other fields: a wish that isn't understood must not close the wrong thing. */
function hasOnly(value: Record<string, unknown>, ...fields: string[]): boolean {
  return Object.keys(value).every((key) => key === "type" || fields.includes(key));
}

/** `{ apps }` or `{ all: true }`, and not both. One unknown app refuses them all. */
function parseSomeOrAll(value: Record<string, unknown>): SomeOrAll | null {
  if (value.all === true && hasOnly(value, "all")) return { all: true };
  if (!Array.isArray(value.apps) || !hasOnly(value, "apps")) return null;
  const apps = value.apps.map(parseAppId);
  const known = apps.filter((app): app is AppId => app !== null);
  if (known.length === 0 || known.length < apps.length) return null;
  return { apps: Array.from(new Set(known)) };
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
      if (app && hasOnly(value, "app")) return { type: "close", app };
      const target = parseSomeOrAll(value);
      return target && { type: "close", ...target };
    }
    case "minimize": {
      const target = parseSomeOrAll(value);
      return target && { type: "minimize", ...target };
    }
    case "maximize": {
      const app = parseAppId(value.app);
      return app && hasOnly(value, "app") ? { type: "maximize", app } : null;
    }
    case "arrange":
      return value.layout === "tidy" && hasOnly(value, "layout")
        ? { type: "arrange", layout: "tidy" }
        : null;
    case "theme": {
      const { theme } = value;
      if ((theme !== "light" && theme !== "dark") || !hasOnly(value, "theme")) return null;
      return { type: "theme", theme };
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
}

/**
 * What an action comes to where the visitor is. One that can't be done there
 * leaves a line saying why, and still goes to the place it named.
 */
export function settleAction(
  action: PlaceAction,
  { view, hasDesktop }: GuideSurroundings
): { action: PlaceAction | null; note?: string } {
  if (action.type === "view") {
    const open: PlaceAction | null = action.place ? { type: "open", ...action.place } : null;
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
export function describeAction(action: PlaceAction, view: View): string {
  switch (action.type) {
    case "open":
      return `${view === "page" ? "Went to" : "Opened"} ${describePlace(action.app, action.section)}`;
    case "compare":
      return `Opened ${describePlace(action.left.app)} beside ${describePlace(action.right.app)}`;
    case "view":
      return `Switched to the ${action.view}${
        action.place ? `, at ${describePlace(action.place.app, action.place.section)}` : ""
      }`;
  }
}
