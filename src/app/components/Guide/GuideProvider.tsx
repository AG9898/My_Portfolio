"use client";

// ─── GuideProvider ────────────────────────────────────────────────────────────
// Holds the guide's conversation and runs its actions: on the desktop through the
// window manager, on the page by scrolling. It sits above both views, so the
// conversation survives a switch. Suggested questions and tours are answered
// here; anything else is asked through guideApi.ts. Action contract:
// docs/ARCHITECTURE.md, "The Guide".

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
import { COMPANIONS, COMPANION_IDS, type AppId } from "../appMetadata";
import { scrollToPlace } from "../Page/pageScroll";
import { getPaneRect, useSiteNavigator } from "../View/SiteNavigator";
import { canShowDesktop, getView } from "../View/viewState";
import { useOpenCompanion } from "../WindowManager/useOpenCompanion";
import { useWindowManager } from "../WindowManager/WindowManagerProvider";
import type { WindowGeometry } from "../WindowManager/windowReducer";
import {
  describeAction,
  isCommand,
  settleAction,
  type GuideCommand,
  type GuidePlace,
  type GuideStop,
  type PlaceAction,
} from "./guideActions";
import { findWritten } from "./guideAnswers";
import {
  ARRIVAL_NOTES,
  continueConversation,
  readConversation,
  readToken,
  saveConversation,
  type GuideMessage,
  type NewMessage,
  type SavedMessage,
} from "./guideConversation";
import { getConnectionFailure, type GuideFailure } from "./guideFailures";
import { getLinkButtons, type GuideLinkButton } from "./guideLinks";
import { fitInArea, getFreeArea, overlaps, splitArea } from "./guidePlacement";
import { describePlace } from "./guideRegistry";
import { takeHandoffCode } from "./guideHandoff";
import { clearSpotlight, lightUp, showSpot } from "./spotlight";
import { useGuideCommands } from "./useGuideCommands";

export const GUIDE_ENABLED = Boolean(process.env.NEXT_PUBLIC_GUIDE_API_URL);

interface GuideContextValue {
  isOpen: boolean;
  setOpen: (open: boolean) => void;
  messages: GuideMessage[];
  isReplying: boolean;
  /** The conversation is being deleted. */
  isStartingOver: boolean;
  /** A conversation from Glass Atlas is being fetched. */
  isContinuing: boolean;
  /** What came of fetching it, and the last message that was there then. */
  arrival: { text: string; lastId: number } | null;
  send: (text: string) => void;
  /** Asks the last question again. */
  retry: () => void;
  /** Ends the answer that is arriving, after the characters that show already. */
  stop: (shown: number) => void;
  startOver: () => void;
  rerun: (action: PlaceAction) => void;
  /** Brings back the windows of a message, once. */
  undo: (message: GuideMessage) => void;
  tour: { steps: readonly GuideStop[]; index: number } | null;
  goToStop: (index: number) => void;
  stopTour: () => void;
}

const GuideContext = createContext<GuideContextValue | null>(null);

/** Before the tab's own copy has been read. Saving this would overwrite it. */
const UNREAD: GuideMessage[] = [];

