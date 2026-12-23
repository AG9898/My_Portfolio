// ─── Guide placement ──────────────────────────────────────────────────────────
// Works out where windows can go so the guide's own pane never covers them.

import type { AppSize } from "../appMetadata";
import type { WindowGeometry } from "../WindowManager/windowReducer";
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
  if (width < MIN_SPLIT_WIDTH) {
    const height = Math.floor((area.height - GAP) / 2);
    return [
      { ...area, height },
      { ...area, y: area.y + height + GAP, height },
    ];
  }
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
