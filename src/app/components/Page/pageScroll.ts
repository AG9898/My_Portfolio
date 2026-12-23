// ─── Page scroll ──────────────────────────────────────────────────────────────
// Goes to a place on the page, and says which place is being read. Works on the
// document directly because the page may have only just been put on screen.

import type { GuidePlace } from "../Guide/guideActions";
import { getPlaceId, parsePlaceAttribute } from "./pagePlaces";

export const PAGE_BAR_HEIGHT = 44;
/** Further than this and a smooth scroll is a blur, so jump instead. */
const SMOOTH_SCREENS = 2.5;

/** Air above a part of a sheet. Small enough that the sheet's own top has gone. */
const PLACE_MARGIN = 20;

const HOME: GuidePlace = { app: "home" };

/** The last place gone to, and how the page stood once there. */
let arrival: { place: GuidePlace; scrollY: number; width: number } | null = null;

/** The part of the screen `box` can be seen in: below the bar, above the guide. */
function getReadingArea(box: DOMRect) {
  const pane = document.querySelector("[data-guide-pane]")?.getBoundingClientRect();
  const isUnderPane = pane && box.right > pane.left;
  return {
    top: PAGE_BAR_HEIGHT,
    bottom: isUnderPane ? pane.top : window.innerHeight,
  };
}

/** The element for a place: its spot if it names one, opened if it is folded. */
export function findOnPage(place: GuidePlace): HTMLElement | null {
  const home = document.getElementById(getPlaceId(place));
  const spot =
    place.spot &&
    document.querySelector<HTMLElement>(
      `[data-page-app="${place.app}"] [data-guide-spot="${place.spot}"]`
    );
  const target = spot || home;
  for (let node: Element | null = target; node; node = node.parentElement) {
    if (node instanceof HTMLDetailsElement) node.open = true;
  }
  return target;
}

export function scrollToPlace(
  place: GuidePlace,
  { instant = false, focus = false }: { instant?: boolean; focus?: boolean } = {}
): HTMLElement | null {
  const target = findOnPage(place);
  if (!target) return null;

  const box = target.getBoundingClientRect();
  const area = getReadingArea(box);
  // An app's own section carries its space above. Anything smaller sits a little
  // way down the free area, so what leads up to it stays in view.
  const isWholeSection = target.dataset.pageApp !== undefined || target.id === "projects";
  const spare = isWholeSection
    ? 0
    : place.spot
      ? Math.max(20, Math.min(120, (area.bottom - area.top - box.height) / 3))
      : PLACE_MARGIN;
  const top = place.app === "home" ? 0 : window.scrollY + box.top - area.top - spare;

  const isFar = Math.abs(top - window.scrollY) > window.innerHeight * SMOOTH_SCREENS;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top, behavior: instant || isFar || reduceMotion ? "instant" : "smooth" });
  const furthest = document.documentElement.scrollHeight - window.innerHeight;
  arrival = { place, scrollY: Math.max(0, Math.min(top, furthest)), width: window.innerWidth };

  if (focus) {
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  }
  return target;
}

/** The last marked place that starts above the reading line. */
export function getReadingPlace(): GuidePlace {
  // Someone who went to a place and hasn't moved is reading that place, even if
  // the page was too short to bring it up to the line.
  if (
    arrival?.width === window.innerWidth &&
    Math.abs(window.scrollY - arrival.scrollY) < 2
  ) {
    return arrival.place;
  }

  // The line sits a quarter of the way down, and drops to the bottom over the
  // last of the page, so the short sections there can reach it.
  const left = document.documentElement.scrollHeight - window.innerHeight - window.scrollY;
  const line = Math.max(
    PAGE_BAR_HEIGHT + (window.innerHeight - PAGE_BAR_HEIGHT) * 0.25,
    window.scrollY > 0 ? window.innerHeight - 2 * left : 0
  );
  let reading = HOME;
  for (const element of document.querySelectorAll<HTMLElement>("[data-place]")) {
    // A closed fold isn't being read.
    if (element instanceof HTMLDetailsElement && !element.open) continue;
    const box = element.getBoundingClientRect();
    if (box.top <= line) reading = parsePlaceAttribute(element.dataset.place) ?? reading;
  }
  // Two parts of a sheet can stand side by side. While its top is on screen the
  // sheet itself is being read, not whichever part comes last in the markup.
  const sheet = document.getElementById(getPlaceId({ app: reading.app }));
  if (reading.section && sheet && sheet.getBoundingClientRect().top >= PAGE_BAR_HEIGHT - 1) {
    return { app: reading.app };
  }
  return reading;
}
