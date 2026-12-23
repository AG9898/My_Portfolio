// ─── Switching views ──────────────────────────────────────────────────────────
// The window in front opens out into the page, or the page folds down into the
// window that matches it. The wallpaper is shared by both views, so it never
// moves. Both views have already swapped when this runs; it only draws the change.

import type { View } from "./viewState";

const FOLD_MS = 460;
const EASING = "cubic-bezier(0.3, 0, 0.1, 1)";
const WINDOW_RADIUS = 12;

/** The colour behind what is being read, for the sheet that folds away. */
export function getReadingSurface(app: string): string | undefined {
  const section = document.querySelector(`[data-page-app="${app}"]`);
  const color = section && window.getComputedStyle(section).backgroundColor;
  return color && color !== "rgba(0, 0, 0, 0)" ? color : undefined;
}

/**
 * `windowRect` is null when the wallpaper is on show, and there is nothing to
 * open or fold. `surface` is the colour the fold starts from, if not paper.
 */
export function playSwitch(to: View, windowRect: DOMRect | null, surface?: string) {
  const root = document.querySelector(to === "page" ? "[data-page-view]" : "[data-desktop-shell]");
  if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  if (!windowRect) {
    root.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: "ease-out" });
    return;
  }

  const { left, top, right, bottom } = windowRect;
  const asWindow = `inset(${top}px ${window.innerWidth - right}px ${
    window.innerHeight - bottom
  }px ${left}px round ${WINDOW_RADIUS}px)`;
  const asScreen = "inset(0px 0px 0px 0px round 0px)";

  if (to === "page") {
    // The same shape, measured on the whole page rather than the screen.
    const box = root.getBoundingClientRect();
    const from = `inset(${top - box.top}px ${box.right - right}px ${box.bottom - bottom}px ${
      left - box.left
    }px round ${WINDOW_RADIUS}px)`;
    // Beyond the screen the end shape makes no difference, so stop at its edges.
    const until = `inset(${-box.top}px 0px ${Math.max(0, box.bottom - window.innerHeight)}px 0px round 0px)`;
    root.animate({ clipPath: [from, until] }, { duration: FOLD_MS, easing: EASING });
  }

  // The window's paper, covering the moment one set of words replaces the other.
  const sheet = document.createElement("div");
  sheet.className = "pointer-events-none fixed inset-0 z-[44] bg-paper";
  sheet.setAttribute("aria-hidden", "true");
  sheet.dataset.viewSheet = "";
  document.body.append(sheet);

  sheet.animate(
    { clipPath: to === "page" ? [asWindow, asScreen] : [asScreen, asWindow] },
    { duration: FOLD_MS, easing: EASING, fill: "both" }
  );
  if (surface) {
    const paper = window.getComputedStyle(sheet).backgroundColor;
    sheet.animate({ backgroundColor: [surface, paper] }, { duration: FOLD_MS / 2, fill: "both" });
  }
  const fade = sheet.animate(
    to === "page" ? { opacity: [1, 0] } : { opacity: [1, 1, 0], offset: [0, 0.4, 1] },
    { duration: to === "page" ? FOLD_MS * 0.6 : FOLD_MS + 60, easing: "ease-out", fill: "both" }
  );
  fade.onfinish = () => sheet.remove();
  fade.oncancel = () => sheet.remove();
}
