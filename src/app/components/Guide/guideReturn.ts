// ─── Guide return ─────────────────────────────────────────────────────────────
// Takes the guide's conversation along to Glass Atlas, which gives a code for it
// that works once, for five minutes. For the links in a reply, and for Glass
// Atlas itself in the frame of its window.

import type { MouseEvent } from "react";
import { canShowDesktop } from "../View/viewState";
import { readToken } from "./guideConversation";
import { GLASS_ATLAS } from "./guideLinks";

/** The longest a visitor waits before the link opens without the conversation. */
const WAIT_MS = 2000;

/** Null without a conversation, or without a code in time. Never throws. */
export async function getReturnCode(): Promise<string | null> {
  if (!readToken()) return null;
  const connection = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<null>((resolve) => {
    timer = setTimeout(() => {
      connection.abort();
      resolve(null);
    }, WAIT_MS);
  });
  const code = import("./guideApi")
    .then(({ makeReturnCode }) => makeReturnCode(connection.signal))
    .catch(() => null);
  return Promise.race([code, late]).finally(() => clearTimeout(timer));
}

/**
 * For a press on any link in a reply. One to Glass Atlas opens there with the
 * conversation. Without one, on a phone, or with a key held down, the browser
 * follows the plain link.
 */
export function bringConversation(event: MouseEvent<HTMLAnchorElement>) {
  const url = new URL(event.currentTarget.href);
  if (url.origin !== GLASS_ATLAS.origin || url.hash) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (!canShowDesktop() || !readToken()) return;

  // Opened now and sent on later: after a wait, the browser would block it.
  const tab = window.open("", "_blank");
  if (!tab) return;
  event.preventDefault();
  tab.opener = null;
  try {
    // It starts with a copy of this tab's, and the guide's token is in there.
    tab.sessionStorage.clear();
  } catch {
    // Storage is blocked, so there is no copy.
  }
  void getReturnCode().then((code) => {
    if (tab.closed) return;
    // The conversation is on the chat's own page. Its front page is about the notes.
    const page = code && url.pathname === "/" ? new URL("/ask", url) : url;
    tab.location.replace(code ? `${page.href}#handoff=${encodeURIComponent(code)}` : page.href);
  });
}

/**
 * Gives Glass Atlas in this frame a code when it asks for one: a question asked
 * there opens in a new tab. Stops when the returned function is called.
 */
export function answerFrame(getFrame: () => Window | null | undefined) {
  const answer = async ({ source, origin, data }: MessageEvent<unknown>) => {
    const frame = getFrame();
    if (!frame || source !== frame || origin !== GLASS_ATLAS.origin) return;
    const { type, id } = Object(data) as { type?: unknown; id?: unknown };
    if (type !== "handoff-code-wanted" || typeof id !== "string") return;
    const code = await getReturnCode();
    frame.postMessage({ type: "handoff-code", id, code }, GLASS_ATLAS.origin);
  };
  window.addEventListener("message", answer);
  return () => window.removeEventListener("message", answer);
}
