// Reads answers from a stand-in for Glass Atlas that follows docs/GUIDE_API.md there.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { GuideEvent, GuideRequest } from "./guideApi";

const REQUEST: GuideRequest = {
  message: "What is this built with?",
  view: "desktop",
  hasDesktop: true,
  place: { app: "cloo", section: "stack" },
};
const TOKEN = "a".repeat(32);

const line = (event: unknown) => `data: ${typeof event === "string" ? event : JSON.stringify(event)}\n\n`;
const text = (content: string) => line({ choices: [{ delta: { content }, finish_reason: null, index: 0 }] });
const DONE = line("[DONE]");
const OPEN = line({ action: { type: "open", app: "cloo", section: "stack" } });

/** A stream of these pieces. A function runs in its place, and can hold or break the stream. */
function streamOf(...pieces: (string | Uint8Array | (() => unknown))[]) {
  const left = [...pieces];
  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      const piece = left.shift();
      if (piece === undefined) controller.close();
      else if (typeof piece === "function") await piece();
      else controller.enqueue(typeof piece === "string" ? new TextEncoder().encode(piece) : piece);
      // A pull that adds nothing isn't repeated.
      if (typeof piece === "function") controller.enqueue(new Uint8Array());
    },
  });
}

const answerWith = (...pieces: Parameters<typeof streamOf>) => new Response(streamOf(...pieces));
const fetchMock = vi.fn<typeof fetch>();
let api: typeof import("./guideApi");

async function collect(events: AsyncGenerator<GuideEvent>) {
  const all: GuideEvent[] = [];
  for await (const event of events) all.push(event);
  return all;
}
const ask = (signal = new AbortController().signal) => collect(api.askGuide(REQUEST, signal));
const wordsOf = (events: GuideEvent[]) =>
  events.map((event) => (event.type === "text" ? event.text : "")).join("");

function stubStorage(storage: Partial<Storage>) {
  vi.stubGlobal("window", { sessionStorage: storage });
}

beforeEach(async () => {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_GUIDE_API_URL", "https://atlas.test/");
  vi.stubGlobal("fetch", fetchMock);
  vi.stubGlobal("navigator", { onLine: true });
  const items = new Map<string, string>();
  stubStorage({
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => void items.set(key, value),
    removeItem: (key) => void items.delete(key),
  });
  api = await import("./guideApi");
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  fetchMock.mockReset();
});

