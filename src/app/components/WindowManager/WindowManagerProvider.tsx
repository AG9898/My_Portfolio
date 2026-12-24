"use client";

// ─── WindowManagerProvider ─────────────────────────────────────────────────────
// Provides global window manager state and dispatch via React context.
// Wraps the app tree so any component can open, focus, close, or resize windows.

import React, {
  createContext,
  useEffect,
  useContext,
  useReducer,
  useRef,
  ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  WindowState,
  WindowAction,
  initialWindowState,
  windowReducer,
} from "./windowReducer";
import { APPS } from "../appMetadata";
import { useView } from "../View/viewState";
import { getOpeningGeometry } from "./windowGeometry";

// ---------------------------------------------------------------------------
// Context type
// ---------------------------------------------------------------------------

interface WindowManagerContextValue {
  state: WindowState;
  dispatch: React.Dispatch<WindowAction>;
}

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

const WindowManagerContext = createContext<WindowManagerContextValue | null>(
  null
);

WindowManagerContext.displayName = "WindowManagerContext";

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------

interface WindowManagerProviderProps {
  children: ReactNode;
}

export function WindowManagerProvider({ children }: WindowManagerProviderProps) {
  const [state, dispatch] = useReducer(windowReducer, initialWindowState);
  const pathname = usePathname();
  const router = useRouter();
  const view = useView();
  const focusedRoute =
    state.openWindows.find((win) => win.id === state.focusedId)?.route ?? null;
  const lastFocusedRoute = useRef<string | null>(null);

  // The address opens a window. The page view has an address of its own.
  useEffect(() => {
    if (view !== "desktop") return;
    const app = APPS.find((candidate) => candidate.route === pathname);
    dispatch({
      type: "syncRoute",
      payload: {
        route: pathname,
        defaultGeometry: app && getOpeningGeometry(app),
      },
    });
  }, [pathname, view]);

  // Bringing a window forward changes the address. Only a change of window does:
  // reacting to the address as well would undo Back.
  useEffect(() => {
    if (focusedRoute === lastFocusedRoute.current) return;
    lastFocusedRoute.current = focusedRoute;
    if (view !== "desktop" || !focusedRoute) return;
    if (focusedRoute === window.location.pathname) return;
    // The router fetches the route, for its title. Without a connection it would
    // leave the site for the browser's error page, so then only the address changes.
    if (navigator.onLine === false) window.history.pushState(null, "", focusedRoute);
    else router.push(focusedRoute, { scroll: false });
  }, [focusedRoute, view, router]);

  return (
    <WindowManagerContext.Provider value={{ state, dispatch }}>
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
