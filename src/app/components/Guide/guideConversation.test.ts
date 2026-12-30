import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { findWritten, getSuggestions, GUIDE_QUESTIONS, GUIDE_TOURS } from "./guideAnswers";
import { settleAction, type GuideSurroundings } from "./guideActions";
import {
  ARRIVAL_NOTES,
  continueConversation,
  EARLIER_COMMAND,
  readConversation,
  saveConversation,
  type GuideMessage,
} from "./guideConversation";
import { describeFailure } from "./guideFailures";

const KEY = "portfolio-guide-conversation";
const NOW = Date.UTC(2026, 11, 24, 12);
const HOUR = 60 * 60 * 1000;
const items = new Map<string, string>();

beforeEach(() => {
  items.clear();
  vi.stubGlobal("window", {
    sessionStorage: {
      getItem: (key: string) => items.get(key) ?? null,
      setItem: (key: string, value: string) => void items.set(key, value),
      removeItem: (key: string) => void items.delete(key),
    },
  });
});
afterEach(() => vi.unstubAllGlobals());

const MESSAGES: GuideMessage[] = [
  { id: 1, at: NOW - HOUR, role: "visitor", text: "What is Cloo?" },
  { id: 2, at: NOW - HOUR, role: "action", text: "Opened Cloo", action: { type: "open", app: "cloo" } },
  {
    id: 3,
    at: NOW - HOUR,
    role: "guide",
    text: "A **terminal**.",
    links: [{ label: "Cloo on GitHub", url: "https://github.com/AG9898/cloo" }],
  },
  { id: 4, at: NOW - HOUR, role: "note", text: "BFR isn't open" },
  { id: 5, at: NOW - HOUR, role: "failure", failure: { reason: "limit", limit: 50 } },
  { id: 6, at: NOW - HOUR, role: "guide", text: "Stopped **half way** through", stoppedAt: 12 },
];

describe("a conversation from Glass Atlas", () => {
  const visitor = (id: number, text: string, at: number): GuideMessage => ({ id, role: "visitor", text, at });
  const continued = (id: number, at: number): GuideMessage => ({ id, role: "note", text: ARRIVAL_NOTES.continued, at });
  const texts = (messages: GuideMessage[]) => messages.map((m) => (m.role === "failure" ? "failure" : m.text));

  it("goes under what the tab had", () => {
    const carried = [continued(6, NOW), visitor(7, "What is BFR?", NOW)];
    expect(continueConversation(MESSAGES, carried)).toEqual([...MESSAGES, ...carried]);
  });

  it("is not shown twice when it comes along again, with more in it", () => {
    const first = [continued(1, NOW - HOUR), visitor(2, "What is BFR?", NOW - HOUR)];
    const askedHere = visitor(3, "And Cloo?", NOW);
    const again = [continued(4, NOW), visitor(5, "What is BFR?", NOW - HOUR), visitor(6, "And buddy?", NOW)];
    expect(texts(continueConversation([...first, askedHere], again))).toEqual([
      "And Cloo?",
      ARRIVAL_NOTES.continued,
      "What is BFR?",
      "And buddy?",
    ]);
  });

  it("keeps the same question when it was asked at another time", () => {
    const here = visitor(1, "What is BFR?", NOW - HOUR);
    expect(continueConversation([here], [visitor(2, "What is BFR?", NOW)])).toHaveLength(2);
  });
});

