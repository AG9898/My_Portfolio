"use client";

// ─── GuideProvider ────────────────────────────────────────────────────────────
// Holds the guide's conversation and runs its actions: on the desktop through the
// window manager, on the page by scrolling. It sits above both views, so the
// conversation survives a switch. Action contract: docs/ARCHITECTURE.md, "The
// Guide".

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
import { COMPANIONS, COMPANION_IDS, getWindowApp, type AppId } from "../appMetadata";
import { scrollToPlace } from "../Page/pageScroll";
import { getPaneRect, useSiteNavigator } from "../View/SiteNavigator";
import { canShowDesktop, getView } from "../View/viewState";
import { useOpenCompanion } from "../WindowManager/useOpenCompanion";
import { useWindowManager } from "../WindowManager/WindowManagerProvider";
import type { WindowGeometry } from "../WindowManager/windowReducer";
import { getDemoHandoff, getDemoReply, type GuideReply } from "./demoAnswers";
import {
  describeAction,
  parseGuideAction,
  type GuideAction,
  type GuidePlace,
  type GuideStop,
} from "./guideActions";
import { fitInArea, getFreeArea, overlaps, splitArea } from "./guidePlacement";
import { describePlace } from "./guideRegistry";
import { clearSpotlight, lightUp, showSpot } from "./spotlight";

export const GUIDE_ENABLED = process.env.NEXT_PUBLIC_GUIDE_DEMO === "1";

type RunnableAction = Exclude<GuideAction, { type: "tour" }>;

export type GuideMessage =
  | { id: number; role: "visitor" | "guide"; text: string }
  | { id: number; role: "action"; text: string; action: RunnableAction }
  | { id: number; role: "note"; text: string };

type NewMessage = GuideMessage extends infer M
  ? M extends GuideMessage
    ? Omit<M, "id">
    : never
  : never;

interface GuideContextValue {
  isOpen: boolean;
  setOpen: (open: boolean) => void;
  messages: GuideMessage[];
  isReplying: boolean;
  send: (text: string) => void;
  rerun: (action: RunnableAction) => void;
  tour: { steps: GuideStop[]; index: number } | null;
  goToStop: (index: number) => void;
  stopTour: () => void;
}

const GuideContext = createContext<GuideContextValue | null>(null);

