// What shows first. The scripts are strings in the page, so they are run here as
// the browser would, with a stand-in for the browser that outlives a visit.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HANDOFF_SCRIPT } from "../Guide/guideHandoff";
import { VIEW_KEY, VIEW_SCRIPT } from "./viewScript";
import { rememberView } from "./viewState";

const DAY = 24 * 60 * 60 * 1000;

let saved: string | null;
let storage: "open" | "blocked" | "full";
let tabName: string;

const localStorage = {
  getItem: (key: string) => (key === VIEW_KEY ? saved : null),
  setItem: (_key: string, value: string) => {
    if (storage === "full") throw new Error("QuotaExceededError");
    saved = value;
  },
};

/** Opens an address, and gives what is on screen at the first paint. */
function visit(path: string, { isWide = true } = {}) {
  let url = new URL(path, "https://adenguo.com");
  let shown: string | undefined;
  const page = {
    get name() {
      return tabName;
    },
    set name(value: string) {
      tabName = value;
    },
    get localStorage() {
      if (storage === "blocked") throw new Error("SecurityError");
      return localStorage;
    },
    guideHandoff: undefined as string | undefined,
  };
  vi.stubGlobal("window", page);
  vi.stubGlobal("matchMedia", () => ({ matches: isWide }));
  vi.stubGlobal("addEventListener", () => {});
  vi.stubGlobal("history", {
    state: null,
    replaceState: (_state: unknown, _title: string, next: string) => void (url = new URL(next)),
  });
  vi.stubGlobal("document", {
    documentElement: { setAttribute: (_name: string, value: string) => void (shown = value) },
  });
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    get: () => page.localStorage,
  });
  for (const script of [HANDOFF_SCRIPT, VIEW_SCRIPT]) new Function("location", script)(url);
  return shown;
}

beforeEach(() => {
  vi.useFakeTimers({ now: new Date("2026-12-30T10:00:00") });
  saved = null;
  storage = "open";
  tabName = "";
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  Reflect.deleteProperty(globalThis, "localStorage");
});

describe("a first visit", () => {
  it("starts at the entrance", () => {
    expect(visit("/")).toBe("entrance");
    expect(visit("/?ref=cv")).toBe("entrance");
  });

  it.each(["/bfr", "/cv", "/projects"])("%s opens on the desktop", (path) => {
    expect(visit(path)).toBe("desktop");
  });

  it.each(["/page", "/#weather", "/page#bfr-stack", "/bfr#bfr-stack"])("%s opens the page", (path) => {
    expect(visit(path)).toBe("page");
  });

  it.each(["/", "/bfr"])("%s opens the page on a phone", (path) => {
    expect(visit(path, { isWide: false })).toBe("page");
  });

  it.each(["/#handoff=abc123", "/?handoff=abc123"])("%s goes on with the conversation", (path) => {
    expect(visit(path)).toBe("desktop");
  });

  it("asks when the code is empty", () => {
    expect(visit("/?handoff=")).toBe("entrance");
  });
});

describe.each(["desktop", "page"] as const)("after choosing the %s", (view) => {
  beforeEach(() => {
    visit("/");
    rememberView(view);
  });

  it("opens it for 30 days, then asks again", () => {
    expect(visit("/")).toBe(view);
    vi.advanceTimersByTime(29 * DAY);
    expect(visit("/")).toBe(view);
    expect(visit("/bfr")).toBe(view);
    vi.advanceTimersByTime(2 * DAY);
    expect(visit("/")).toBe("entrance");
    expect(visit("/bfr")).toBe("desktop");
  });

  it("counts again from the next choice", () => {
    vi.advanceTimersByTime(20 * DAY);
    rememberView(view);
    vi.advanceTimersByTime(20 * DAY);
    expect(visit("/")).toBe(view);
  });
});

describe.each(["desktop", "page"])("%s, chosen before there was a date", (view) => {
  it("is kept, for 30 days from now", () => {
    saved = view;
    expect(visit("/")).toBe(view);
    vi.advanceTimersByTime(20 * DAY);
    expect(visit("/")).toBe(view);
    vi.advanceTimersByTime(11 * DAY);
    expect(visit("/")).toBe("entrance");
  });

  it("is kept when it can't be dated", () => {
    saved = view;
    storage = "full";
    expect(visit("/")).toBe(view);
  });
});

describe("storage that can't be used", () => {
  it.each(["", "blog", "entrance", "page soon", "page -1", "page 1 2", "null", '{"view":"page"}'])(
    "asks when it holds %j",
    (value) => {
      saved = value;
      expect(visit("/")).toBe("entrance");
      expect(visit("/bfr")).toBe("desktop");
    }
  );

  it("asks when the date is far in the future", () => {
    saved = `page ${Date.now() + 400 * DAY}`;
    expect(visit("/")).toBe("entrance");
  });

  it.each(["blocked", "full"] as const)("holds a choice for the tab when it is %s", (kind) => {
    storage = kind;
    expect(visit("/")).toBe("entrance");
    rememberView("page");
    expect(visit("/")).toBe("page");
    rememberView("desktop");
    expect(visit("/")).toBe("desktop");
    tabName = "";
    expect(visit("/")).toBe("entrance");
  });

  it("leaves the tab's name alone otherwise", () => {
    visit("/");
    tabName = "someone else's";
    rememberView("page");
    expect(tabName).toBe("someone else's");
    storage = "blocked";
    rememberView("page");
    expect(tabName).toBe("someone else's");
    expect(visit("/")).toBe("entrance");
  });

  it("goes back to storage once that works again", () => {
    storage = "blocked";
    visit("/");
    rememberView("page");
    storage = "open";
    rememberView("desktop");
    expect(tabName).toBe("");
    expect(visit("/")).toBe("desktop");
  });
});
