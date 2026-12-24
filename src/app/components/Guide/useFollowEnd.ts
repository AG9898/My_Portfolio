// ─── useFollowEnd ─────────────────────────────────────────────────────────────
// Keeps the end of the conversation in view as it grows, for as long as the
// visitor is there. It watches sizes, so it needs no word from React when a line
// is added.

import { useCallback, useEffect, useRef, type RefObject } from "react";

/** Coming back down to here counts as being at the end again. */
const END_SLACK = 40;
/** How gently it catches up. A new line slides in, in about this long. */
const GLIDE_MS = 60;

/**
 * `log` scrolls, and its only child holds the conversation. Returns a function
 * that goes to the end whatever the visitor was reading.
 */
export function useFollowEnd(
  log: RefObject<HTMLElement>,
  { isOn, reduceMotion }: { isOn: boolean; reduceMotion: boolean }
) {
  const goToEnd = useRef(() => {});

  useEffect(() => {
    const element = log.current;
    const content = element?.firstElementChild;
    if (!isOn || !element || !content) return;
    let isFollowing = true;
    let hasStarted = false;
    let frame = 0;
    let glidedAt = 0;
    let lastTop = element.scrollTop;
    const getEnd = () => element.scrollHeight - element.clientHeight;

    function moveTo(top: number) {
      element!.scrollTop = top;
      // Read back, because the browser may round it.
      lastTop = element!.scrollTop;
    }

    function glide(now: number) {
      const left = getEnd() - element!.scrollTop;
      const step = Math.max(1, left * (1 - Math.exp((glidedAt - now) / GLIDE_MS)));
      glidedAt = now;
      moveTo(element!.scrollTop + Math.min(step, left));
      frame = left - step > 0.5 ? requestAnimationFrame(glide) : 0;
    }

    function follow() {
      const isFar = getEnd() - element!.scrollTop > element!.clientHeight;
      if (reduceMotion || !hasStarted || isFar) moveTo(getEnd());
      else if (!frame && getEnd() - element!.scrollTop > 0.5) {
        glidedAt = performance.now();
        frame = requestAnimationFrame(glide);
      }
      hasStarted = true;
    }

    function handleScroll() {
      const top = element!.scrollTop;
      const left = getEnd() - top;
      if (left <= 1) isFollowing = true;
      else if (top < lastTop - 0.5) {
        isFollowing = false;
        cancelAnimationFrame(frame);
        frame = 0;
      } else if (left <= END_SLACK) isFollowing = true;
      lastTop = top;
    }

    const observer = new ResizeObserver(() => {
      if (isFollowing) follow();
    });
    observer.observe(element);
    observer.observe(content);
    element.addEventListener("scroll", handleScroll, { passive: true });
    goToEnd.current = () => {
      isFollowing = true;
      follow();
    };
    return () => {
      observer.disconnect();
      element.removeEventListener("scroll", handleScroll);
      cancelAnimationFrame(frame);
      goToEnd.current = () => {};
    };
  }, [isOn, log, reduceMotion]);

  return useCallback(() => goToEnd.current(), []);
}
