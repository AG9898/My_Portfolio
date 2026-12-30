// What happens to the new tab. Whether a browser lets it open is checked in one (docs/TESTING.md).

import type { MouseEvent } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const TOKEN = "a".repeat(32);
const ATLAS = "https://glassatlas.dev";
const fetchMock = vi.fn<typeof fetch>();

let guide: typeof import("./guideReturn");
let items: Map<string, string>;
let isWide: boolean;
let listeners: Set<(event: unknown) => void>;
const openTab = vi.fn();

function makeTab() {
  return { opener: "this tab" as unknown, closed: false, sessionStorage: { clear: vi.fn() }, location: { replace: vi.fn() } };
}

beforeEach(async () => {
  vi.resetModules();
  vi.useFakeTimers();
  vi.stubEnv("NEXT_PUBLIC_GUIDE_API_URL", "https://atlas.test");
  vi.stubGlobal("fetch", fetchMock);
  items = new Map([["portfolio-guide-token", TOKEN]]);
  isWide = true;
  listeners = new Set();
  vi.stubGlobal("window", {
    open: openTab,
    matchMedia: () => ({ matches: isWide }),
    sessionStorage: { getItem: (key: string) => items.get(key) ?? null },
    addEventListener: (_: string, listener: (event: unknown) => void) => listeners.add(listener),
    removeEventListener: (_: string, listener: (event: unknown) => void) => listeners.delete(listener),
  });
  fetchMock.mockImplementation(async () => Response.json({ code: "abc" }));
  guide = await import("./guideReturn");
  await import("./guideApi");
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  fetchMock.mockReset();
  openTab.mockReset();
});

function press(href: string, keys: Partial<MouseEvent> = {}) {
  const event = { currentTarget: { href }, preventDefault: vi.fn(), ...keys };
  guide.bringConversation(event as unknown as MouseEvent<HTMLAnchorElement>);
  return event;
}

describe("a link to Glass Atlas", () => {
  it.each([
    [`${ATLAS}/`, `${ATLAS}/ask#handoff=abc`],
    [`${ATLAS}/notes/the-loop`, `${ATLAS}/notes/the-loop#handoff=abc`],
  ])("%s opens %s, in a tab that has nothing of this one", async (href, address) => {
    const tab = makeTab();
    openTab.mockReturnValue(tab);
    const event = press(href);

    // All of this during the press.
    expect(openTab.mock.calls).toEqual([["", "_blank"]]);
    expect(event.preventDefault).toHaveBeenCalled();
    expect(tab.opener).toBeNull();
    expect(tab.sessionStorage.clear).toHaveBeenCalled();
    expect(tab.location.replace).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(100);
    expect(tab.location.replace.mock.calls).toEqual([[address]]);
    expect(fetchMock.mock.calls).toMatchObject([
      ["https://atlas.test/api/guide/return", { method: "POST", headers: { Authorization: `Bearer ${TOKEN}` } }],
    ]);
  });

  it("opens as it is after two seconds without a code", async () => {
    fetchMock.mockImplementation(() => new Promise(() => {}));
    const tab = makeTab();
    openTab.mockReturnValue(tab);
    press(`${ATLAS}/`);
    await vi.advanceTimersByTimeAsync(1999);
    expect(tab.location.replace).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(tab.location.replace.mock.calls).toEqual([[`${ATLAS}/`]]);
    expect(fetchMock.mock.calls[0][1]?.signal?.aborted).toBe(true);
  });

  it.each([
    ["an older Glass Atlas", async () => new Response("Not found", { status: 404 })],
    ["one that is down", async () => Promise.reject(new TypeError("Failed to fetch"))],
    ["no conversation there", async () => Response.json({ error: "x", code: "no" }, { status: 409 })],
    ["an odd answer", async () => Response.json({ code: 5 })],
  ])("opens as it is with %s", async (_, answer) => {
    fetchMock.mockImplementation(answer);
    const tab = makeTab();
    openTab.mockReturnValue(tab);
    press(`${ATLAS}/notes/the-loop`);
    await vi.advanceTimersByTimeAsync(100);
    expect(tab.location.replace.mock.calls).toEqual([[`${ATLAS}/notes/the-loop`]]);
  });

  it("is left to the browser with a key held down, on a phone, or without a conversation", () => {
    for (const key of ["metaKey", "ctrlKey", "shiftKey", "altKey"]) press(`${ATLAS}/`, { [key]: true });
    isWide = false;
    press(`${ATLAS}/`);
    isWide = true;
    items.clear();
    const event = press(`${ATLAS}/`);
    expect(openTab).not.toHaveBeenCalled();
    expect(event.preventDefault).not.toHaveBeenCalled();
  });

  it("is left to the browser when the tab is blocked", () => {
    openTab.mockReturnValue(null);
    expect(press(`${ATLAS}/`).preventDefault).not.toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("is the only kind that gets a code", () => {
    for (const href of [
      "https://github.com/AG9898",
      "https://glassatlas.dev.evil.example/",
      "http://glassatlas.dev/",
      "mailto:me@example.com",
      `${ATLAS}/notes/the-loop#section-why`,
    ]) {
      press(href);
    }
    expect(openTab).not.toHaveBeenCalled();
  });
});

describe("Glass Atlas in its window", () => {
  const frame = { postMessage: vi.fn() };
  const wanted = { type: "handoff-code-wanted", id: "1" };
  const say = async (event: object) => {
    listeners.forEach((listen) => listen({ source: frame, origin: ATLAS, data: wanted, ...event }));
    await vi.advanceTimersByTimeAsync(100);
  };
  beforeEach(() => frame.postMessage.mockReset());

  it("gets a code, addressed to it alone", async () => {
    const stop = guide.answerFrame(() => frame as unknown as Window);
    await say({});
    expect(frame.postMessage.mock.calls).toEqual([[{ type: "handoff-code", id: "1", code: "abc" }, ATLAS]]);
    stop();
    expect(listeners.size).toBe(0);
  });

  it("hears at once that there is no conversation", async () => {
    items.clear();
    guide.answerFrame(() => frame as unknown as Window);
    await say({});
    expect(frame.postMessage.mock.calls).toEqual([[{ type: "handoff-code", id: "1", code: null }, ATLAS]]);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("is the only one that gets an answer", async () => {
    guide.answerFrame(() => frame as unknown as Window);
    await say({ origin: "https://evil.example" });
    await say({ origin: "null" });
    await say({ source: { postMessage: frame.postMessage } });
    await say({ data: null });
    await say({ data: { type: "handoff-code-wanted" } });
    await say({ data: { type: "something else", id: "1" } });
    guide.answerFrame(() => undefined);
    await say({ source: undefined });
    expect(frame.postMessage).not.toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
