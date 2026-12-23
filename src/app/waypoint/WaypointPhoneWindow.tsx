"use client";

// The phone in a window of its own. It opens from Waypoint's window, starts the
// app by itself, and stops it when it closes.

import { useEffect, useRef } from "react";
import { useWindowManager } from "@/app/components/WindowManager/WindowManagerProvider";
import WaypointPhone from "./WaypointPhone";
import { returnToOpener, usePhoneRequest } from "./phoneRequest";

const ID = "waypoint-phone";

export default function WaypointPhoneWindow() {
  const { state, dispatch } = useWindowManager();
  const request = usePhoneRequest();
  const rootRef = useRef<HTMLDivElement>(null);
  const isMinimized = state.openWindows.some((win) => win.id === ID && win.minimized);
  const focusedId = useRef(state.focusedId);
  focusedId.current = state.focusedId;

  // Give the keyboard back when the phone goes away, if Waypoint is what is left
  // in front and nothing else has taken the focus.
  useEffect(() => {
    if (isMinimized) return;
    const root = rootRef.current;
    return () => {
      const active = document.activeElement;
      const isLoose = !active || active === document.body;
      const isHere = root?.closest("[data-app-window]")?.contains(active) ?? false;
      if (focusedId.current === "waypoint" && (isLoose || isHere)) returnToOpener();
    };
  }, [isMinimized]);

  // A press inside the frame never reaches the window around it.
  useEffect(() => {
    function handleBlur() {
      if (rootRef.current?.contains(document.activeElement)) {
        dispatch({ type: "focus", payload: { id: ID } });
      }
    }
    window.addEventListener("blur", handleBlur);
    return () => window.removeEventListener("blur", handleBlur);
  }, [dispatch]);

  return (
    <div ref={rootRef} data-app-tint="waypoint" className="h-full bg-paper-raised text-ink">
      <WaypointPhone layout="window" request={request} isAsleep={isMinimized} />
    </div>
  );
}
