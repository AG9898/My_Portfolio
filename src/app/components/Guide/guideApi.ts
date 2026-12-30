// ─── Guide API ────────────────────────────────────────────────────────────────
// Talks to Glass Atlas. The contract is docs/GUIDE_API.md in that repository.
// Load it with import(): most visitors never ask anything that needs it.
// Everything that arrives is checked here before the rest of the guide sees it.

import { getView, type View } from "../View/viewState";
import {
  describeAction,
  isCommand,
  parseGuideAction,
  type GuideAction,
  type GuidePlace,
} from "./guideActions";
import {
  EARLIER_COMMAND,
  KEPT_MS,
  readToken,
  saveToken,
  type SavedMessage,
} from "./guideConversation";
import { getConnectionFailure, getLimitFailure, type GuideFailure } from "./guideFailures";
import { parseGuideLinks, type GuideLinkButton } from "./guideLinks";

export interface GuideRequest {
  message: string;
  view: View;
  /** False on screens too small for windows. */
  hasDesktop: boolean;
  /** What the visitor is looking at. */
  place: Pick<GuidePlace, "app" | "section"> | null;
}

export type GuideEvent =
  /** At most one per answer. */
  | { type: "action"; action: GuideAction }
  | { type: "text"; text: string }
  | { type: "links"; links: GuideLinkButton[] }
  /** Every answer ends with one of these two. */
  | { type: "end" }
  | { type: "failed"; failure: GuideFailure };

type StreamEvent =
  | Exclude<GuideEvent, { type: "failed" }>
  | { type: "session"; token: unknown }
  | { type: "error" };

const ENDPOINT = `${process.env.NEXT_PUBLIC_GUIDE_API_URL?.replace(/\/+$/, "")}/api/guide`;

/** Longer than Glass Atlas ever takes to try its models and give up. */
const SILENCE_MS = 75_000;
/** After an answer, Glass Atlas keeps the stream open while it saves it. */
const SAVING_MS = 5_000;
/** For the requests that need no model. */
const SHORT_MS = 10_000;

/**
 * The commands that come without words, because the portfolio says itself what
 * happened. They wait for the end of the answer: words would mean that a model
 * wrote it, and no answer may close or move anything. `close` with one `app` is
 * older and comes with "Closing BFR.", so it can't be told apart like this.
 */
const comesAlone = (action: GuideAction) =>
  isCommand(action) && !(action.type === "close" && "app" in action);

/**
 * Settles once the last answer is saved. The next request waits for it, so a
 * follow-up can't arrive before the answer it is about.
 */
let lastAnswer: Promise<void> = Promise.resolve();
/** The request whose answer is still arriving. */
let arriving: AbortController | null = null;

/**
 * Asks a question. Gives what arrives, then `end` or `failed`, and never throws.
 * Read it to the end: it finishes a little after `end`, once the answer is saved.
 * Aborting `signal` stops the answer, and nothing follows.
 */
export async function* askGuide(
  request: GuideRequest,
  signal: AbortSignal
): AsyncGenerator<GuideEvent, void> {
  const previous = lastAnswer;
  let settle = () => {};
  lastAnswer = new Promise((resolve) => (settle = resolve));

  const connection = new AbortController();
  arriving = connection;
  const isComplete = () => {
    if (arriving === connection) arriving = null;
  };
  const disconnect = () => connection.abort();
  signal.addEventListener("abort", disconnect, { once: true });
  let timer: ReturnType<typeof setTimeout> | undefined;
  const allow = (ms: number) => {
    clearTimeout(timer);
    timer = setTimeout(disconnect, ms);
  };

  let hasText = false;
  let hasAction = false;
  let command: GuideAction | null = null;
  let isOver = false;
  try {
    await previous;
    if (signal.aborted) return;
    allow(SILENCE_MS);
    const response = await call(ENDPOINT, "POST", connection.signal, request);
    if (response.status === 429) {
      const body: unknown = await response.json().catch(() => null);
      if (!signal.aborted) yield { type: "failed", failure: getLimitFailure(body) };
      return;
    }
    if (!response.ok || !response.body) {
      yield { type: "failed", failure: { reason: "unavailable" } };
      return;
    }

    for await (const event of readGuideStream(response.body, () => allow(isOver ? SAVING_MS : SILENCE_MS))) {
      if (signal.aborted) return;
      if (isOver) continue;
      switch (event.type) {
        case "session":
          saveToken(event.token);
          break;
        case "action":
          if (hasAction) break;
          hasAction = true;
          if (comesAlone(event.action)) command = event.action;
          else yield event;
          break;
        case "text":
          hasText = true;
          yield event;
          break;
        case "links":
          yield event;
          break;
        case "end":
        case "error":
          isOver = true;
          isComplete();
          allow(SAVING_MS);
          if (event.type === "end" && command && !hasText) yield { type: "action", action: command };
          if (event.type === "end" && (hasText || hasAction)) yield { type: "end" };
          else yield { type: "failed", failure: { reason: hasText ? "cut-off" : "no-answer" } };
      }
    }
    if (!isOver && !signal.aborted) {
      yield { type: "failed", failure: { reason: hasText ? "cut-off" : "no-answer" } };
    }
  } catch {
    if (isOver || signal.aborted) return;
    yield { type: "failed", failure: hasText ? { reason: "cut-off" } : getConnectionFailure() };
  } finally {
    clearTimeout(timer);
    signal.removeEventListener("abort", disconnect);
    isComplete();
    settle();
  }
}

