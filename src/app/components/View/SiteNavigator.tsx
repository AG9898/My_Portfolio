"use client";

// ─── SiteNavigator ────────────────────────────────────────────────────────────
// Goes to a place in whichever view is showing, and switches between the views
// without losing it. Windows report the section they show through
// useWindowSection, so the page can open at the same point.

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import { APPS, getWindowApp, isCompanion, type AppId, type WindowId } from "../appMetadata";
import type { GuidePlace } from "../Guide/guideActions";
import { fitInArea, getFreeArea, overlaps } from "../Guide/guidePlacement";
import { getApp } from "../Guide/guideRegistry";
import { PAGE_PLACES, getPageUrl, parsePlaceAttribute } from "../Page/pagePlaces";
import { getReadingPlace, scrollToPlace } from "../Page/pageScroll";
import { useWindowManager } from "../WindowManager/WindowManagerProvider";
import { getOpeningGeometry } from "../WindowManager/windowGeometry";
import { forgetScroll } from "../WindowManager/windowScroll";
import type { WindowGeometry } from "../WindowManager/windowReducer";
import { PAGE_PATH } from "./viewScript";
import {
  canShowDesktop,
  getScreen,
  getView,
  getViewForAddress,
  rememberView,
  setView,
  watchDesktopFit,
  type View,
} from "./viewState";
import { getReadingSurface, playSwitch } from "./viewTransition";

interface SectionRequest {
  section: string;
  nonce: number;
}

interface SiteNavigatorValue {
  /** False when the desktop was asked for and the screen is too small for it. */
  switchView: (view: View, place?: GuidePlace) => boolean;
  /** From the entrance into one of the views, at its beginning. */
  enter: (view: View) => void;
  openWindow: (place: GuidePlace, geometry?: WindowGeometry) => void;
  /** The window in front, or the part of the page being read. */
  getCurrentPlace: () => { app: AppId | null; section: string | null };
  requests: Partial<Record<AppId, SectionRequest>>;
  isHandled: (nonce: number) => boolean;
  markHandled: (nonce: number) => void;
  reportSection: (app: AppId, section: string | null) => void;
  /** What an open window was showing before the page took its place. */
  getLastSection: (app: AppId) => string | null;
}

const SiteNavigatorContext = createContext<SiteNavigatorValue | null>(null);

/** The guide's conversation, if it is open. It is in the way of both views. */
export const getPaneRect = () =>
  document.querySelector("[data-guide-pane]")?.getBoundingClientRect() ?? null;

const getWindowRect = (id: WindowId) =>
  document.querySelector(`[data-app-window="${id}"]`)?.getBoundingClientRect() ?? null;