export function GuideProvider({ children }: { children: ReactNode }) {
  const { state, dispatch } = useWindowManager();
  const { getCurrentPlace, openWindow, switchView } = useSiteNavigator();
  const openCompanion = useOpenCompanion();
  const { run: runCommand, putBack } = useGuideCommands();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<GuideMessage[]>(UNREAD);
  const [isReplying, setIsReplying] = useState(false);
  const [isStartingOver, setIsStartingOver] = useState(false);
  const [isContinuing, setIsContinuing] = useState(false);
  const [arrival, setArrival] = useState<GuideContextValue["arrival"]>(null);
  const [tour, setTour] = useState<GuideContextValue["tour"]>(null);

  const windowState = useRef(state);
  windowState.current = state;
  const counter = useRef(0);
  /**
   * The request in progress. A ref, because a second press can come before the
   * button has been drawn as disabled.
   */
  const running = useRef<AbortController | null>(null);

  const add = useCallback((message: NewMessage) => {
    const id = ++counter.current;
    setMessages((current) => [...current, { ...message, id, at: Date.now() }]);
    return id;
  }, []);

  useEffect(() => {
    if (!GUIDE_ENABLED) return;
    setMessages(readConversation().map((message) => ({ ...message, id: ++counter.current })));
    return () => running.current?.abort();
  }, []);

  useEffect(() => {
    if (messages === UNREAD) return;
    // Not on every word: until the answer is complete, the question is enough.
    if (isReplying && messages[messages.length - 1]?.role === "guide") return;
    saveConversation(messages, isReplying);
  }, [messages, isReplying]);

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
    (action: PlaceAction) => {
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
      }
    },
    [goTo, switchView]
  );

  /** The action to run here, after leaving a line if it can't be done as asked. */
  const settle = useCallback(
    (asked: PlaceAction) => {
      const { action, note } = settleAction(asked, {
        view: getView(),
        hasDesktop: canShowDesktop(),
      });
      if (note) add({ role: "note", text: note });
      return action;
    },
    [add]
  );

  const perform = useCallback(
    (asked: PlaceAction | GuideCommand) => {
      if (isCommand(asked)) {
        clearSpotlight();
        markCompared([]);
        add({ role: "note", ...runCommand(asked) });
        return;
      }
      const action = settle(asked);
      if (!action) return;
      const view = getView();
      if (action.type === "compare" && view === "page") {
        // The page has one column, so go to the first and offer the second.
        const first: PlaceAction = { type: "open", ...action.left };
        const second: PlaceAction = { type: "open", ...action.right };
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
    [add, runAction, runCommand, settle]
  );

  const undo = useCallback(
    (message: GuideMessage) => {
      if (message.role !== "note" || !message.undo) return;
      const { id, at, role, text, undo } = message;
      setMessages((current) => current.map((m) => (m.id === id ? { id, at, role, text } : m)));
      add({ role: "note", text: putBack(undo) });
    },
    [add, putBack]
  );

  const rerun = useCallback(
    (asked: PlaceAction) => {
      const action = settle(asked);
      if (action) runAction(action);
    },
    [runAction, settle]
  );

  const startTour = useCallback(
    (steps: readonly GuideStop[]) => {
      setTour({ steps, index: 0 });
      perform({ type: "open", ...placeOf(steps[0]) });
    },
    [perform]
  );

  // ── Asking ─────────────────────────────────────────────────────────────────

  const finish = useCallback(
    (failure?: GuideFailure) => {
      running.current = null;
      setIsReplying(false);
      if (failure) add({ role: "failure", failure });
    },
    [add]
  );

  const ask = useCallback(
    async (message: string) => {
      const request = new AbortController();
      running.current = request;
      const isRunning = () => running.current === request;
      setIsReplying(true);

      const { app, section } = getCurrentPlace();
      let text = "";
      /** What to say if a tour comes without words of its own. */
      let firstStop = "";
      let replyId: number | null = null;
      const show = (reply: { text: string; links?: GuideLinkButton[] }) => {
        if (replyId === null) {
          replyId = add({ role: "guide", ...reply });
          return;
        }
        const id = replyId;
        setMessages((current) =>
          current.map((m) => (m.id === id && m.role === "guide" ? { ...m, ...reply } : m))
        );
      };

      try {
        const { askGuide } = await import("./guideApi");
        const events = askGuide(
          {
            message,
            view: getView(),
            hasDesktop: canShowDesktop(),
            place: app && { app, ...(section && { section }) },
          },
          request.signal
        );
        for await (const event of events) {
          if (!isRunning()) continue;
          switch (event.type) {
            // It runs before the text, so the window opens while the reply is read.
            case "action":
              if (event.action.type === "tour") {
                startTour(event.action.steps);
                firstStop = event.action.steps[0].say;
              } else {
                perform(event.action);
              }
              break;
            case "text":
              text += event.text;
              if (text.trim()) show({ text: text.trimStart() });
              break;
            case "links":
              if (text.trim()) show({ text: text.trimStart(), links: event.links });
              break;
            case "end":
              if (!text.trim() && firstStop) show({ text: firstStop });
              finish();
              break;
            case "failed":
              finish(event.failure);
          }
        }
      } catch {
        // The code for asking couldn't be loaded.
        if (isRunning()) finish(getConnectionFailure());
      }
    },
    [add, finish, getCurrentPlace, perform, startTour]
  );

  const send = useCallback(
    (raw: string) => {
      const text = raw.trim();
      if (!text || running.current) return;
      setTour(null);
      add({ role: "visitor", text });

      const written = findWritten(text);
      if (!written) {
        void ask(text);
      } else if ("steps" in written) {
        startTour(written.steps);
        add({ role: "guide", text: written.steps[0].say });
      } else {
        if (written.action) perform(written.action);
        const links = getLinkButtons(written.links);
        add({ role: "guide", text: written.answer, ...(links.length > 0 && { links }) });
      }
    },
    [add, ask, perform, startTour]
  );

  const retry = useCallback(() => {
    if (running.current) return;
    const index = messages.map((m) => m.role).lastIndexOf("visitor");
    const question = messages[index];
    if (question?.role !== "visitor") return;
    setTour(null);
    setMessages(messages.slice(0, index + 1));
    void ask(question.text);
  }, [ask, messages]);

  const stop = useCallback(
    (shown: number) => {
      if (!running.current) return;
      running.current.abort();
      setMessages((current) => {
        const reply = current[current.length - 1];
        if (reply?.role !== "guide") return current;
        const { id, at, role, text } = reply;
        const kept: GuideMessage[] = shown > 0 ? [{ id, at, role, text, stoppedAt: Math.min(shown, text.length) }] : [];
        return [...current.slice(0, -1), ...kept];
      });
      finish({ reason: "stopped" });
    },
    [finish]
  );

  const startOver = useCallback(async () => {
    if (isStartingOver || isContinuing) return;
    stop(0);
    clearSpotlight();
    setTour(null);
    if (readToken()) {
      // Holds back a new question, which would be deleted with the rest.
      running.current = new AbortController();
      setIsStartingOver(true);
      const isDeleted = await import("./guideApi").then(
        ({ deleteConversation }) => deleteConversation(),
        () => false
      );
      running.current = null;
      setIsStartingOver(false);
      if (!isDeleted) {
        add({ role: "failure", failure: { reason: "not-deleted" } });
        return;
      }
    }
    setMessages([]);
  }, [add, isContinuing, isStartingOver, stop]);

  const goToStop = useCallback(
    (index: number) => {
      if (!tour || running.current || !tour.steps[index]) return;
      const next = tour.steps[index];
      setTour({ ...tour, index });
      perform({ type: "open", ...placeOf(next) });
      add({ role: "guide", text: next.say });
    },
    [add, perform, tour]
  );

  const stopTour = useCallback(() => {
    clearSpotlight();
    setTour(null);
  }, []);

  // ── Opening the pane ───────────────────────────────────────────────────────

  /** Moves the focused window out from under the pane. */
  const makeRoom = useCallback(() => {
    const { focusedId, openWindows } = windowState.current;
    const focused = openWindows.find((w) => w.id === focusedId);
    const pane = getPaneRect();
    if (!focused || !pane || focused.minimized || focused.maximized) return;
    if (!overlaps(focused.geometry, pane)) return;
    dispatch({
      type: "resize",
      payload: { id: focused.id, ...fitInArea(focused.geometry, getFreeArea(pane)) },
    });
  }, [dispatch]);

  const setOpen = useCallback(
    (open: boolean) => {
      setIsOpen(open);
      if (!open) {
        clearSpotlight();
        return;
      }
      if (getView() === "page") return;
      // Once the pane has a size.
      window.requestAnimationFrame(makeRoom);
    },
    [makeRoom]
  );

  // ── Arriving from Glass Atlas ──────────────────────────────────────────────

  const isArriving = useRef(false);

  useEffect(() => {
    // Taken only once, so development's second run of this does nothing.
    const code = GUIDE_ENABLED && takeHandoffCode();
    if (!code) return;
    isArriving.current = true;
    setIsOpen(true);
    setIsContinuing(true);
    // Holds back a question until it is clear which conversation it belongs to.
    running.current = new AbortController();
    void import("./guideApi")
      .then(({ exchangeHandoff }) => exchangeHandoff(code), () => [])
      .then((carried) => {
        const note: Extract<SavedMessage, { role: "note" }> = carried.length
          ? // It goes when the last of them does.
            { role: "note", text: ARRIVAL_NOTES.continued, at: carried[carried.length - 1].at }
          : { role: "note", text: ARRIVAL_NOTES.failed, at: Date.now() };
        running.current = null;
        setIsContinuing(false);
        // After whatever this tab had, which stays to be read.
        const added = [note, ...carried].map((message) => ({ ...message, id: ++counter.current }));
        setMessages((current) =>
          carried.length ? continueConversation(current, added) : [...current, ...added]
        );
        setArrival({ text: note.text, lastId: counter.current });
      });
  }, []);

  // The window for the address opens a little after the pane.
  useEffect(() => {
    if (!isArriving.current || !state.focusedId) return;
    isArriving.current = false;
    makeRoom();
  }, [makeRoom, state.focusedId]);

  const value = useMemo<GuideContextValue>(
    () => ({
      isOpen,
      setOpen,
      messages,
      isReplying,
      isStartingOver,
      isContinuing,
      arrival,
      send,
      retry,
      stop,
      startOver,
      rerun,
      undo,
      tour,
      goToStop,
      stopTour,
    }),
    [
      isOpen,
      setOpen,
      messages,
      isReplying,
      isStartingOver,
      isContinuing,
      arrival,
      send,
      retry,
      stop,
      startOver,
      rerun,
      undo,
      tour,
      goToStop,
      stopTour,
    ]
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
