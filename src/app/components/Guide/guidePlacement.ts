// ─── Guide placement ──────────────────────────────────────────────────────────
// Works out where windows can go so the guide's own pane never covers them.

import { isCompanion, type AppSize, type WindowId } from "../appMetadata";
import type { WindowEntry, WindowGeometry } from "../WindowManager/windowReducer";
import { DOCK_HEIGHT, MENU_BAR_HEIGHT } from "../WindowManager/windowGeometry";

const GAP = 16;
/** Right edge of the desktop shortcut column, plus a gap. */
const SHORTCUTS_EDGE = 120;
const MIN_SIDE_WIDTH = 520;
const MIN_SPLIT_WIDTH = 340;

type Rect = Pick<DOMRect, "left" | "top" | "right" | "bottom">;

/** The largest useful area beside the pane, or above it on narrow screens. */
export function getFreeArea(pane: Rect | null): WindowGeometry {
  const top = MENU_BAR_HEIGHT + GAP;
  const bottom = window.innerHeight - DOCK_HEIGHT - GAP;
  const right = window.innerWidth - GAP;

  if (!pane) {
    return { x: GAP, y: top, width: right - GAP, height: bottom - top };
  }
  const beside = pane.left - GAP - SHORTCUTS_EDGE;
  if (beside >= MIN_SIDE_WIDTH) {
    return { x: SHORTCUTS_EDGE, y: top, width: beside, height: bottom - top };
  }
  return { x: GAP, y: top, width: right - GAP, height: pane.top - GAP - top };
}

export function fitInArea(size: AppSize, area: WindowGeometry): WindowGeometry {
  const width = Math.min(size.width, area.width);
  const height = Math.min(size.height, area.height);
  return {
    x: Math.round(area.x + (area.width - width) / 2),
    y: Math.round(area.y + (area.height - height) / 2),
    width: Math.round(width),
    height: Math.round(height),
  };
}

/**
 * Beside a window: on its right, then its left, then by moving it over. In front
 * of it when there is room for only one.
 */
export function placeBeside(
  owner: WindowGeometry,
  size: AppSize,
  area: WindowGeometry
): { geometry: WindowGeometry; ownerX: number } {
  const right = area.x + area.width;
  const height = Math.min(size.height, area.height);
  const y = Math.min(Math.max(owner.y, area.y), area.y + area.height - height);
  const at = (x: number, ownerX = owner.x) => ({
    geometry: { x, y, width: size.width, height },
    ownerX,
  });

  const after = owner.x + owner.width + GAP;
  if (after + size.width <= right) return at(after);
  const before = owner.x - GAP - size.width;
  if (before >= area.x) return at(before);
  const atEdge = right - size.width;
  const movedX = atEdge - GAP - owner.width;
  return movedX >= area.x ? at(atEdge, movedX) : at(atEdge);
}

/** Side by side, or one above the other when that would be too narrow. */
export function splitArea(area: WindowGeometry): [WindowGeometry, WindowGeometry] {
  const width = Math.floor((area.width - GAP) / 2);
  if (width < MIN_SPLIT_WIDTH) return splitInRows(area);
  return [
    { ...area, width },
    { ...area, x: area.x + width + GAP, width },
  ];
}

export function overlaps(geometry: WindowGeometry, pane: Rect): boolean {
  return (
    geometry.x < pane.right &&
    geometry.x + geometry.width > pane.left &&
    geometry.y < pane.bottom &&
    geometry.y + geometry.height > pane.top
  );
}

// ── Tidying ──────────────────────────────────────────────────────────────────

/** How close to each other and to the screen's edge windows go when space is short. */
const TIGHT_GAP = 8;
/** Smaller than this, a quarter of the area shows too little of a window. */
const MIN_QUARTER = { width: 440, height: 340 };
/** From one window's corner to the next, where they overlap. A title bar is 40 high. */
const CASCADE = { x: 28, y: 40, maxWidth: 900, maxHeight: 640, minWidth: 320, minHeight: 240 };

type TidyWindow = Pick<WindowEntry, "id" | "geometry" | "restoreGeometry" | "maximized">;

/**
 * A place for each window, clear of the pane: two side by side, three or four in
 * halves and quarters with the front one first, as a Mac tiles them. More, or a
 * small screen, and they overlap with every title bar showing. A companion is
 * made for its own size, so it never gets bigger, and one or two others share
 * what it leaves. `windows` go from back to front.
 */
