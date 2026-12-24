// ─── Window State Reducer ──────────────────────────────────────────────────────
// Pure reducer for window manager state. No React hooks or side effects.
// All state transitions are deterministic; the WindowManagerProvider
// (V1_006A) will wire this into a useReducer call.

import { WindowId, AppPosition, AppSize, APPS } from "../appMetadata";

// ---------------------------------------------------------------------------
// State shape
// ---------------------------------------------------------------------------

export type SnapState = "none" | "left" | "right";

export interface WindowGeometry {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface WindowEntry {
  /** Uniquely identifies the window: one per app, plus any companion windows. */
  id: WindowId;
  /** The route path rendered inside this window. */
  route: string;
  /** Current geometry used by react-rnd. */
  geometry: WindowGeometry;
  /** Saved geometry so it can be restored after maximize or snap. */
  restoreGeometry: WindowGeometry;
  minimized: boolean;
  maximized: boolean;
  snapped: SnapState;
}

export interface WindowState {
  openWindows: WindowEntry[];
  focusedId: WindowId | null;
  /** Maps WindowId → z-index (monotonically increasing counter). */
  zIndexMap: Partial<Record<WindowId, number>>;
}

// ---------------------------------------------------------------------------
// Action types
// ---------------------------------------------------------------------------

export type WindowAction =
  | {
      type: "open";
      payload: {
        id: WindowId;
        route: string;
        defaultSize: AppSize;
        defaultPosition: AppPosition;
      };
    }
  | { type: "focus"; payload: { id: WindowId } }
  | { type: "close"; payload: { ids: readonly WindowId[] } }
  | { type: "minimize"; payload: { ids: readonly WindowId[] } }
  /** Windows as they were before they were closed or minimized, from back to front. */
  | { type: "putBack"; payload: { windows: readonly WindowEntry[] } }
  | { type: "restore"; payload: { id: WindowId } }
  | { type: "maximize"; payload: { id: WindowId } }
  | { type: "snapLeft"; payload: { id: WindowId; desktopWidth: number; desktopHeight: number; desktopTop: number } }
  | { type: "snapRight"; payload: { id: WindowId; desktopWidth: number; desktopHeight: number; desktopTop: number } }
  | { type: "drag"; payload: { id: WindowId; x: number; y: number } }
  | { type: "resize"; payload: { id: WindowId; x: number; y: number; width: number; height: number } }
  | { type: "syncRoute"; payload: { route: string; defaultGeometry?: WindowGeometry } };

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Returns the next z-index: max of all current values + 1. */
function nextZ(zIndexMap: Partial<Record<WindowId, number>>): number {
  const values = Object.values(zIndexMap) as number[];
  return values.length === 0 ? 1 : Math.max(...values) + 1;
}

/**
 * Returns the WindowId with the highest z-index among the given set of ids,
 * or null if the set is empty.
 */
function highestZ(
  ids: WindowId[],
  zIndexMap: Partial<Record<WindowId, number>>
): WindowId | null {
  if (ids.length === 0) return null;
  return ids.reduce<WindowId | null>((best, id) => {
    if (best === null) return id;
    return (zIndexMap[id] ?? 0) > (zIndexMap[best] ?? 0) ? id : best;
  }, null);
}

const getVisibleIds = (windows: readonly WindowEntry[]) =>
  windows.filter((w) => !w.minimized).map((w) => w.id);

/** The focused window if it is still on screen, or else the one in front. */
function keepFocus(
  focusedId: WindowId | null,
  openWindows: readonly WindowEntry[],
  zIndexMap: WindowState["zIndexMap"]
): WindowId | null {
  const visible = getVisibleIds(openWindows);
  return focusedId && visible.includes(focusedId) ? focusedId : highestZ(visible, zIndexMap);
}

/** Open windows from back to front. */
export function getStack({ openWindows, zIndexMap }: WindowState): WindowEntry[] {
  return [...openWindows].sort((a, b) => (zIndexMap[a.id] ?? 0) - (zIndexMap[b.id] ?? 0));
}

// ---------------------------------------------------------------------------
// Initial state
// ---------------------------------------------------------------------------

export const initialWindowState: WindowState = {
  openWindows: [],
  focusedId: null,
  zIndexMap: {},
};

// ---------------------------------------------------------------------------
// Reducer
// ---------------------------------------------------------------------------

export function windowReducer(
  state: WindowState,
  action: WindowAction
): WindowState {
  switch (action.type) {
    // ── open ────────────────────────────────────────────────────────────────
    case "open": {
      const { id, route, defaultSize, defaultPosition } = action.payload;
      const existing = state.openWindows.find((w) => w.id === id);

      if (existing) {
        // Already open: focus and restore (do not create a duplicate).
        const z = nextZ(state.zIndexMap);
        const restored = existing.minimized
          ? { ...existing, minimized: false }
          : existing;
        return {
          ...state,
          openWindows: state.openWindows.map((w) =>
            w.id === id ? restored : w
          ),
          focusedId: id,
          zIndexMap: { ...state.zIndexMap, [id]: z },
        };
      }

      // New window.
      const geometry: WindowGeometry = {
        x: defaultPosition.x,
        y: defaultPosition.y,
        width: defaultSize.width,
        height: defaultSize.height,
      };
      const entry: WindowEntry = {
        id,
        route,
        geometry,
        restoreGeometry: geometry,
        minimized: false,
        maximized: false,
        snapped: "none",
      };
      const z = nextZ(state.zIndexMap);
      return {
        ...state,
        openWindows: [...state.openWindows, entry],
        focusedId: id,
        zIndexMap: { ...state.zIndexMap, [id]: z },
      };
    }

    // ── focus ────────────────────────────────────────────────────────────────
    case "focus": {
      const { id } = action.payload;
      const exists = state.openWindows.some((w) => w.id === id);
      if (!exists) return state;
      const z = nextZ(state.zIndexMap);
      return {
        ...state,
        focusedId: id,
        zIndexMap: { ...state.zIndexMap, [id]: z },
      };
    }

    // ── close ────────────────────────────────────────────────────────────────
    case "close": {
      const { ids } = action.payload;
      const openWindows = state.openWindows.filter((w) => !ids.includes(w.id));
      const zIndexMap = { ...state.zIndexMap };
      for (const id of ids) delete zIndexMap[id];

      return {
        ...state,
        openWindows,
        focusedId: keepFocus(state.focusedId, openWindows, zIndexMap),
        zIndexMap,
      };
    }

    // ── minimize ─────────────────────────────────────────────────────────────
    case "minimize": {
      const { ids } = action.payload;
      const openWindows = state.openWindows.map((w) =>
        ids.includes(w.id) ? { ...w, minimized: true } : w
      );

      return {
        ...state,
        openWindows,
        focusedId: keepFocus(state.focusedId, openWindows, state.zIndexMap),
      };
    }

    // ── putBack ──────────────────────────────────────────────────────────────
    case "putBack": {
      const { windows } = action.payload;
      const zIndexMap = { ...state.zIndexMap };
      let openWindows = state.openWindows;
      for (const window of windows) {
        const existing = openWindows.find((w) => w.id === window.id);
        if (!existing) openWindows = [...openWindows, window];
        // One that is on screen again stays where the visitor has it now.
        else if (existing.minimized) {
          openWindows = openWindows.map((w) => (w === existing ? window : w));
        }
        zIndexMap[window.id] = nextZ(zIndexMap);
      }
      const visible = getVisibleIds(openWindows);
      const front = windows.map((w) => w.id).filter((id) => visible.includes(id)).pop();

      return { ...state, openWindows, focusedId: front ?? state.focusedId, zIndexMap };
    }

    // ── restore ──────────────────────────────────────────────────────────────
    case "restore": {
      const { id } = action.payload;
      const z = nextZ(state.zIndexMap);
      const updated = state.openWindows.map((w) => {
        if (w.id !== id) return w;
        // If maximized or snapped, restore to restoreGeometry.
        return {
          ...w,
          minimized: false,
          maximized: false,
          snapped: "none" as SnapState,
          geometry: w.maximized || w.snapped !== "none"
            ? w.restoreGeometry
            : w.geometry,
        };
      });
      return {
        ...state,
        openWindows: updated,
        focusedId: id,
        zIndexMap: { ...state.zIndexMap, [id]: z },
      };
    }

    // ── maximize ─────────────────────────────────────────────────────────────
    case "maximize": {
      const { id } = action.payload;
      const win = state.openWindows.find((w) => w.id === id);
      if (!win) return state;

      // Toggle: if already maximized, restore.
      if (win.maximized) {
        return windowReducer(state, { type: "restore", payload: { id } });
      }

      const z = nextZ(state.zIndexMap);
      const updated = state.openWindows.map((w) => {
        if (w.id !== id) return w;
        return {
          ...w,
          maximized: true,
          snapped: "none" as SnapState,
          restoreGeometry: w.geometry,
          // Geometry will be applied by the WindowRenderer using viewport dims.
          // Store a sentinel so the renderer knows to fill the desktop area.
          geometry: { x: 0, y: 0, width: 0, height: 0 },
        };
      });
      return {
        ...state,
        openWindows: updated,
        focusedId: id,
        zIndexMap: { ...state.zIndexMap, [id]: z },
      };
    }

    // ── snapLeft ─────────────────────────────────────────────────────────────
    case "snapLeft": {
      const { id, desktopWidth, desktopHeight, desktopTop } = action.payload;
      const win = state.openWindows.find((w) => w.id === id);
      if (!win) return state;
      const z = nextZ(state.zIndexMap);
      const snappedGeometry: WindowGeometry = {
        x: 0,
        y: desktopTop,
        width: Math.floor(desktopWidth / 2),
        height: desktopHeight,
      };
      const updated = state.openWindows.map((w) => {
        if (w.id !== id) return w;
        return {
          ...w,
          snapped: "left" as SnapState,
          maximized: false,
          restoreGeometry: w.snapped === "none" ? w.geometry : w.restoreGeometry,
          geometry: snappedGeometry,
        };
      });
      return {
        ...state,
        openWindows: updated,
        focusedId: id,
        zIndexMap: { ...state.zIndexMap, [id]: z },
      };
    }

    // ── snapRight ────────────────────────────────────────────────────────────
    case "snapRight": {
      const { id, desktopWidth, desktopHeight, desktopTop } = action.payload;
      const win = state.openWindows.find((w) => w.id === id);
      if (!win) return state;
      const z = nextZ(state.zIndexMap);
      const half = Math.floor(desktopWidth / 2);
      const snappedGeometry: WindowGeometry = {
        x: half,
        y: desktopTop,
        width: desktopWidth - half,
        height: desktopHeight,
      };
      const updated = state.openWindows.map((w) => {
        if (w.id !== id) return w;
        return {
          ...w,
          snapped: "right" as SnapState,
          maximized: false,
          restoreGeometry: w.snapped === "none" ? w.geometry : w.restoreGeometry,
          geometry: snappedGeometry,
        };
      });
      return {
        ...state,
        openWindows: updated,
        focusedId: id,
        zIndexMap: { ...state.zIndexMap, [id]: z },
      };
    }

    // ── drag ─────────────────────────────────────────────────────────────────
    case "drag": {
      const { id, x, y } = action.payload;
      const updated = state.openWindows.map((w) => {
        if (w.id !== id) return w;
        const newGeometry = { ...w.geometry, x, y };
        return {
          ...w,
          geometry: newGeometry,
          restoreGeometry: newGeometry,
          snapped: "none" as SnapState,
          maximized: false,
        };
      });
      return { ...state, openWindows: updated };
    }

    // ── resize ───────────────────────────────────────────────────────────────
    case "resize": {
      const { id, x, y, width, height } = action.payload;
      const updated = state.openWindows.map((w) => {
        if (w.id !== id) return w;
        const newGeometry: WindowGeometry = { x, y, width, height };
        return {
          ...w,
          geometry: newGeometry,
          restoreGeometry: newGeometry,
          snapped: "none" as SnapState,
          maximized: false,
        };
      });
      return { ...state, openWindows: updated };
    }

    // ── syncRoute ────────────────────────────────────────────────────────────
    case "syncRoute": {
      const app = APPS.find(
        (candidate) => candidate.route === action.payload.route
      );
      if (!app) return state;

      // The window in front may already be at this address. A companion window
      // shares its app's, and must not bring the app's own window forward.
      const focused = state.openWindows.find((w) => w.id === state.focusedId);
      if (focused?.route === app.route) return state;

      const existing = state.openWindows.find((w) => w.id === app.id);
      const z = nextZ(state.zIndexMap);

      if (existing) {
        return {
          ...state,
          openWindows: state.openWindows.map((w) =>
            w.id === app.id ? { ...w, minimized: false, route: app.route } : w
          ),
          focusedId: app.id,
          zIndexMap: { ...state.zIndexMap, [app.id]: z },
        };
      }

      const geometry: WindowGeometry = action.payload.defaultGeometry ?? {
        ...app.defaultPosition,
        ...app.defaultSize,
      };
      const entry: WindowEntry = {
        id: app.id,
        route: app.route,
        geometry,
        restoreGeometry: geometry,
        minimized: false,
        maximized: false,
        snapped: "none",
      };

      return {
        ...state,
        openWindows: [...state.openWindows, entry],
        focusedId: app.id,
        zIndexMap: { ...state.zIndexMap, [app.id]: z },
      };
    }

    default:
      return state;
  }
}
