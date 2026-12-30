// ─── Switching views ──────────────────────────────────────────────────────────
// The window in front opens out into the page, or the page folds down into the
// window that matches it. The wallpaper is shared by both views, so it never
// moves. Both views have already swapped when this runs; it only draws the change.
// The same goes for the entrance, which stays until playEntrance is done.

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

// ─── From the entrance ────────────────────────────────────────────────────────

const SETTLE = "cubic-bezier(0.22, 1, 0.36, 1)";
/** With reduced motion there is only a fade. */
export const STILL_MS = 120;

export const prefersStillness = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Until its delay is over, a part stays as its movement begins. */
function move(selector: string, frames: PropertyIndexedKeyframes, options: KeyframeAnimationOptions) {
  return document
    .querySelector(selector)
    ?.animate(frames, { easing: "ease-out", fill: "backwards", ...options });
}

/** Stays as it ends, because what left is about to be taken away. */
function leave(element: Element | null, frames: PropertyIndexedKeyframes, duration: number) {
  return element?.animate(frames, { duration, easing: "ease-out", fill: "forwards" });
}

/** Signing in: the wallpaper clears, and the desktop's parts take their places. */
function openDesktop(entrance: HTMLElement) {
  leave(entrance.querySelector("main"), { opacity: [1, 0], scale: ["1", "1.03"] }, 240);
  const layer = (name: string) => `[data-desktop-layer="${name}"] > *`;
  move(layer("menubar"), { translate: ["0 -100%", "0 0"] }, { duration: 340, delay: 160, easing: SETTLE });
  move(layer("dock"), { translate: ["0 130px", "0 0"] }, { duration: 440, delay: 160, easing: SETTLE });
  move(layer("shortcuts"), { opacity: [0, 1] }, { duration: 240, delay: 290 });
  move(
    "[data-app-window] > .window-shell",
    { opacity: [0, 1], scale: ["0.94", "1"] },
    { duration: 380, delay: 270, easing: SETTLE }
  );
  return leave(entrance.querySelector("[data-entrance-veil]"), { opacity: [1, 0] }, FOLD_MS);
}

/** Opening a document: it grows out of its icon until it is the screen. */
async function openPage(entrance: HTMLElement, icon: DOMRect) {
  const page = document.querySelector<HTMLElement>("[data-page-view]");
  const sheet = entrance.querySelector<HTMLElement>("[data-entrance-sheet]");
  if (!page || !sheet) return;

  const width = page.offsetWidth;
  const height = window.innerHeight;
  const scale = Math.max(icon.width / width, icon.height / height);
  const side = (width - icon.width / scale) / 2;
  const below = height - icon.height / scale;
  const radius = (icon.width * 0.26) / scale;

  leave(entrance.querySelector("main"), { opacity: [1, 0] }, 240);
  // The page, and the wallpaper that comes along behind it.
  const [grown] = [sheet, page].map((element) => {
    // Everything past the first screen is cut off.
    const rest = element.offsetHeight - height;
    element.animate({ opacity: [0, 1] }, { duration: 130, easing: "ease-out" });
    return element.animate(
      {
        transformOrigin: ["0 0", "0 0"],
        transform: [
          `translate(${icon.left - side * scale}px, ${icon.top}px) scale(${scale})`,
          "translate(0px, 0px) scale(1)",
        ],
        clipPath: [
          `inset(0px ${side}px ${rest + below}px ${side}px round ${radius}px)`,
          `inset(0px 0px ${rest}px 0px round 0px)`,
        ],
      },
      { duration: FOLD_MS, easing: EASING }
    );
  });
  await grown.finished;
  // The wallpaper has drifted a little since, so go over to the real one softly.
  return leave(entrance, { opacity: [1, 0] }, STILL_MS);
}

/** Resolves when nothing of the entrance is left to see. */
export async function playEntrance(to: View, entrance: HTMLElement, icon: DOMRect) {
  if (prefersStillness()) {
    const root = to === "page" ? "[data-page-view]" : "[data-desktop-shell]";
    move(root, { opacity: [0, 1] }, { duration: STILL_MS });
    await leave(entrance, { opacity: [1, 0] }, STILL_MS)?.finished;
    return;
  }
  move("[data-guide-root] > button", { opacity: [0, 1] }, { duration: 220, delay: 420 });
  await (to === "page" ? await openPage(entrance, icon) : openDesktop(entrance))?.finished;
}
