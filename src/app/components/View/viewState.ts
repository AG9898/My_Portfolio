// ─── View state ───────────────────────────────────────────────────────────────
// Which of the two views is showing: the desktop, or the page. The answer lives
// in one attribute on <html>, set by VIEW_SCRIPT before the first paint, so CSS,
// React and plain scripts can never disagree. Rules: docs/ARCHITECTURE.md, "Two
// Views".

import { useSyncExternalStore } from "react";
import { PAGE_PATH, VIEW_KEY, WIDE_QUERY } from "./viewScript";

export type View = "desktop" | "page";

/** The desktop needs room for windows; phones always get the page. */
export const canShowDesktop = () => window.matchMedia(WIDE_QUERY).matches;

export function watchDesktopFit(onChange: (fits: boolean) => void) {
  const query = window.matchMedia(WIDE_QUERY);
  const handler = () => onChange(query.matches);
  query.addEventListener("change", handler);
  return () => query.removeEventListener("change", handler);
}

/** What the address alone asks for, as used by Back and Forward. */
export function getViewForAddress(): View {
  const { pathname, hash } = window.location;
  return !canShowDesktop() || pathname === PAGE_PATH || hash.length > 1 ? "page" : "desktop";
}

export function rememberView(view: View) {
  try {
    window.localStorage.setItem(VIEW_KEY, view);
  } catch {
    // Storage can be unavailable in private or locked-down browser contexts.
  }
}

const listeners = new Set<() => void>();

export const getView = (): View =>
  document.documentElement.dataset.view === "desktop" ? "desktop" : "page";

export function setView(view: View) {
  document.documentElement.dataset.view = view;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Null on the server and while hydrating, when both views are in the markup. */
export function useView(): View | null {
  return useSyncExternalStore<View | null>(subscribe, getView, () => null);
}
