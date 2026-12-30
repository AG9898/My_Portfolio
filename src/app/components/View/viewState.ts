// ─── View state ───────────────────────────────────────────────────────────────
// Which of the two views is showing: the desktop, or the page. Or neither yet, at
// the entrance. The answer lives in one attribute on <html>, set by VIEW_SCRIPT
// before the first paint, so CSS, React and plain scripts can never disagree.
// Rules: docs/ARCHITECTURE.md, "Two Views".

import { useSyncExternalStore } from "react";
import { PAGE_PATH, VIEW_KEY, WIDE_QUERY } from "./viewScript";

export type View = "desktop" | "page";
/** What is on screen. */
export type Screen = View | "entrance";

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

/** For 30 days from now. VIEW_SCRIPT reads it. */
export function rememberView(view: View) {
  const choice = `${view} ${Date.now()}`;
  const isInName = window.name.startsWith(VIEW_KEY);
  try {
    window.localStorage.setItem(VIEW_KEY, choice);
    if (isInName) window.name = "";
  } catch {
    // Storage can be blocked. The tab keeps its name through a reload, and loses
    // it on the way to another site.
    if (isInName || !window.name) window.name = `${VIEW_KEY} ${choice}`;
  }
}

const listeners = new Set<() => void>();

export function getScreen(): Screen {
  const { view } = document.documentElement.dataset;
  return view === "desktop" || view === "entrance" ? view : "page";
}

export const getView = (): View => (getScreen() === "page" ? "page" : "desktop");

export function setView(view: Screen) {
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
export function useView(): Screen | null {
  return useSyncExternalStore<Screen | null>(subscribe, getScreen, () => null);
}
