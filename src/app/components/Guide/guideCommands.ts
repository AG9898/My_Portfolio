// ─── Guide commands ───────────────────────────────────────────────────────────
// Closing, minimizing, maximizing, tidying and light or dark. Works out what one
// comes to with the windows that are open now, and the line that says what
// happened. Glass Atlas can't see the windows, so those words are written here.

import { getWindowApp, type AppId, type WindowId } from "../appMetadata";
import type { View } from "../View/viewState";
import type { WindowEntry } from "../WindowManager/windowReducer";
import type { GuideCommand } from "./guideActions";
import { describePlace } from "./guideRegistry";

export interface CommandSurroundings {
  view: View;
  windows: readonly Pick<WindowEntry, "id" | "minimized" | "maximized">[];
  isDark: boolean;
}

export interface CommandPlan {
  /** False when there is nothing to do, and `text` says why. */
  isNeeded: boolean;
  /** The windows it is about. */
  ids: WindowId[];
  text: string;
}

const ON_THE_PAGE = {
  close: "close",
  minimize: "minimize",
  maximize: "maximize",
  arrange: "tidy up",
} as const;

/** More apps than this are counted instead of named. */
const MAX_NAMES = 3;

const joinNames = (apps: readonly AppId[]) =>
  new Intl.ListFormat("en-GB").format(apps.map((app) => describePlace(app)));

const count = (ids: readonly WindowId[]) => (ids.length === 1 ? "1 window" : `${ids.length} windows`);

const areOrIs = (apps: readonly unknown[]) => (apps.length === 1 ? "is" : "are");

export function describeWindows(ids: readonly WindowId[]): string {
  const apps = Array.from(new Set(ids.map(getWindowApp)));
  return apps.length > MAX_NAMES ? count(ids) : joinNames(apps);
}

export function planCommand(
  command: GuideCommand,
  { view, windows, isDark }: CommandSurroundings
): CommandPlan {
  const nothing = (text: string): CommandPlan => ({ isNeeded: false, ids: [], text });

  if (command.type === "theme") {
    const isSame = (command.theme === "dark") === isDark;
    return isSame
      ? nothing(`This is already ${command.theme} mode`)
      : { isNeeded: true, ids: [], text: `Switched to ${command.theme} mode` };
  }

  if (view === "page") {
    return nothing(`There are no windows to ${ON_THE_PAGE[command.type]} on the page`);
  }
  const onScreen = windows.filter((w) => !w.minimized);

  if (command.type === "arrange") {
    if (windows.length === 0) return nothing("No windows are open");
    if (onScreen.length === 0) return nothing("Every window is in the Dock");
    const ids = onScreen.map((w) => w.id);
    return { isNeeded: true, ids, text: `Tidied up ${count(ids)}` };
  }

  // Asked about an app, it means all of the app's windows.
  const named = getNamedApps(command);
  const asked = named ? windows.filter((w) => named.includes(getWindowApp(w.id))) : windows;
  const missing = named?.filter((app) => !asked.some((w) => getWindowApp(w.id) === app)) ?? [];
  const isMissing = missing.length > 0 && `${joinNames(missing)} ${missing.length === 1 ? "isn't" : "aren't"} open`;
  if (asked.length === 0) return nothing(isMissing || "No windows are open");
  const say = (text: string) => (isMissing ? `${text}. ${isMissing}` : text);

  switch (command.type) {
    case "close": {
      const ids = asked.map((w) => w.id);
      return { isNeeded: true, ids, text: say(`Closed ${describeWindows(ids)}`) };
    }
    case "minimize": {
      const ids = asked.filter((w) => !w.minimized).map((w) => w.id);
      if (ids.length > 0) {
        return { isNeeded: true, ids, text: say(`Minimized ${describeWindows(ids)} to the Dock`) };
      }
      return nothing(
        named
          ? say(`${joinNames(named)} ${areOrIs(named)} already in the Dock`)
          : "Every window is already in the Dock"
      );
    }
    case "maximize": {
      // The app's own window comes before a second one.
      const { id, minimized, maximized } = asked.find((w) => w.id === command.app) ?? asked[0];
      if (maximized && !minimized) return nothing(`${describePlace(command.app)} is already maximized`);
      return { isNeeded: true, ids: [id], text: `Maximized ${describePlace(command.app)}` };
    }
  }
}

/** Null when it is about every window. */
function getNamedApps(command: Exclude<GuideCommand, { type: "theme" | "arrange" }>) {
  if ("app" in command) return [command.app];
  return "apps" in command ? command.apps : null;
}