export function tidyWindows(
  windows: readonly TidyWindow[],
  getDefaultSize: (id: WindowId) => AppSize,
  pane: Rect | null
): { id: WindowId; geometry: WindowGeometry }[] {
  const area = getFreeArea(pane);
  const place = (ordered: readonly TidyWindow[], places: readonly WindowGeometry[]) =>
    ordered.map(({ id }, index) => ({
      id,
      geometry: isCompanion(id) ? limitTo(getDefaultSize(id), places[index]) : places[index],
    }));

  if (windows.length === 1) {
    return place(windows, [fitInArea(getDefaultSize(windows[0].id), area)]);
  }
  const companion = windows.find(({ id }) => isCompanion(id));
  if (companion && windows.length <= 3) {
    const others = windows.filter((window) => window !== companion).reverse();
    const isOnLeft = others.every((other) => getCentre(companion) < getCentre(other));
    const [own, rest] = splitOff(getDefaultSize(companion.id).width, area, isOnLeft);
    const places = others.length === 1 ? [rest] : splitInRows(rest);
    const min = others.length === 1 ? { width: MIN_SPLIT_WIDTH, height: 0 } : MIN_QUARTER;
    if (places[0].width >= min.width && places[0].height >= min.height) {
      return place([companion, ...others], [own, ...places]);
    }
  }
  if (windows.length === 2) {
    // Each stays on the side it is on.
    return place([...windows].sort((a, b) => getCentre(a) - getCentre(b)), splitInColumns(area));
  }

  const [left, right] = splitInColumns(area);
  const [top, bottom] = splitInRows(left);
  const isRoomy = top.width >= MIN_QUARTER.width && top.height >= MIN_QUARTER.height;
  if (windows.length > 4 || !isRoomy) return place(windows, cascade(windows.length, area));
  const places = [top, { ...top, x: right.x }, bottom, { ...bottom, x: right.x }];
  return place(
    [...windows].reverse(),
    windows.length === 3 ? [left, places[1], places[3]] : places
  );
}

function getCentre({ geometry, restoreGeometry, maximized }: TidyWindow) {
  const { x, width } = maximized ? restoreGeometry : geometry;
  return x + width / 2;
}

function limitTo(size: AppSize, geometry: WindowGeometry): WindowGeometry {
  return {
    ...geometry,
    width: Math.min(size.width, geometry.width),
    height: Math.min(size.height, geometry.height),
  };
}

/** A column of this width at one side of the area, and what is left of it. */
function splitOff(
  width: number,
  area: WindowGeometry,
  isOnLeft: boolean
): [WindowGeometry, WindowGeometry] {
  const taken = width + GAP;
  const column = { ...area, width };
  const rest = { ...area, width: area.width - taken };
  return isOnLeft
    ? [column, { ...rest, x: area.x + taken }]
    : [{ ...column, x: area.x + rest.width + GAP }, rest];
}

/** Uses the space over the desktop icons too when half of the area would be too narrow. */
function splitInColumns(area: WindowGeometry): [WindowGeometry, WindowGeometry] {
  const isTight = (area.width - GAP) / 2 < MIN_SPLIT_WIDTH;
  const gap = isTight ? TIGHT_GAP : GAP;
  const x = isTight ? TIGHT_GAP : area.x;
  const right = area.x + area.width + (isTight ? GAP - TIGHT_GAP : 0);
  const width = Math.floor((right - x - gap) / 2);
  return [
    { ...area, x, width },
    { ...area, x: x + width + gap, width },
  ];
}

function splitInRows(area: WindowGeometry): [WindowGeometry, WindowGeometry] {
  const height = Math.floor((area.height - GAP) / 2);
  return [
    { ...area, height },
    { ...area, y: area.y + height + GAP, height },
  ];
}

function cascade(count: number, area: WindowGeometry): WindowGeometry[] {
  const steps = count - 1;
  const stepX = Math.min(CASCADE.x, Math.floor((area.width - CASCADE.minWidth) / steps));
  const stepY = Math.min(CASCADE.y, Math.floor((area.height - CASCADE.minHeight) / steps));
  const width = Math.min(CASCADE.maxWidth, area.width - stepX * steps);
  const height = Math.min(CASCADE.maxHeight, area.height - stepY * steps);
  const all = fitInArea({ width: width + stepX * steps, height: height + stepY * steps }, area);
  return Array.from({ length: count }, (_, index) => ({
    x: all.x + stepX * index,
    y: all.y + stepY * index,
    width: Math.round(width),
    height: Math.round(height),
  }));
}
