"use client";

import { useCallback, useRef } from "react";
import { APPS, COMPANIONS, type CompanionId } from "../appMetadata";
import { fitInArea, getFreeArea, overlaps, placeBeside } from "../Guide/guidePlacement";
import { getPaneRect } from "../View/SiteNavigator";
import { useWindowManager } from "./WindowManagerProvider";

/** Opens an app's second window beside its first, or brings it forward. */
export function useOpenCompanion() {
  const { state, dispatch } = useWindowManager();
  const windows = useRef(state.openWindows);
  windows.current = state.openWindows;

  return useCallback(
    (id: CompanionId) => {
      const { app, size } = COMPANIONS[id];
      const pane = getPaneRect();
      const area = getFreeArea(pane);
      const owner = windows.current.find((w) => w.id === app && !w.minimized);
      const existing = windows.current.find((w) => w.id === id);

      let geometry = fitInArea(size, area);
      if (owner) {
        const box = owner.maximized ? { ...area, x: 0, width: window.innerWidth } : owner.geometry;
        const placed = placeBeside(box, size, area);
        geometry = placed.geometry;
        if (!existing && placed.ownerX !== box.x) {
          dispatch({ type: "resize", payload: { id: app, ...box, x: placed.ownerX } });
        }
      }

      dispatch({
        type: "open",
        payload: {
          id,
          route: APPS.find((candidate) => candidate.id === app)?.route ?? "/",
          defaultSize: { width: geometry.width, height: geometry.height },
          defaultPosition: { x: geometry.x, y: geometry.y },
        },
      });
      // It stays where the visitor put it, unless the guide's pane covers it.
      if (existing && pane && (existing.maximized || overlaps(existing.geometry, pane))) {
        dispatch({ type: "resize", payload: { id, ...geometry } });
      }
    },
    [dispatch]
  );
}
