"use client";

// ─── WindowManagerProvider ─────────────────────────────────────────────────────
// Provides global window manager state and dispatch via React context.
// Wraps the app tree so any component can open, focus, close, or resize windows.

import React, {
  createContext,
  useCallback,
  useEffect,
  useContext,
  useReducer,
  useRef,
  useState,
  ReactNode,
} from "react";
import { flushSync } from "react-dom";
import { usePathname, useRouter } from "next/navigation";
import {
  WindowState,
  WindowAction,
  initialWindowState,
  windowReducer,
} from "./windowReducer";
import { APPS, type WindowId } from "../appMetadata";
import { useView } from "../View/viewState";
import { getOpeningGeometry } from "./windowGeometry";
import { forgetScroll, keepScroll, readScroll } from "./windowScroll";

/** How the windows that left the screen last did so, which decides their movement. */
export type ExitModes = Partial<Record<WindowId, "close" | "minimize">>;

// ---------------------------------------------------------------------------
// Context type
// ---------------------------------------------------------------------------

interface WindowManagerContextValue {
  state: WindowState;
  dispatch: React.Dispatch<WindowAction>;
  exitModes: ExitModes;
}

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

const WindowManagerContext = createContext<WindowManagerContextValue | null>(
  null
);

WindowManagerContext.displayName = "WindowManagerContext";

// ---------------------------------------------------------------------------
// The empty desktop
// ---------------------------------------------------------------------------

const EMPTY = "empty";

/**
 * "/" is Home's address. This marks the one entry in the browser's history where
 * every window was closed, so a reload there doesn't open Home.
 */
const isMarkedEmpty = () =>
  (window.history.state as { emptyDesktop?: boolean } | null)?.emptyDesktop === true;

function markEmpty(isEmpty: boolean) {
  if (isMarkedEmpty() === isEmpty) return;
  window.history.replaceState({ emptyDesktop: isEmpty }, "", window.location.href);
}

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------

interface WindowManagerProviderProps {
  children: ReactNode;
}

export function WindowManagerProvider({ children }: WindowManagerProviderProps) {
  const [state, reduce] = useReducer(windowReducer, initialWindowState);
  const [exitModes, setExitModes] = useState<ExitModes>({});
  const pathname = usePathname();
  const router = useRouter();
  const view = useView();
  const focusedRoute =
    state.openWindows.find((win) => win.id === state.focusedId)?.route ?? null;
  const isEmpty = state.openWindows.length === 0;
  const front = isEmpty ? EMPTY : focusedRoute;
  const lastFront = useRef<string | null>(EMPTY);
  /** The last window has closed, and the address is on its way to "/". */
  const isEmptying = useRef(false);

  // The one way to change windows, so the red and yellow buttons, the menus, the
  // Dock and the guide all move them alike.
  const dispatch = useCallback((action: WindowAction) => {
    if (action.type === "close" || action.type === "minimize") {
      const { type, payload } = action;
      for (const id of payload.ids) {
        if (type === "minimize") keepScroll(id, readScroll(id));
        else forgetScroll(id);
      }
      // First, because a window that is leaving is not drawn with new props.
      flushSync(() => setExitModes(Object.fromEntries(payload.ids.map((id) => [id, type]))));
    }
    reduce(action);
  }, []);

  // The address opens a window. The page view has an address of its own.
  useEffect(() => {
    const wasEmptied = isEmptying.current;
    isEmptying.current = false;
    if (view !== "desktop") return;
    if (pathname === "/") {
      if (wasEmptied) markEmpty(true);
      if (isMarkedEmpty()) return;
    }
    const app = APPS.find((candidate) => candidate.route === pathname);
    dispatch({
      type: "syncRoute",
      payload: {
        route: pathname,
        defaultGeometry: app && getOpeningGeometry(app),
      },
    });
  }, [pathname, view, dispatch]);

  // Bringing a window forward changes the address, and closing the last one goes to
  // "/". Only a change of window does: reacting to the address as well would undo Back.
  useEffect(() => {
    if (front === lastFront.current) return;
    lastFront.current = front;
    if (view !== "desktop" || !front) return;
    const route = front === EMPTY ? "/" : front;
    if (route === window.location.pathname) {
      if (route === "/") markEmpty(front === EMPTY);
      return;
    }
    // The router fetches the route, for its title. Without a connection it would
    // leave the site for the browser's error page, so then only the address changes.
    // A window can open before "/" arrives, and Home must still not open then.
    isEmptying.current = isEmptying.current || front === EMPTY;
    if (front === "/") isEmptying.current = false;
    if (navigator.onLine === false) window.history.pushState(null, "", route);
    else router.push(route, { scroll: false });
  }, [front, view, router]);

  return (
    <WindowManagerContext.Provider value={{ state, dispatch, exitModes }}>
      {children}
    </WindowManagerContext.Provider>
  );
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

/**
 * Access window manager state and dispatch from any client component.
 * Must be used inside a <WindowManagerProvider>.
 */
export function useWindowManager(): WindowManagerContextValue {
  const ctx = useContext(WindowManagerContext);
  if (!ctx) {
    throw new Error(
      "useWindowManager must be used inside a <WindowManagerProvider>."
    );
  }
  return ctx;
}