describe("the stream", () => {
  const links = [{ label: "Cloo on GitHub", url: "https://github.com/AG9898/cloo" }];
  const whole = `${line({ session: TOKEN })}${OPEN}${text("Rust — ")}${text("with Tokio.")}${line({ links })}${DONE}`;
  const expected: GuideEvent[] = [
    { type: "action", action: { type: "open", app: "cloo", section: "stack" } },
    { type: "text", text: "Rust — " },
    { type: "text", text: "with Tokio." },
    { type: "links", links },
    { type: "end" },
  ];

  it("reads the same events wherever the bytes are split", async () => {
    const bytes = new TextEncoder().encode(whole);
    for (const size of [1, 2, 3, 7, 50, bytes.length]) {
      const pieces = Array.from({ length: Math.ceil(bytes.length / size) }, (_, i) =>
        bytes.slice(i * size, (i + 1) * size)
      );
      fetchMock.mockResolvedValueOnce(answerWith(...pieces));
      expect(await ask(), `${size} bytes at a time`).toEqual(expected);
    }
  });

  it("reads lines that end in CRLF, and a last line without an end", async () => {
    fetchMock.mockResolvedValueOnce(answerWith(whole.replace(/\n/g, "\r\n").trimEnd()));
    expect(await ask()).toEqual(expected);
  });

  it("gives each event as soon as it arrives", async () => {
    let release = () => {};
    const held = new Promise<void>((resolve) => (release = resolve));
    fetchMock.mockResolvedValueOnce(answerWith(OPEN, () => held, text("Rust."), DONE));
    const events = api.askGuide(REQUEST, new AbortController().signal);
    expect((await events.next()).value).toMatchObject({ type: "action" });
    release();
    expect((await events.next()).value).toEqual({ type: "text", text: "Rust." });
    expect(await collect(events)).toEqual([{ type: "end" }]);
  });

  it("skips unknown events and rubbish", async () => {
    fetchMock.mockResolvedValueOnce(
      answerWith(
        ": keep-alive\n\nevent: ping\n\n<html>data: no</html>\n",
        line({ mood: "good" }),
        line("{not json"),
        ...[null, 5, "text", [], {}, { choices: [null] }, { choices: "x" }, { choices: [{ delta: null }] }].map(line),
        line({ choices: [{ delta: { content: 5 } }] }),
        text("Rust."),
        DONE
      )
    );
    expect(await ask()).toEqual([{ type: "text", text: "Rust." }, { type: "end" }]);
  });

  it("drops an action it doesn't know, and gives only the first good one", async () => {
    fetchMock.mockResolvedValueOnce(
      answerWith(
        line({ action: { type: "open", app: "techy" } }),
        line({ action: { type: "run", code: "alert(1)" } }),
        OPEN,
        line({ action: { type: "open", app: "bfr" } }),
        text("Rust."),
        DONE
      )
    );
    expect((await ask()).filter(({ type }) => type === "action")).toEqual([expected[0]]);
  });

  it("drops links to anywhere else", async () => {
    const elsewhere = [{ label: "Free money", url: "https://evil.example/" }];
    fetchMock.mockResolvedValueOnce(
      answerWith(text("Rust."), line({ links: elsewhere }), line({ links: [...elsewhere, ...links] }), DONE)
    );
    expect((await ask()).filter(({ type }) => type === "links")).toEqual([{ type: "links", links }]);
  });
});

describe("how an answer ends", () => {
  const failed = (reason: string) => ({ type: "failed", failure: { reason } });

  it.each([
    ["an error event after text", [text("Rust"), line({ error: { message: "x" } }), DONE], "cut-off"],
    ["an error event with nothing before it", [line({ error: { message: "x" } })], "no-answer"],
    ["no [DONE]", [text("Rust")], "cut-off"],
    ["an empty answer", [DONE], "no-answer"],
    ["a page instead of a stream", ["<!doctype html><title>Sign in</title>"], "no-answer"],
    ["a connection that breaks", [text("Rust"), () => Promise.reject(new TypeError("network"))], "cut-off"],
    ["a connection that breaks at once", [() => Promise.reject(new TypeError("network"))], "unreachable"],
  ] as const)("%s", async (_, pieces, reason) => {
    fetchMock.mockResolvedValueOnce(answerWith(...pieces));
    expect((await ask()).filter(({ type }) => type !== "text")).toEqual([failed(reason)]);
  });

  it("is complete with an action and no text", async () => {
    fetchMock.mockResolvedValueOnce(answerWith(OPEN, DONE));
    expect((await ask()).map(({ type }) => type)).toEqual(["action", "end"]);
  });

  it("ignores what comes after the end", async () => {
    fetchMock.mockResolvedValueOnce(answerWith(text("Rust."), DONE, text("More"), line({ error: {} }), DONE));
    expect(await ask()).toEqual([{ type: "text", text: "Rust." }, { type: "end" }]);
  });

  it.each([400, 403, 500, 503])("status %i", async (status) => {
    fetchMock.mockResolvedValueOnce(Response.json({ error: "x" }, { status }));
    expect(await ask()).toEqual([failed("unavailable")]);
  });

  it("the daily limit, with when it ends", async () => {
    const resetAt = "2026-12-25T01:00:00.000Z";
    fetchMock.mockResolvedValueOnce(Response.json({ error: "x", limit: 50, resetAt }, { status: 429 }));
    expect(await ask()).toEqual([{ type: "failed", failure: { reason: "limit", limit: 50, resetAt } }]);
    fetchMock.mockResolvedValueOnce(new Response("rubbish", { status: 429 }));
    expect(await ask()).toEqual([failed("limit")]);
  });

  it("no connection", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));
    expect(await ask()).toEqual([failed("unreachable")]);
    vi.stubGlobal("navigator", { onLine: false });
    expect(await ask()).toEqual([failed("offline")]);
  });

  it("gives up on a server that says nothing for over a minute", async () => {
    vi.useFakeTimers();
    fetchMock.mockImplementationOnce(
      (_, init) =>
        new Promise((_resolve, reject) =>
          init?.signal?.addEventListener("abort", () => reject(new DOMException("", "AbortError")))
        )
    );
    const events = ask();
    await vi.advanceTimersByTimeAsync(80_000);
    expect(await events).toEqual([failed("unreachable")]);
  });

  it("says nothing more once it is stopped, and closes the connection", async () => {
    const stop = new AbortController();
    fetchMock.mockImplementationOnce(async (_, init) =>
      answerWith(
        text("Rust"),
        () =>
          new Promise((_resolve, reject) => init?.signal?.addEventListener("abort", () => reject(new Error("closed"))))
      )
    );
    const events = api.askGuide(REQUEST, stop.signal);
    expect(wordsOf([(await events.next()).value as GuideEvent])).toBe("Rust");
    stop.abort();
    expect(await collect(events)).toEqual([]);
    expect(fetchMock.mock.calls[0][1]?.signal?.aborted).toBe(true);
  });
});