describe("a conversation that was on Glass Atlas and comes back", () => {
  const SECOND = 1000;
  const continued: GuideMessage = { id: 20, role: "note", text: ARRIVAL_NOTES.continued, at: NOW };
  /** Asked in this tab, which has its own time and shows more than Glass Atlas knows. */
  const own: GuideMessage[] = [
    { id: 1, at: NOW, role: "visitor", text: "What is Cloo?" },
    { id: 2, at: NOW + SECOND, role: "action", text: "Opened Cloo", action: { type: "open", app: "cloo" } },
    { id: 3, at: NOW + SECOND, role: "guide", text: "A terminal." },
    { id: 4, at: NOW + 9 * SECOND, role: "visitor", text: "close everything" },
    { id: 5, at: NOW + 9 * SECOND, role: "note", text: "Closed 4 windows" },
    { id: 6, at: NOW + 20 * SECOND, role: "visitor", text: "A question with a written answer" },
    { id: 7, at: NOW + 20 * SECOND, role: "guide", text: "The written answer." },
  ];
  const carried: GuideMessage[] = [
    continued,
    { id: 21, at: NOW - SECOND, role: "visitor", text: "What is Cloo?" },
    { id: 22, at: NOW - SECOND, role: "guide", text: "A terminal.\n" },
    { id: 23, at: NOW + 5 * SECOND, role: "visitor", text: "Asked on Glass Atlas" },
    { id: 24, at: NOW + 5 * SECOND, role: "guide", text: "Answered there." },
    { id: 25, at: NOW + 8 * SECOND, role: "visitor", text: "close everything" },
    { id: 26, at: NOW + 8 * SECOND, role: "note", text: EARLIER_COMMAND },
  ];

  it("shows each question once, in its place, as the tab had it", () => {
    const messages = continueConversation(own, carried);
    expect(messages.map((m) => m.role !== "failure" && m.text)).toEqual([
      "A question with a written answer",
      "The written answer.",
      ARRIVAL_NOTES.continued,
      "What is Cloo?",
      "Opened Cloo",
      "A terminal.",
      "Asked on Glass Atlas",
      "Answered there.",
      "close everything",
      "Closed 4 windows",
    ]);
    // The time and the last id are those that came along.
    expect(messages.slice(3, 6).every(({ at }) => at === NOW - SECOND)).toBe(true);
    expect(messages[messages.length - 1].id).toBe(26);
    expect(new Set(messages.map(({ id }) => id)).size).toBe(messages.length);
  });

  it("keeps what only looks the same", () => {
    const later = own.slice(0, 3).map((message) => ({ ...message, at: message.at + HOUR }));
    expect(continueConversation(later, carried)).toHaveLength(later.length + carried.length);
    const [asked, , answer] = own;
    const another = [asked, { ...answer, text: "Another answer." } as GuideMessage];
    expect(continueConversation(another, carried)).toHaveLength(another.length + carried.length);
    // Asked twice here, and only one of them was saved.
    const twice = [asked, answer, { ...asked, id: 8 }, { ...answer, id: 9 }] as GuideMessage[];
    expect(continueConversation(twice, carried.slice(0, 3))).toHaveLength(2 + 3);
  });
});

describe("the saved conversation", () => {
  it("comes back as it was", () => {
    saveConversation(MESSAGES, false);
    expect(readConversation(NOW)).toEqual(MESSAGES.map(({ id: _, ...message }) => message));
  });

  it("says when a reload interrupted an answer", () => {
    saveConversation(MESSAGES.slice(0, 1), true);
    expect(readConversation(NOW).map((m) => (m.role === "failure" ? m.failure.reason : m.role))).toEqual([
      "visitor",
      "reloaded",
    ]);
  });

  it("forgets a message after 24 hours, and everything after starting over", () => {
    const old = { ...MESSAGES[0], at: NOW - 25 * HOUR };
    saveConversation([old, MESSAGES[2]], false);
    expect(readConversation(NOW)).toHaveLength(1);
    saveConversation([], false);
    expect(items.size).toBe(0);
  });

  it("leaves out what it doesn't recognise", () => {
    const at = NOW;
    const messages = [
      null,
      { role: "guide", at },
      { role: "visitor", text: "No time" },
      { role: "admin", text: "x", at },
      { role: "action", text: "Opened Techy", action: { type: "open", app: "techy" }, at },
      { role: "failure", failure: { reason: "__proto__" }, at },
      { role: "guide", text: "Hi", links: [{ label: "x", url: "https://evil.example" }], stoppedAt: "1", at },
    ];
    items.set(KEY, JSON.stringify({ messages }));
    expect(readConversation(NOW)).toEqual([{ role: "guide", text: "Hi", at }]);
    for (const rubbish of ["", "{", "null", "5", '{"messages":5}']) {
      items.set(KEY, rubbish);
      expect(readConversation(NOW)).toEqual([]);
    }
  });

  it("keeps what was done to the windows as words, and nothing to press", () => {
    const window = { id: "bfr", route: "/bfr", minimized: false, maximized: false, snapped: "none" } as const;
    const geometry = { x: 0, y: 0, width: 900, height: 600 };
    const undo = {
      label: "Reopen them",
      verb: "Reopened",
      windows: [{ window: { ...window, geometry, restoreGeometry: geometry }, section: null, scroll: [] }],
    };
    saveConversation([{ id: 1, at: NOW, role: "note", text: "Closed 4 windows", undo }], false);
    expect(readConversation(NOW)).toEqual([{ at: NOW, role: "note", text: "Closed 4 windows" }]);

    // As older code saved it.
    const old = { role: "action", text: "Closed BFR", action: { type: "close", app: "bfr" }, at: NOW };
    items.set(KEY, JSON.stringify({ messages: [old] }));
    expect(readConversation(NOW)).toEqual([{ at: NOW, role: "note", text: "Closed BFR" }]);
  });

  it("does without storage", () => {
    vi.stubGlobal("window", {
      get sessionStorage() {
        throw new DOMException("", "SecurityError");
      },
    });
    expect(() => saveConversation(MESSAGES, false)).not.toThrow();
    expect(readConversation(NOW)).toEqual([]);
  });
});

