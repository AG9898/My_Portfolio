"use client";

import { useTheme } from "next-themes";
import { useCallback, useRef } from "react";
import { COMPANIONS, getWindowApp, isCompanion, type WindowId } from "../appMetadata";
import { getPaneRect, useSiteNavigator } from "../View/SiteNavigator";
import { getView } from "../View/viewState";
import { useWindowManager } from "../WindowManager/WindowManagerProvider";
import { getStack, type WindowEntry } from "../WindowManager/windowReducer";
import { keepScroll, readScroll } from "../WindowManager/windowScroll";
import type { GuideCommand } from "./guideActions";
import { describeWindows, planCommand } from "./guideCommands";
import { tidyWindows } from "./guidePlacement";
import { getApp } from "./guideRegistry";

interface WindowMemory {
  window: WindowEntry;
  section: string | null;
  scroll: readonly number[];
}

/** Brings back windows that were closed or minimized together. */
export interface GuideUndo {
  label: string;
  /** Starts the line it leaves, before the names. */
  verb: string;
  /** From back to front. */
  windows: readonly WindowMemory[];
}

/** Runs what a visitor asks of the windows and the theme, as their own buttons do it. */
export function useGuideCommands() {
  const { state, dispatch } = useWindowManager();
  const { getLastSection, reportSection } = useSiteNavigator();
  const { resolvedTheme, setTheme } = useTheme();
  const latest = useRef({ state, isDark: true });
  latest.current = { state, isDark: resolvedTheme !== "light" };

  /** Does it, and gives the line for the conversation. */
  const run = useCallback(
    (command: GuideCommand): { text: string; undo?: GuideUndo } => {
      const { state, isDark } = latest.current;
      const surroundings = { view: getView(), windows: state.openWindows, isDark };
      const { isNeeded, ids, text } = planCommand(command, surroundings);
      if (!isNeeded) return { text };
      const windows = getStack(state).filter(({ id }) => ids.includes(id));
      const remember = (): WindowMemory[] =>
        windows.map((window) => ({
          window,
          section: isCompanion(window.id) ? null : getLastSection(window.id),
          scroll: readScroll(window.id),
        }));

      switch (command.type) {
        case "close": {
          const undo = {
            label: "Reopen them",
            verb: "Reopened",
            windows: remember(),
          };
          dispatch({ type: "close", payload: { ids } });
          return { text, ...(ids.length > 1 && { undo }) };
        }
        case "minimize": {
          const undo = {
            label: ids.length > 1 ? "Bring them back" : "Bring it back",
            verb: "Brought back",
            windows: remember(),
          };
          dispatch({ type: "minimize", payload: { ids } });
          return { text, undo };
        }
        case "maximize": {
          const [window] = windows;
          if (window.minimized) {
            dispatch({ type: "putBack", payload: { windows: [{ ...window, minimized: false }] } });
          }
          if (!window.maximized) dispatch({ type: "maximize", payload: { id: window.id } });
          return { text };
        }
        case "arrange":
          for (const { id, geometry } of tidyWindows(windows, getDefaultSize, getPaneRect())) {
            dispatch({ type: "resize", payload: { id, ...geometry } });
          }
          return { text };
        case "theme":
          setTheme(command.theme);
          return { text };
      }
    },
    [dispatch, getLastSection, setTheme]
  );

  /** Gives the line too. Some may have come back in another way since. */
  const putBack = useCallback(
    ({ verb, windows }: GuideUndo): string => {
      const { openWindows } = latest.current.state;
      const away = windows.filter(({ window }) => {
        const now = openWindows.find((w) => w.id === window.id);
        return !now || (now.minimized && !window.minimized);
      });
      const ids = (away.length > 0 ? away : windows).map(({ window }) => window.id);
      if (away.length === 0) {
        return `${describeWindows(ids)} ${ids.length === 1 ? "is" : "are"} already open`;
      }
      for (const { window, section, scroll } of away) {
        // Read by the window once it is drawn again.
        if (section) reportSection(getWindowApp(window.id), section);
        keepScroll(window.id, scroll);
      }
      dispatch({ type: "putBack", payload: { windows: windows.map(({ window }) => window) } });
      return `${verb} ${describeWindows(ids)}`;
    },
    [dispatch, reportSection]
  );

  return { run, putBack };
}

const getDefaultSize = (id: WindowId) =>
  isCompanion(id) ? COMPANIONS[id].size : getApp(id).defaultSize;