const REPLY_DELAY_MS = 450;
const WORD_DELAY_MS = 28;

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function GuideProvider({ children }: { children: ReactNode }) {
  const { state, dispatch } = useWindowManager();
  const { getCurrentPlace, openWindow, switchView } = useSiteNavigator();
  const openCompanion = useOpenCompanion();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<GuideMessage[]>([]);
  const [isReplying, setIsReplying] = useState(false);
  const [tour, setTour] = useState<GuideContextValue["tour"]>(null);

  const windowState = useRef(state);
  windowState.current = state;
  const counter = useRef(0);
  const timers = useRef(new Set<number>());

  const later = useCallback((run: () => void, delay: number) => {
    const id = window.setTimeout(() => {
      timers.current.delete(id);
      run();
    }, delay);
    timers.current.add(id);
  }, []);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((id) => window.clearTimeout(id));
  }, []);

  const add = useCallback((message: NewMessage) => {
    const id = ++counter.current;
    setMessages((current) => [...current, { ...message, id } as GuideMessage]);
    return id;
  }, []);

  // ── Actions ────────────────────────────────────────────────────────────────

  const goTo = useCallback(
    (place: GuidePlace, geometry?: WindowGeometry) => {
      if (getView() === "page") {
        const target = scrollToPlace(place);
        // A ring around a whole app would run off the screen.
        if (target && !target.dataset.pageApp && target.id !== "projects") lightUp(target);
        return;
      }
      // Some spots are in a window of their own. While comparing, only the apps show.
      const companion = COMPANION_IDS.find(
        (id) => COMPANIONS[id].app === place.app && COMPANIONS[id].spot === place.spot
      );
      if (companion && !geometry) {
        // Synchronous, so there is a window to open it beside.
        flushSync(() => openWindow(place));
        openCompanion(companion);
        showSpot(companion, place.spot, { scrollToTop: false });
        return;
      }
      openWindow(place, geometry);
      showSpot(place.app, place.spot, { scrollToTop: Boolean(place.section) });
    },
    [openCompanion, openWindow]
  );

  const runAction = useCallback(
    (action: RunnableAction) => {
      clearSpotlight();
      markCompared([]);

      switch (action.type) {
        case "open":
          goTo(action);
          return;
        case "compare": {
          if (getView() === "page") {
            goTo(action.left);
            return;
          }
          const [left, right] = splitArea(getFreeArea(getPaneRect()));
          goTo(action.left, left);
          goTo(action.right, right);
          markCompared([action.left.app, action.right.app]);
          return;
        }
        case "view":
          if (action.view !== getView()) switchView(action.view, action.place);
          else if (action.place) goTo(action.place);
          return;
        case "close":
          if (getView() !== "desktop") return;
          // Asked to close an app, close all of it.
          for (const { id } of windowState.current.openWindows) {
            if (getWindowApp(id) === action.app) dispatch({ type: "close", payload: { id } });
          }
      }
    },
    [dispatch, goTo, switchView]
  );

  const perform = useCallback(
    (action: RunnableAction) => {
      const view = getView();
      if (
        action.type === "close" &&
        (view === "page" || !windowState.current.openWindows.some((w) => getWindowApp(w.id) === action.app))
      ) {
        return;
      }
      if (action.type === "compare" && view === "page") {
        // The page has one column, so go to the first and offer the second.
        const first: RunnableAction = { type: "open", ...action.left };
        const second: RunnableAction = { type: "open", ...action.right };
        runAction(first);
        add({ role: "action", text: describeAction(first, view), action: first });
        add({
          role: "action",
          text: `Next: ${describePlace(action.right.app, action.right.section)}`,
          action: second,
        });
        return;
      }
      runAction(action);
      add({ role: "action", text: describeAction(action, view), action });
    },
    [add, runAction]
  );

  // ── Replies ────────────────────────────────────────────────────────────────

  const reply = useCallback(
    ({ text, action: rawAction }: GuideReply) => {
      setIsReplying(true);
      later(() => {
        // The action runs first, so the window opens while the reply is read.
        const action = parseGuideAction(rawAction);
        if (action?.type === "tour") {
          setTour({ steps: action.steps, index: 0 });
          perform({ type: "open", ...placeOf(action.steps[0]) });
        } else if (action) {
          perform(action);
        }

        const words = text.split(" ");
        if (prefersReducedMotion()) {
          add({ role: "guide", text });
          setIsReplying(false);
          return;
        }
        const id = add({ role: "guide", text: words[0] });
        words.slice(1).forEach((_, index) => {
          later(() => {
            const shown = words.slice(0, index + 2).join(" ");
            setMessages((current) =>
              current.map((m) => (m.id === id ? { ...m, text: shown } : m))
            );
            if (index === words.length - 2) setIsReplying(false);
          }, (index + 1) * WORD_DELAY_MS);
        });
        if (words.length === 1) setIsReplying(false);
      }, REPLY_DELAY_MS);
    },
    [add, later, perform]
  );

  const send = useCallback(
    (raw: string) => {
      const text = raw.trim();
      if (!text || isReplying) return;
      setTour(null);
      add({ role: "visitor", text });
      reply(
        getDemoReply(text, {
          ...getCurrentPlace(),
          view: getView(),
          hasDesktop: canShowDesktop(),
        })
      );
    },
    [add, getCurrentPlace, isReplying, reply]
  );

  const goToStop = useCallback(
    (index: number) => {
      if (!tour || isReplying || !tour.steps[index]) return;
      const stop = tour.steps[index];
      setTour({ ...tour, index });
      reply({ text: stop.say, action: { type: "open", ...placeOf(stop) } });
    },
    [isReplying, reply, tour]
  );

  const stopTour = useCallback(() => {
    clearSpotlight();
    setTour(null);
  }, []);

  // ── Opening the pane ───────────────────────────────────────────────────────

  const setOpen = useCallback(
    (open: boolean) => {
      setIsOpen(open);
      if (!open) {
        clearSpotlight();
        return;
      }
      if (getView() === "page") return;
      // Once the pane has a size, move the focused window out from under it.
      window.requestAnimationFrame(() => {
        const { focusedId, openWindows } = windowState.current;
        const focused = openWindows.find((w) => w.id === focusedId);
        const pane = getPaneRect();
        if (!focused || !pane || focused.minimized || focused.maximized) return;
        if (!overlaps(focused.geometry, pane)) return;
        dispatch({
          type: "resize",
          payload: { id: focused.id, ...fitInArea(focused.geometry, getFreeArea(pane)) },
        });
      });
    },
    [dispatch]
  );

  // ── Arriving from Glass Atlas ──────────────────────────────────────────────

  useEffect(() => {
    if (!GUIDE_ENABLED) return;
    // Deferred so a cancelled mount (React's development double run) leaves the
    // code in the address bar for the mount that stays.
    const start = window.setTimeout(() => {
      const url = new URL(window.location.href);
      if (!url.searchParams.has("handoff")) return;
      url.searchParams.delete("handoff");
      window.history.replaceState(null, "", url);

      setOpen(true);
      const handoff = getDemoHandoff(getView());
      handoff.earlier.forEach((message) => add(message));
      add({ role: "note", text: "Continued from Glass Atlas" });
      reply(handoff.reply);
    }, 0);
    return () => window.clearTimeout(start);
  }, [add, reply, setOpen]);

  const value = useMemo<GuideContextValue>(
    () => ({
      isOpen,
      setOpen,
      messages,
      isReplying,
      send,
      rerun: runAction,
      tour,
      goToStop,
      stopTour,
    }),
    [isOpen, setOpen, messages, isReplying, send, runAction, tour, goToStop, stopTour]
  );

  return <GuideContext.Provider value={value}>{children}</GuideContext.Provider>;
}

function placeOf({ app, section, spot }: GuideStop): GuidePlace {
  return { app, section, spot };
}

/** Lets the stylesheet drop sidebars while two windows share the space. */
function markCompared(apps: AppId[]) {
  document
    .querySelectorAll("[data-guide-compared]")
    .forEach((el) => el.removeAttribute("data-guide-compared"));
  if (apps.length === 0) return;
  window.requestAnimationFrame(() => {
    apps.forEach((app) =>
      document
        .querySelector(`[data-app-window="${app}"]`)
        ?.setAttribute("data-guide-compared", "")
    );
  });
}

export function useGuide(): GuideContextValue {
  const context = useContext(GuideContext);
  if (!context) throw new Error("useGuide must be used inside a <GuideProvider>.");
  return context;
}