/** Starts over on Glass Atlas. False when it couldn't. */
export async function deleteConversation(token = readToken()): Promise<boolean> {
  await lastAnswer;
  const { signal, clear } = giveUpAfter(SHORT_MS);
  try {
    return (await call(ENDPOINT, "DELETE", signal, undefined, token)).ok;
  } catch {
    return false;
  } finally {
    clear();
  }
}

/**
 * Exchanges a code from Glass Atlas for a copy of the conversation there, which
 * is the one the next question belongs to. Empty when that isn't possible, and
 * then nothing has changed.
 */
export async function exchangeHandoff(code: string): Promise<SavedMessage[]> {
  const { signal, clear } = giveUpAfter(SHORT_MS);
  try {
    const response = await call(`${ENDPOINT}/handoff`, "POST", signal, { code }, null);
    if (!response.ok) return [];
    const { token, messages } = Object(await response.json()) as Record<string, unknown>;
    const previous = readToken();
    if (!saveToken(token)) return [];
    // Nothing asks about the tab's earlier conversation again, so Glass Atlas
    // needn't keep it. If this fails, it is gone within 24 hours anyway.
    if (previous) void deleteConversation(previous);
    return Array.isArray(messages) ? messages.flatMap((m) => readHandedOver(m, Date.now())) : [];
  } catch {
    return [];
  } finally {
    clear();
  }
}

/**
 * A code that takes the conversation to Glass Atlas, or null. An answer that is
 * being saved comes along. One that is still arriving doesn't.
 */
export async function makeReturnCode(signal: AbortSignal): Promise<string | null> {
  if (!arriving) await lastAnswer;
  if (signal.aborted) return null;
  try {
    const response = await call(`${ENDPOINT}/return`, "POST", signal);
    if (!response.ok) return null;
    const { code } = Object(await response.json()) as { code?: unknown };
    return typeof code === "string" && code ? code : null;
  } catch {
    return null;
  }
}

/** One message from the exchange, as the lines it is in the pane. */
function readHandedOver(value: unknown, now: number): SavedMessage[] {
  const message = Object(value) as Record<string, unknown>;
  const { role, content } = message;
  if (typeof content !== "string") return [];
  // When it was sent, so that this copy expires with the original.
  const sent = typeof message.at === "string" ? Date.parse(message.at) : NaN;
  const at = sent <= now ? sent : now;
  if (now - at >= KEPT_MS) return [];
  const action = role === "assistant" ? parseGuideAction(message.action) : null;
  // It came from this site and went back and forth. Only the tab it was asked in
  // knows what it did to the windows.
  if (!content.trim()) return action && isCommand(action) ? [{ role: "note", text: EARLIER_COMMAND, at }] : [];
  if (role === "user") return [{ role: "visitor", text: content, at }];
  if (role !== "assistant") return [];

  const links = parseGuideLinks(message.links);
  return [
    ...(action && action.type !== "tour" && !isCommand(action)
      ? [{ role: "action" as const, text: describeAction(action, getView()), action, at }]
      : []),
    { role: "guide", text: content, at, ...(links.length > 0 && { links }) },
  ];
}

function giveUpAfter(ms: number) {
  const connection = new AbortController();
  const timer = setTimeout(() => connection.abort(), ms);
  return { signal: connection.signal, clear: () => clearTimeout(timer) };
}

function call(
  url: string,
  method: string,
  signal: AbortSignal,
  body?: unknown,
  token: string | null = readToken()
) {
  return fetch(url, {
    method,
    headers: {
      ...(body !== undefined && { "Content-Type": "application/json" }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    // No cookies: the token says who is asking, and only when this sends it.
    credentials: "omit",
    cache: "no-store",
    signal,
  });
}

/**
 * The events of a stream, in order, however its bytes were split. Anything
 * unknown or broken is skipped. `onBytes` runs each time something arrives.
 */
export async function* readGuideStream(
  body: ReadableStream<Uint8Array>,
  onBytes: () => void = () => {}
): AsyncGenerator<StreamEvent, void> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let unread = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      onBytes();
      unread += done ? decoder.decode() : decoder.decode(value, { stream: true });
      const lines = unread.split(/\r?\n/);
      unread = done ? "" : lines.pop() ?? "";
      for (const line of lines) {
        const event = parseLine(line);
        if (event) yield event;
      }
      if (done) return;
    }
  } finally {
    // Tells the server that nobody is listening any more. Does nothing after the end.
    void reader.cancel().catch(() => {});
  }
}

function parseLine(line: string): StreamEvent | null {
  if (!line.startsWith("data:")) return null;
  const data = line.slice("data:".length).trim();
  if (data === "[DONE]") return { type: "end" };

  let event: Record<string, unknown>;
  try {
    event = Object(JSON.parse(data));
  } catch {
    return null;
  }
  if (event.error) return { type: "error" };
  if (event.session) return { type: "session", token: event.session };
  if (event.action) {
    const action = parseGuideAction(event.action);
    return action && { type: "action", action };
  }
  if (event.links) {
    const links = parseGuideLinks(event.links);
    return links.length > 0 ? { type: "links", links } : null;
  }
  const choices = event.choices as { delta?: { content?: unknown } | null }[] | undefined;
  const text = Array.isArray(choices) ? choices[0]?.delta?.content : null;
  return typeof text === "string" && text ? { type: "text", text } : null;
}
