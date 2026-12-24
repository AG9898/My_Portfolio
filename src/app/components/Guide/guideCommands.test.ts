import { describe, expect, it } from "vitest";
import type { WindowId } from "../appMetadata";
import type { GuideCommand } from "./guideActions";
import { planCommand, type CommandSurroundings } from "./guideCommands";

const open = (id: WindowId, change: { minimized?: boolean; maximized?: boolean } = {}) => ({
  id,
  minimized: false,
  maximized: false,
  ...change,
});
const on = (...windows: CommandSurroundings["windows"][number][]): CommandSurroundings => ({
  view: "desktop",
  windows,
  isDark: true,
});
const page: CommandSurroundings = { ...on(open("bfr")), view: "page" };
const nothing = (text: string) => ({ isNeeded: false, ids: [], text });
const done = (ids: WindowId[], text: string) => ({ isNeeded: true, ids, text });

describe("planCommand", () => {
  it.each<[string, GuideCommand, CommandSurroundings, ReturnType<typeof planCommand>]>([
    ["one app", { type: "close", app: "bfr" }, on(open("bfr"), open("cv")), done(["bfr"], "Closed BFR")],
    [
      "several",
      { type: "close", apps: ["bfr", "cv"] },
      on(open("cv"), open("cloo"), open("bfr", { minimized: true })),
      done(["cv", "bfr"], "Closed CV and BFR"),
    ],
    [
      "some that aren't there",
      { type: "close", apps: ["bfr", "cloo"] },
      on(open("bfr")),
      done(["bfr"], "Closed BFR. Cloo isn't open"),
    ],
    [
      "both of an app's windows",
      { type: "close", app: "waypoint" },
      on(open("waypoint"), open("waypoint-phone")),
      done(["waypoint", "waypoint-phone"], "Closed Waypoint"),
    ],
    [
      "more than it can name",
      { type: "close", all: true },
      on(open("bfr"), open("cv"), open("cloo"), open("home")),
      done(["bfr", "cv", "cloo", "home"], "Closed 4 windows"),
    ],
    ["one that isn't open", { type: "close", app: "cloo" }, on(open("bfr")), nothing("Cloo isn't open")],
    ["two that aren't", { type: "close", apps: ["cv", "cloo"] }, on(), nothing("CV and Cloo aren't open")],
    ["nothing at all", { type: "close", all: true }, on(), nothing("No windows are open")],
    [
      "all on screen",
      { type: "minimize", all: true },
      on(open("bfr"), open("cv", { minimized: true })),
      done(["bfr"], "Minimized BFR to the Dock"),
    ],
    [
      "one in the Dock",
      { type: "minimize", apps: ["bfr"] },
      on(open("bfr", { minimized: true })),
      nothing("BFR is already in the Dock"),
    ],
    [
      "when all are in the Dock",
      { type: "minimize", all: true },
      on(open("bfr", { minimized: true })),
      nothing("Every window is already in the Dock"),
    ],
    ["none", { type: "minimize", all: true }, on(), nothing("No windows are open")],
    ["one", { type: "maximize", app: "bfr" }, on(open("bfr")), done(["bfr"], "Maximized BFR")],
    [
      "an app's own window, not its second",
      { type: "maximize", app: "waypoint" },
      on(open("waypoint-phone"), open("waypoint")),
      done(["waypoint"], "Maximized Waypoint"),
    ],
    [
      "one that was maximized and put in the Dock",
      { type: "maximize", app: "bfr" },
      on(open("bfr", { minimized: true, maximized: true })),
      done(["bfr"], "Maximized BFR"),
    ],
    [
      "one that is maximized",
      { type: "maximize", app: "bfr" },
      on(open("bfr", { maximized: true })),
      nothing("BFR is already maximized"),
    ],
    ["one that isn't open", { type: "maximize", app: "cv" }, on(open("bfr")), nothing("CV isn't open")],
    [
      "what is on screen",
      { type: "arrange", layout: "tidy" },
      on(open("bfr"), open("cv", { minimized: true }), open("cloo")),
      done(["bfr", "cloo"], "Tidied up 2 windows"),
    ],
    ["nothing", { type: "arrange", layout: "tidy" }, on(), nothing("No windows are open")],
    [
      "only the Dock",
      { type: "arrange", layout: "tidy" },
      on(open("cv", { minimized: true })),
      nothing("Every window is in the Dock"),
    ],
    ["the other theme", { type: "theme", theme: "light" }, on(), done([], "Switched to light mode")],
    ["the same theme", { type: "theme", theme: "dark" }, on(), nothing("This is already dark mode")],
    ["the theme on the page", { type: "theme", theme: "light" }, page, done([], "Switched to light mode")],
    ["on the page", { type: "close", app: "bfr" }, page, nothing("There are no windows to close on the page")],
    ["on the page", { type: "minimize", all: true }, page, nothing("There are no windows to minimize on the page")],
    ["on the page", { type: "maximize", app: "bfr" }, page, nothing("There are no windows to maximize on the page")],
    [
      "on the page",
      { type: "arrange", layout: "tidy" },
      page,
      nothing("There are no windows to tidy up on the page"),
    ],
  ])("%s: %j", (_, command, surroundings, plan) => {
    expect(planCommand(command, surroundings)).toEqual(plan);
  });
});
