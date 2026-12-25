import { afterEach, describe, expect, it, vi } from "vitest";
import { APPS, COMPANIONS, isCompanion, type WindowId } from "../appMetadata";
import type { WindowGeometry } from "../WindowManager/windowReducer";
import { overlaps, tidyWindows } from "./guidePlacement";

const IDS: WindowId[] = [...APPS.map((app) => app.id), "waypoint-phone"];
const TITLE_BAR_CONTROLS = 26;
const PHONE = COMPANIONS["waypoint-phone"].size;
const sizeOf = (id: WindowId) => (isCompanion(id) ? COMPANIONS[id].size : { width: 900, height: 600 });

/** Where globals.css puts the guide's pane, at the width it is asked at. */
function getPane(width: number, height: number) {
  const isUnderDock = width > 1120;
  const paneHeight = Math.min(isUnderDock ? 520 : 480, height - (isUnderDock ? 72 : 152));
  const bottom = height - (isUnderDock ? 16 : 96);
  return { left: width - 356, right: width - 16, top: bottom - paneHeight, bottom };
}

function tidy(
  count: number,
  width: number,
  height: number,
  xs: number[] = [],
  ids = IDS.slice(0, count)
) {
  vi.stubGlobal("window", { innerWidth: width, innerHeight: height });
  const windows = ids.map((id, index) => {
    const geometry = { x: xs[index] ?? 100 * index, y: 60, width: 900, height: 600 };
    return { id, geometry, restoreGeometry: geometry, maximized: false };
  });
  const pane = getPane(width, height);
  return { pane, placed: tidyWindows(windows, sizeOf, pane) };
}

const asRect = ({ x, y, width, height }: WindowGeometry) => ({
  left: x,
  top: y,
  right: x + width,
  bottom: y + height,
});

afterEach(() => vi.unstubAllGlobals());

describe("tidyWindows", () => {
  const SCREENS = [
    [1024, 768],
    [1280, 720],
    [1366, 768],
    [1440, 900],
    [1920, 1080],
  ] as const;

  for (const [width, height] of SCREENS) {
    it.each(IDS.map((_, index) => index + 1))(
      `at ${width} by ${height} keeps every one of %i windows on screen, in view and clear of the pane`,
      (count) => {
        const { pane, placed } = tidy(count, width, height);
        expect(placed.map(({ id }) => id).sort()).toEqual(IDS.slice(0, count).sort());
        placed.forEach(({ geometry }, index) => {
          expect(overlaps(geometry, pane)).toBe(false);
          expect(geometry.x).toBeGreaterThanOrEqual(0);
          expect(geometry.y).toBeGreaterThanOrEqual(28);
          expect(geometry.y + geometry.height).toBeLessThanOrEqual(height - 80);
          // The smallest a window can be.
          expect(geometry.width).toBeGreaterThanOrEqual(320);
          expect(geometry.height).toBeGreaterThanOrEqual(200);
          // Its red, yellow and green buttons can be seen beside or above those in front.
          for (const { geometry: other } of placed.slice(index + 1)) {
            if (!overlaps(geometry, asRect(other))) continue;
            expect(other.y - geometry.y).toBeGreaterThanOrEqual(TITLE_BAR_CONTROLS);
          }
        });
      }
    );

    it(`puts two side by side at ${width}, each on its own side`, () => {
      const { placed } = tidy(2, width, height, [700, 50]);
      const [left, right] = placed;
      expect([left.id, right.id]).toEqual([IDS[1], IDS[0]]);
      expect(left.geometry.x + left.geometry.width).toBeLessThan(right.geometry.x);
      expect(right.geometry).toMatchObject({ y: left.geometry.y, width: left.geometry.width });
    });
  }

  it("tiles three and four without overlaps where there is room, with the front one first", () => {
    for (const count of [3, 4]) {
      const { placed } = tidy(count, 1440, 900);
      expect(placed[0].id).toBe(IDS[count - 1]);
      expect(placed[0].geometry).toMatchObject({ x: 120, y: 44 });
      placed.forEach(({ geometry }, index) => {
        for (const other of placed.slice(index + 1)) {
          expect(overlaps(geometry, asRect(other.geometry))).toBe(false);
        }
      });
    }
  });

  describe("with Waypoint's phone", () => {
    const withPhone = (count: number, isInFront: boolean): WindowId[] =>
      isInFront
        ? [...IDS.slice(0, count - 1), "waypoint-phone"]
        : ["waypoint-phone", ...IDS.slice(0, count - 1)];

    for (const [width, height] of SCREENS) {
      it.each([2, 3, 4, 5, 8])(`at ${width} by ${height} never stretches it among %i`, (count) => {
        for (const isInFront of [true, false]) {
          const ids = withPhone(count, isInFront);
          const { pane, placed } = tidy(count, width, height, [], ids);
          expect(placed.map(({ id }) => id).sort()).toEqual([...ids].sort());
          const phone = placed.find(({ id }) => id === "waypoint-phone")!.geometry;
          expect(phone.width).toBeLessThanOrEqual(PHONE.width);
          expect(phone.height).toBeLessThanOrEqual(PHONE.height);
          for (const { geometry } of placed) {
            expect(overlaps(geometry, pane)).toBe(false);
            expect(geometry.width).toBeGreaterThanOrEqual(320);
            expect(geometry.height).toBeGreaterThanOrEqual(200);
          }
        }
      });
    }

    it("gives one or two others the rest of the space, and stays on its side", () => {
      for (const count of [2, 3]) {
        for (const isOnLeft of [true, false]) {
          const xs = [isOnLeft ? 0 : 900, 400, 420];
          const { placed } = tidy(count, 1440, 900, xs, withPhone(count, false));
          const [phone, ...others] = placed;
          expect(phone.id).toBe("waypoint-phone");
          expect(phone.geometry).toMatchObject({ y: 44, ...PHONE });
          for (const { geometry } of others) {
            expect(geometry.width).toBe(604);
            expect(overlaps(geometry, asRect(phone.geometry))).toBe(false);
            expect(geometry.x < phone.geometry.x).toBe(!isOnLeft);
          }
        }
      }
    });
  });
});