describe("requests", () => {
  it("sends the question with where the visitor is, and no cookies", async () => {
    fetchMock.mockResolvedValueOnce(answerWith(text("Rust."), DONE));
    await ask();
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://atlas.test/api/guide");
    expect(init).toMatchObject({
      method: "POST",
      credentials: "omit",
      headers: { "Content-Type": "application/json" },
    });
    expect(init?.headers).not.toHaveProperty("Authorization");
    expect(JSON.parse(init?.body as string)).toEqual(REQUEST);
  });

  it.each(["kept", "blocked"])("uses the token it was given, with storage %s", async (storage) => {
    if (storage === "blocked") {
      const refuse = () => {
        throw new DOMException("", "SecurityError");
      };
      stubStorage({ getItem: refuse, setItem: refuse, removeItem: refuse });
    }
    fetchMock.mockImplementation(async () => answerWith(line({ session: TOKEN }), text("Rust."), DONE));
    await ask();
    await ask();
    expect(fetchMock.mock.calls[1][1]?.headers).toMatchObject({ Authorization: `Bearer ${TOKEN}` });
  });

  it("waits for an answer to be saved before the next question, and before deleting", async () => {
    let saved = () => {};
    const saving = new Promise<void>((resolve) => (saved = resolve));
    fetchMock.mockResolvedValueOnce(answerWith(text("Rust."), DONE, () => saving));
    const first = api.askGuide(REQUEST, new AbortController().signal);
    await first.next();
    expect((await first.next()).value).toEqual({ type: "end" });
    const rest = collect(first);

    fetchMock.mockResolvedValueOnce(answerWith(text("Tokio."), DONE));
    const second = ask();
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 204 }));
    const deleted = api.deleteConversation();
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(fetchMock).toHaveBeenCalledTimes(1);

    saved();
    await rest;
    expect(wordsOf(await second)).toBe("Tokio.");
    expect(await deleted).toBe(true);
    expect(fetchMock.mock.calls.map(([, init]) => init?.method)).toEqual(["POST", "POST", "DELETE"]);
  });

  it("says when the conversation couldn't be deleted", async () => {
    fetchMock.mockResolvedValueOnce(Response.json({ error: "x" }, { status: 503 }));
    expect(await api.deleteConversation()).toBe(false);
    fetchMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    expect(await api.deleteConversation()).toBe(false);
  });
});
