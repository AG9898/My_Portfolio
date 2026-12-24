// ─── Spotlight ────────────────────────────────────────────────────────────────
// Rings a marked spot briefly, after scrolling a window to it. Runs outside React
// because the target belongs to content that may still be mounting.

import type { WindowId } from "../appMetadata";

const LIT = "data-guide-lit";
/** Long enough for the window's opening spring to come to rest. */
const SETTLE_MS = 620;
const RETRY_MS = 120;
const MAX_TRIES = 12;
const LIT_MS = 2600;

let run = 0;

export function clearSpotlight() {
  run += 1;
  document.querySelectorAll(`[${LIT}]`).forEach((el) => el.removeAttribute(LIT));
}

/** Rings something already on screen. The page view scrolls for itself. */
export function lightUp(target: Element) {
  const current = run;
  // A frame later, so ringing the same thing twice starts the ring again.
  window.requestAnimationFrame(() => {
    if (current !== run) return;
    target.setAttribute(LIT, "");
    window.setTimeout(() => {
      if (current === run) target.removeAttribute(LIT);
    }, LIT_MS);
  });
}

function getScroller(element: Element, root: Element): Element | null {
  for (
    let node = element.parentElement;
    node && root.contains(node);
    node = node.parentElement
  ) {
    const { overflowY } = window.getComputedStyle(node);
    const scrolls = overflowY === "auto" || overflowY === "scroll";
    if (scrolls && node.scrollHeight > node.clientHeight + 1) return node;
  }
  return null;
}

/** `spot` must come from the guide registry, never straight from a reply. */
export function showSpot(
  id: WindowId,
  spot: string | undefined,
  { scrollToTop }: { scrollToTop: boolean }
) {
  const current = run;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const behavior: ScrollBehavior = reduceMotion ? "auto" : "smooth";

  const attempt = (tries: number) => {
    if (current !== run) return;
    const root = document.querySelector(`[data-app-window="${id}"]`);

    if (!spot) {
      if (!root || !scrollToTop) return;
      root.querySelectorAll("*").forEach((el) => {
        // In some windows a section is a place to scroll to, and the window has done that.
        if (el.scrollTop > 0 && !el.hasAttribute("data-scrolls-to-sections")) {
          el.scrollTo({ top: 0, behavior });
        }
      });
      return;
    }

    const target = root?.querySelector(`[data-guide-spot="${spot}"]`);
    if (!root || !target) {
      if (tries > 0) window.setTimeout(() => attempt(tries - 1), RETRY_MS);
      return;
    }

    // Scroll only the window. scrollIntoView would also move the desktop.
    const scroller = getScroller(target, root);
    if (scroller) {
      const targetBox = target.getBoundingClientRect();
      const box = scroller.getBoundingClientRect();
      const spare = Math.max(24, (box.height - targetBox.height) / 3);
      scroller.scrollTo({
        top: scroller.scrollTop + targetBox.top - box.top - spare,
        behavior,
      });
    }
    lightUp(target);
  };

  window.setTimeout(() => attempt(MAX_TRIES), reduceMotion ? 80 : SETTLE_MS);
}
