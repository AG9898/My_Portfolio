// ─── Window scroll ────────────────────────────────────────────────────────────
// Most windows are taken down while they are minimized or closed. This keeps how
// far each was scrolled, so one that comes back is as it was left.

import type { WindowId } from "../appMetadata";

/** Long enough for the window to show its section, and shorter than the spotlight waits. */
const SETTLING_MS = 400;
/** For a slow device, where that time passes in a few frames. */
const SETTLING_FRAMES = 12;

const kept = new Map<WindowId, readonly number[]>();

const getScrollers = (id: WindowId) =>
  Array.from(document.querySelectorAll(`[data-app-window="${id}"] .overflow-y-auto`));

/** How far each scrolling part of a window is, or was when it was minimized. */
export function readScroll(id: WindowId): readonly number[] {
  const scrollers = getScrollers(id);
  return scrollers.length ? scrollers.map((el) => el.scrollTop) : kept.get(id) ?? [];
}

export const keepScroll = (id: WindowId, tops: readonly number[]) => void kept.set(id, tops);
export const forgetScroll = (id: WindowId) => void kept.delete(id);

/** For a window that has just been drawn. Returns a function that stops it. */
export function restoreScroll(id: WindowId): () => void {
  if (!kept.get(id)?.some((top) => top > 0)) return () => {};
  const until = performance.now() + SETTLING_MS;
  let frames = 0;

  // Every frame, because a window can start on another section than the one it goes
  // to, and changing section takes it back to the top.
  let frame = window.requestAnimationFrame(function move(now) {
    const tops = kept.get(id);
    // Someone asked for a section meanwhile.
    if (!tops) return;
    getScrollers(id).forEach((scroller, index) => {
      const top = tops[index];
      if (top) scroller.scrollTo({ top, behavior: "instant" });
    });
    frames += 1;
    if (now < until || frames < SETTLING_FRAMES) frame = window.requestAnimationFrame(move);
    else forgetScroll(id);
  });
  return () => window.cancelAnimationFrame(frame);
}
