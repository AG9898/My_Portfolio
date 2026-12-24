import { describe, expect, it } from "vitest";
import type { AppId } from "../appMetadata";
import {
  getStack,
  initialWindowState,
  windowReducer,
  type WindowAction,
  type WindowState,
} from "./windowReducer";

const open = (id: AppId, x = 100): WindowAction => ({
  type: "open",
  payload: {
    id,
    route: `/${id}`,
    defaultSize: { width: 900, height: 600 },
    defaultPosition: { x, y: 60 },
  },
});
const run = (state: WindowState, ...actions: WindowAction[]) => actions.reduce(windowReducer, state);
const idsOf = (state: WindowState) => getStack(state).map((w) => w.id);
const three = run(initialWindowState, open("bfr", 10), open("cv", 20), open("cloo", 30));

describe("closing and minimizing several", () => {
  it("focuses the one that is left in front", () => {
    for (const type of ["close", "minimize"] as const) {
      const state = run(three, { type, payload: { ids: ["cloo", "bfr"] } });
      expect(state.focusedId).toBe("cv");
      expect(state.openWindows.filter((w) => !w.minimized).map((w) => w.id)).toEqual(["cv"]);
    }
  });

  it("leaves the focus alone when the front one stays", () => {
    expect(run(three, { type: "close", payload: { ids: ["bfr", "cv"] } }).focusedId).toBe("cloo");
  });

  it("focuses nothing when none is on screen", () => {
    const minimized = run(three, { type: "minimize", payload: { ids: ["cv"] } });
    expect(run(minimized, { type: "close", payload: { ids: ["cloo", "bfr"] } }).focusedId).toBeNull();
    const none = run(three, { type: "close", payload: { ids: ["cloo", "bfr", "cv"] } });
    expect(none).toEqual(initialWindowState);
  });
});

describe("putBack", () => {
  const changed = run(
    three,
    { type: "focus", payload: { id: "bfr" } },
    { type: "minimize", payload: { ids: ["cv"] } },
    { type: "maximize", payload: { id: "cloo" } },
    { type: "focus", payload: { id: "bfr" } }
  );
  const ids = ["bfr", "cv", "cloo"] as const;

  it("brings back closed windows as they were, in the same order", () => {
    const closed = run(changed, { type: "close", payload: { ids } });
    const state = run(closed, { type: "putBack", payload: { windows: getStack(changed) } });
    expect(getStack(state)).toEqual(getStack(changed));
    expect(state.focusedId).toBe("bfr");
  });

  it("brings back minimized ones", () => {
    const before = getStack(changed).filter((w) => !w.minimized);
    const minimized = run(changed, { type: "minimize", payload: { ids: ["bfr", "cloo"] } });
    const state = run(minimized, { type: "putBack", payload: { windows: before } });
    expect(getStack(state).filter((w) => !w.minimized)).toEqual(before);
    expect(state.openWindows).toHaveLength(3);
    expect(state.focusedId).toBe("bfr");
  });

  it("leaves one that was opened again where it is now, under no newer window", () => {
    const closed = run(changed, { type: "close", payload: { ids } });
    const state = run(closed, open("cloo", 555), open("home"), {
      type: "putBack",
      payload: { windows: getStack(changed) },
    });
    expect(state.openWindows.find((w) => w.id === "cloo")?.geometry.x).toBe(555);
    expect(idsOf(state)).toEqual(["home", ...getStack(changed).map((w) => w.id)]);
  });
});