export function SiteNavigatorProvider({ children }: { children: ReactNode }) {
  const { state, dispatch } = useWindowManager();
  const [requests, setRequests] = useState<SiteNavigatorValue["requests"]>({});

  const windowState = useRef(state);
  windowState.current = state;
  const sections = useRef<Partial<Record<AppId, string | null>>>({});
  const handled = useRef(new Set<number>());
  const nonce = useRef(0);
  /** Where the page was left, so Back returns to the line and not just the section. */
  const left = useRef<{ url: string; scrollY: number } | null>(null);
  /** The desktop was only put away because the screen became too small. */
  const steppedAside = useRef(false);

  const openWindow = useCallback(
    ({ app, section }: GuidePlace, forced?: WindowGeometry) => {
      const meta = getApp(app);
      const pane = getPaneRect();
      const existing = windowState.current.openWindows.find((w) => w.id === app);
      const geometry =
        forced ??
        (pane
          ? fitInArea(meta.defaultSize, getFreeArea(pane))
          : getOpeningGeometry(meta));

      dispatch({
        type: "open",
        payload: {
          id: app,
          route: meta.route,
          defaultSize: { width: geometry.width, height: geometry.height },
          defaultPosition: { x: geometry.x, y: geometry.y },
        },
      });

      // Leave a window the visitor arranged where it is, unless the guide's pane
      // covers it. A maximized one stops at the pane.
      const isCovered =
        existing && pane && !existing.maximized && overlaps(existing.geometry, pane);
      if (existing && (forced || isCovered)) {
        dispatch({ type: "resize", payload: { id: app, ...geometry } });
      }
      if (section) {
        // It shows from its start, also in a window that was scrolled and minimized.
        forgetScroll(app);
        const request = { section, nonce: ++nonce.current };
        setRequests((current) => ({ ...current, [app]: request }));
      }
    },
    [dispatch]
  );

  // A window that is closed starts again from its first section.
  useEffect(() => {
    for (const app of Object.keys(sections.current) as AppId[]) {
      if (!state.openWindows.some((w) => w.id === app)) delete sections.current[app];
    }
  }, [state.openWindows]);

  const getCurrentPlace = useCallback((): { app: AppId | null; section: string | null } => {
    if (getView() === "page") {
      const { app, section } = getReadingPlace();
      return { app, section: section ?? null };
    }
    const { focusedId } = windowState.current;
    if (!focusedId) return { app: null, section: null };
    // A companion shows no section of its own.
    if (isCompanion(focusedId)) return { app: getWindowApp(focusedId), section: null };
    return { app: focusedId, section: sections.current[focusedId] ?? null };
  }, []);

  const showPage = useCallback((place: GuidePlace, { animate }: { animate: boolean }) => {
    const { focusedId } = windowState.current;
    const from = focusedId ? getWindowRect(focusedId) : null;
    // Synchronous, so the page is on screen to be scrolled and the sheet has
    // something to cover.
    flushSync(() => setView("page"));
    scrollToPlace(place, { instant: true });
    if (animate) playSwitch("page", place.app === "home" ? null : from);
  }, []);

  const switchView = useCallback(
    (view: View, place?: GuidePlace, { isChoice = true } = {}) => {
      if (view === "desktop" && !canShowDesktop()) return false;
      steppedAside.current = false;
      if (isChoice) rememberView(view);
      if (view === getView()) return true;

      if (view === "page") {
        const { app, section } = getCurrentPlace();
        const target = place ?? { app: app ?? "home", section: section ?? undefined };
        window.history.pushState(null, "", getPageUrl(target));
        showPage(target, { animate: true });
        return true;
      }

      const target = place ?? getReadingPlace();
      left.current = { url: window.location.href, scrollY: window.scrollY };
      const surface = getReadingSurface(target.app);
      window.history.pushState(null, "", getApp(target.app).route);
      flushSync(() => {
        // First, so the guide's pane is measured where the desktop puts it.
        setView("desktop");
        openWindow(target);
      });
      playSwitch("desktop", target.app === "home" ? null : getWindowRect(target.app), surface);
      return true;
    },
    [getCurrentPlace, openWindow, showPage]
  );

  const enter = useCallback(
    (view: View) => {
      rememberView(view);
      // The entrance isn't a step to go back to, so the page takes its place.
      if (view === "page") window.history.replaceState(null, "", PAGE_PATH);
      flushSync(() => {
        setView(view);
        if (view === "desktop") openWindow({ app: "home" });
      });
    },
    [openWindow]
  );

  // ── Arriving, and Back and Forward ─────────────────────────────────────────

  useEffect(() => {
    if (getView() !== "page") return;
    const { pathname, search, hash } = window.location;
    if (pathname === PAGE_PATH) return;
    // An older address that opened the page: give it the page's own.
    const app = APPS.find((candidate) => candidate.route === pathname)?.id ?? "home";
    const target = hash || (app === "home" ? "" : `#${PAGE_PLACES[app].id}`);
    window.history.replaceState(null, "", `${PAGE_PATH}${search}${target}`);
  }, []);

  useEffect(() => {
    function handlePopState() {
      const next = getViewForAddress();
      const screen = getScreen();
      if (next === screen) return;
      steppedAside.current = false;
      // Leaving the entrance this way chooses nothing.
      if (canShowDesktop() && screen !== "entrance") rememberView(next);
      if (next === "desktop") {
        // The window manager opens the window for the address.
        left.current = null;
        flushSync(() => setView("desktop"));
        return;
      }
      flushSync(() => setView("page"));
      const { hash, href } = window.location;
      const scroll = () => {
        if (left.current?.url === href) window.scrollTo({ top: left.current.scrollY, behavior: "instant" });
        else document.getElementById(hash.slice(1))?.scrollIntoView();
      };
      scroll();
      // The browser puts back its own idea of the position after this event.
      window.requestAnimationFrame(scroll);
    }
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(
    () =>
      watchDesktopFit((fits) => {
        if (!fits && getScreen() === "entrance") {
          window.history.replaceState(null, "", PAGE_PATH);
          flushSync(() => setView("page"));
        } else if (!fits && getView() === "desktop") {
          const { app, section } = getCurrentPlace();
          const place = { app: app ?? "home", section: section ?? undefined };
          steppedAside.current = true;
          window.history.replaceState(null, "", getPageUrl(place));
          showPage(place, { animate: false });
        } else if (fits && steppedAside.current) {
          // The wider layout has already moved the text, so what was being read
          // is in the address.
          const place = document.getElementById(window.location.hash.slice(1))?.dataset.place;
          switchView("desktop", parsePlaceAttribute(place) ?? undefined, { isChoice: false });
        }
      }),
    [getCurrentPlace, showPage, switchView]
  );

  const value = useMemo<SiteNavigatorValue>(
    () => ({
      switchView,
      enter,
      openWindow,
      getCurrentPlace,
      requests,
      isHandled: (id) => handled.current.has(id),
      markHandled: (id) => handled.current.add(id),
      reportSection: (app, section) => {
        sections.current[app] = section;
      },
      getLastSection: (app) => sections.current[app] ?? null,
    }),
    [switchView, enter, openWindow, getCurrentPlace, requests]
  );

  return <SiteNavigatorContext.Provider value={value}>{children}</SiteNavigatorContext.Provider>;
}

export function useSiteNavigator(): SiteNavigatorValue {
  const context = useContext(SiteNavigatorContext);
  if (!context) {
    throw new Error("useSiteNavigator must be used inside a <SiteNavigatorProvider>.");
  }
  return context;
}

/**
 * Connects a window's sections to the rest of the site. The window keeps its own
 * state; this applies a section that is asked for and reports the one showing.
 */
export function useWindowSection(
  app: AppId,
  active: string | null,
  show: (section: string) => void
) {
  const context = useContext(SiteNavigatorContext);
  const request = context?.requests[app];
  const showRef = useRef(show);
  showRef.current = show;
  const firstActive = useRef(active);

  // Windows are unmounted while the page shows, so put this one back as it was.
  useEffect(() => {
    const last = context?.getLastSection(app);
    if (last && last !== firstActive.current) showRef.current(last);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only on mount
  }, []);

  useEffect(() => {
    if (!context || !request || context.isHandled(request.nonce)) return;
    context.markHandled(request.nonce);
    showRef.current(request.section);
  }, [context, request]);

  useEffect(() => {
    context?.reportSection(app, active);
  }, [context, app, active]);
}
