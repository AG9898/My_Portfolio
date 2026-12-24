// ─── Guide conversation ───────────────────────────────────────────────────────
// What the pane shows, and how it survives a reload. Glass Atlas only knows the
// questions it answered itself, so the tab keeps its own copy, with the written
// answers and the action lines, in session storage. That storage can be blocked:
// everything then works until the page is left.

import { isCommand, parseGuideAction, type PlaceAction } from "./guideActions";
import { parseFailure, type GuideFailure } from "./guideFailures";
import { parseGuideLinks, type GuideLinkButton } from "./guideLinks";
import type { GuideUndo } from "./useGuideCommands";

type MessageContent =
  | { role: "visitor"; text: string }
  /**
   * `text` is Markdown. Stopped by the visitor, it shows only the first `stoppedAt`
   * characters of its words, which is what they had seen.
   */
  | { role: "guide"; text: string; links?: GuideLinkButton[]; stoppedAt?: number }
  | { role: "action"; text: string; action: PlaceAction }
  /** `undo` is only good while the windows are remembered, so a reload drops it. */
  | { role: "note"; text: string; undo?: GuideUndo }
  | { role: "failure"; failure: GuideFailure };

export type GuideMessage = MessageContent & { id: number; at: number };

/** Omit would merge the kinds into one. */
type WithoutId<M> = M extends unknown ? Omit<M, "id"> : never;
export type SavedMessage = WithoutId<GuideMessage>;
export type NewMessage = MessageContent;

const TOKEN_KEY = "portfolio-guide-token";
const CONVERSATION_KEY = "portfolio-guide-conversation";
/** As long as Glass Atlas keeps a message. */
export const KEPT_MS = 24 * 60 * 60 * 1000;

function read(key: string): string | null {
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string | null) {
  try {
    if (value === null) window.sessionStorage.removeItem(key);
    else window.sessionStorage.setItem(key, value);
  } catch {
    // Storage can be unavailable in private or locked-down browser contexts.
  }
}

/** Used when it couldn't be stored. */
let tokenInMemory: string | null = null;

export const readToken = () => read(TOKEN_KEY) ?? tokenInMemory;

/** `value` comes from the API. False, and nothing saved, when it can't go in a header. */
export function saveToken(value: unknown): boolean {
  if (typeof value !== "string" || !/^[\w-]{1,200}$/.test(value)) return false;
  tokenInMemory = value;
  write(TOKEN_KEY, value);
  return true;
}

/** `isReplying` marks a question that was still waiting for its answer. */
export function saveConversation(messages: readonly GuideMessage[], isReplying: boolean) {
  write(CONVERSATION_KEY, messages.length ? JSON.stringify({ messages, isReplying }) : null);
}

/** The tab's conversation, checked again because older code may have saved it. */
export function readConversation(now = Date.now()): SavedMessage[] {
  let saved: { messages?: unknown; isReplying?: unknown };
  try {
    saved = Object(JSON.parse(read(CONVERSATION_KEY) ?? "null"));
  } catch {
    return [];
  }
  if (!Array.isArray(saved.messages)) return [];
  const messages = saved.messages
    .map(parseMessage)
    .filter((message): message is SavedMessage => message !== null && now - message.at < KEPT_MS);
  if (saved.isReplying === true && messages.length > 0) {
    messages.push({ role: "failure", failure: { reason: "reloaded" }, at: now });
  }
  return messages;
}

/** The line above a conversation from Glass Atlas, or in place of one. */
export const ARRIVAL_NOTES = {
  continued: "Continued from Glass Atlas",
  failed: "Your conversation on Glass Atlas couldn't be opened here",
} as const;

/**
 * Adds a conversation from Glass Atlas under this tab's own. Someone who went
 * back there and came here again brings along what this tab already shows, so
 * that is only kept in its new place, with one line above it.
 */
export function continueConversation(
  current: readonly GuideMessage[],
  carried: readonly GuideMessage[]
): GuideMessage[] {
  const describe = (message: GuideMessage) =>
    JSON.stringify([message.role, message.role === "failure" ? null : message.text, message.at]);
  const repeated = new Set(carried.map(describe));
  const notes: string[] = Object.values(ARRIVAL_NOTES);
  return [
    ...current.filter(
      (message) =>
        !repeated.has(describe(message)) && !(message.role === "note" && notes.includes(message.text))
    ),
    ...carried,
  ];
}

function parseMessage(value: unknown): SavedMessage | null {
  const { role, text, at, ...rest } = Object(value) as Record<string, unknown>;
  if (typeof at !== "number") return null;
  if (role === "failure") {
    const failure = parseFailure(rest.failure);
    return failure && { role, failure, at };
  }
  if (typeof text !== "string") return null;
  switch (role) {
    case "visitor":
    case "note":
      return { role, text, at };
    case "guide": {
      const links = parseGuideLinks(rest.links);
      return {
        role,
        text,
        at,
        ...(links.length > 0 && { links }),
        ...(typeof rest.stoppedAt === "number" && { stoppedAt: rest.stoppedAt }),
      };
    }
    case "action": {
      const action = parseGuideAction(rest.action);
      if (!action || action.type === "tour") return null;
      // Nobody closes a window by pressing an old line about it.
      return isCommand(action) ? { role: "note", text, at } : { role, text, action, at };
    }
    default:
      return null;
  }
}