describe("written answers", () => {
  it("are found however the question is typed", () => {
    for (const entry of [...GUIDE_TOURS, ...GUIDE_QUESTIONS]) {
      expect(findWritten(entry.question)).toBe(entry);
      expect(findWritten(` ${entry.question.toUpperCase().replace(/[?']/g, "")} `)).toBe(entry);
    }
  });

  it("are not guessed at", () => {
    for (const message of ["Do you know Rust or Go?", "rust", "", "?"]) expect(findWritten(message)).toBeNull();
  });

  it("are suggested with the tour first, until they are asked", () => {
    const [first, second] = getSuggestions(4);
    expect(first).toBe(GUIDE_TOURS[0].question);
    expect(getSuggestions(4)).toHaveLength(4);
    expect(getSuggestions(1, [first.toLowerCase()])).toEqual([second]);
  });
});

describe("settleAction", () => {
  const desktop: GuideSurroundings = { view: "desktop", hasDesktop: true };
  const page: GuideSurroundings = { view: "page", hasDesktop: true };
  const phone: GuideSurroundings = { ...page, hasDesktop: false };
  const place = { app: "cv", section: "skills" } as const;

  it("leaves what can be done as it is", () => {
    for (const action of [
      { type: "open", ...place },
      { type: "view", view: "page" },
      { type: "compare", left: { app: "bfr" }, right: { app: "cloo" } },
    ] as const) {
      expect(settleAction(action, desktop)).toEqual({ action });
    }
    expect(settleAction({ type: "view", view: "desktop" }, page)).toEqual({
      action: { type: "view", view: "desktop" },
    });
  });

  it("doesn't switch a small screen to the desktop, but goes to the place", () => {
    const note = "The desktop needs a wider screen than this one";
    expect(settleAction({ type: "view", view: "desktop" }, phone)).toEqual({ action: null, note });
    expect(settleAction({ type: "view", view: "desktop", place }, phone)).toEqual({
      action: { type: "open", ...place },
      note,
    });
  });

  it("goes to the place when the view is already showing", () => {
    expect(settleAction({ type: "view", view: "page", place }, page)).toEqual({
      action: { type: "open", ...place },
    });
    expect(settleAction({ type: "view", view: "page" }, page)).toEqual({
      action: null,
      note: "This is already the page",
    });
  });
});

describe("the daily limit's words", () => {
  const now = new Date(2026, 11, 24, 22, 0);
  const at = (date: Date) => describeFailure({ reason: "limit", limit: 50, resetAt: date.toISOString() }, now);

  it("say when to come back, in the visitor's own time", () => {
    expect(at(new Date(2026, 11, 24, 23, 4, 10))).toBe(
      "You've used all 50 messages for today. You can ask more today at 11:05 PM."
    );
    expect(at(new Date(2026, 11, 25, 9, 0))).toContain("tomorrow at 9:00 AM");
    expect(at(new Date(2026, 11, 26, 9, 0))).toContain("on December 26 at 9:00 AM");
  });

  it("still make sense without a time", () => {
    const words = "You've used all your messages for today. You can ask more within 24 hours.";
    expect(describeFailure({ reason: "limit" }, now)).toBe(words);
    expect(describeFailure({ reason: "limit", resetAt: "soon" }, now)).toBe(words);
  });
});
