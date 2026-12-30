"use client";

// ─── WindowRenderer ────────────────────────────────────────────────────────────
// Renders one AppWindow shell per open window entry in the window manager state.
// Sits above the wallpaper and below menu bar/dock in z-order.
// Uses react-rnd for drag and resize, dispatching state changes to the reducer.
//
// Geometry contract:
//   - Maximized windows bypass react-rnd and render as a fixed full-desktop div.
//   - Snapped windows use their geometry (set by snapLeft/snapRight actions)
//     inside react-rnd; dragging a snapped window clears the snap state via the
//     reducer's drag action.
//   - All geometry changes (drag, resize, maximize, snap, restore) go through
//     reducer actions — no local state for window bounds.

import React, { useCallback, useEffect } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Variants,
} from "framer-motion";
import { Rnd } from "react-rnd";
import { useWindowManager } from "./WindowManagerProvider";
import { APPS, COMPANIONS, isCompanion, type WindowId } from "../appMetadata";
import { WindowChrome } from "../Window/WindowChrome";
import { SnapState } from "./windowReducer";
import { DOCK_HEIGHT, DOCK_ITEM_SPACE, MENU_BAR_HEIGHT } from "./windowGeometry";
import { restoreScroll } from "./windowScroll";
import HomePage from "../../page";
import ProjectsPage from "../../projects/page";
import AboutPage from "../../about/page";
import ContactPage from "../../contact/page";
import CvPage from "../../cv/page";
import GlassAtlasPage from "../../glass-atlas/page";
import WeatherPage from "../../weather/page";
import WaypointPage from "../../waypoint/page";
import WaypointPhoneWindow from "../../waypoint/WaypointPhoneWindow";
import PigeonCoopPage from "../../pigeoncoop/page";
import BuddyPage from "../../buddy/page";
import BfrPage from "../../bfr/page";
import ClooPage from "../../cloo/page";

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** z-index floor for app windows — above wallpaper (0) and shortcuts (10),
 *  below dock (z-40) and menu bar (z-50). */
const WINDOW_Z_BASE = 20;

/** A maximized window stops at the guide's pane. globals.css sets these. */
const MAXIMIZED_RIGHT = "var(--maximized-right, 0px)";
const MAXIMIZED_BOTTOM = `var(--maximized-bottom, ${DOCK_HEIGHT}px)`;

type WindowPresenceCustom = {
  id: WindowId;
  isMinimizing: boolean;
  iconProjection: WindowIconProjection | null;
  reduceMotion: boolean;
};

type ViewportRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

type WindowIconProjection = {
  x: number;
  y: number;
  scaleX: number;
  scaleY: number;
  skewX: number;
  transformOrigin: string;
};

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

const hasDockIcon = (id: WindowId) =>
  APPS.some((app) => app.id === id && app.showInDock !== false);

/** Its icon in the Dock, the end of the Dock when it is on its way there, or its desktop icon. */
function queryAnimationTarget(id: WindowId, isGoingToDock: boolean) {
  if (typeof document === "undefined") return null;
  const find = (target: string, priority: string) =>
    document.querySelector<HTMLElement>(
      `[data-window-animation-target="${target}"][data-window-target-priority="${priority}"]`
    );

  return find(id, "dock") ?? (isGoingToDock ? find("end", "dock") : find(id, "desktop"));
}

function getIconProjection(
  id: WindowId,
  windowRect: ViewportRect,
  isGoingToDock: boolean,
  dockOffset: number
): WindowIconProjection | null {
  const target = queryAnimationTarget(id, isGoingToDock);
  const targetRect = target?.getBoundingClientRect();

  if (!targetRect || windowRect.width <= 0 || windowRect.height <= 0) {
    return null;
  }

  const windowCenterX = windowRect.x + windowRect.width / 2;
  const windowCenterY = windowRect.y + windowRect.height / 2;
  const targetCenterX = targetRect.left + targetRect.width / 2 + dockOffset;
  const targetCenterY = targetRect.top + targetRect.height / 2;
  const deltaX = targetCenterX - windowCenterX;
  const deltaY = targetCenterY - windowCenterY;

  return {
    x: deltaX,
    y: deltaY,
    scaleX: clamp(targetRect.width / windowRect.width, 0.06, 0.18),
    scaleY: clamp(targetRect.height / windowRect.height, 0.05, 0.16),
    skewX: clamp(deltaX / 90, -10, 10),
    transformOrigin: deltaY >= 0 ? "50% 100%" : "50% 0%",
  };
}

/** Its size once drawn. Before that, the whole desktop is near enough. */
function getMaximizedRect(id: WindowId): ViewportRect | null {
  if (typeof document === "undefined") return null;
  return (
    document.querySelector(`[data-app-window="${id}"]`)?.getBoundingClientRect() ?? {
      x: 0,
      y: MENU_BAR_HEIGHT,
      width: window.innerWidth,
      height: window.innerHeight - MENU_BAR_HEIGHT - DOCK_HEIGHT,
    }
  );
}

function getMinimizedTarget(iconProjection: WindowIconProjection | null) {
  if (iconProjection) {
    return {
      opacity: [1, 0.98, 0],
      x: [0, iconProjection.x * 0.36, iconProjection.x],
      y: [0, iconProjection.y * 0.64, iconProjection.y],
      scaleX: [1, 0.68, iconProjection.scaleX],
      scaleY: [1, 0.88, iconProjection.scaleY],
      skewX: [0, iconProjection.skewX, 0],
      transformOrigin: iconProjection.transformOrigin,
      filter: ["blur(0px)", "blur(0px)", "blur(1px)"],
      transition: genieMinimizeTransition,
    };
  }

  return {
    opacity: 0,
    scale: 0.82,
    y: 72,
    transition: windowExitTransition,
  };
}

const windowVariants: Variants = {
  initial: ({ id, iconProjection, reduceMotion }: WindowPresenceCustom) => {
    if (reduceMotion) {
      return { opacity: 0 };
    }

    // A companion opens from its app's window. Only its minimizing uses the Dock.
    if (iconProjection && !isCompanion(id)) {
      return {
        opacity: 0,
        x: iconProjection.x,
        y: iconProjection.y,
        scaleX: iconProjection.scaleX,
        scaleY: iconProjection.scaleY,
        skewX: iconProjection.skewX,
        transformOrigin: iconProjection.transformOrigin,
        filter: "blur(1px)",
      };
    }

    return { opacity: 0, scale: 0.95, y: 10 };
  },
  animate: ({ reduceMotion }: WindowPresenceCustom) =>
    reduceMotion
      ? { opacity: 1 }
      : {
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          scaleX: 1,
          scaleY: 1,
          skewX: 0,
          filter: "blur(0px)",
        },
  /** A companion stays mounted while minimized, so what runs in it carries on. */
  minimized: ({ iconProjection, reduceMotion }: WindowPresenceCustom) =>
    reduceMotion
      ? { opacity: 0, transition: windowExitTransition }
      : getMinimizedTarget(iconProjection),
  exit: ({ isMinimizing, iconProjection, reduceMotion }: WindowPresenceCustom) => {
    if (reduceMotion) {
      return { opacity: 0, transition: windowExitTransition };
    }

    if (isMinimizing) return getMinimizedTarget(iconProjection);

    return {
      opacity: 0,
      scale: 0.95,
      y: 8,
      transition: windowExitTransition,
    };
  },
};

const windowTransition = {
  type: "spring",
  stiffness: 240,
  damping: 32,
  mass: 0.95,
} as const;

const windowExitTransition = {
  duration: 0.15,
  ease: "easeOut",
} as const;

const genieMinimizeTransition = {
  duration: 0.58,
  ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
  times: [0, 0.58, 1],
};

// ---------------------------------------------------------------------------
// AppWindow shell component
// ---------------------------------------------------------------------------

interface AppWindowProps {
  id: WindowId;
  title: string;
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex: number;
  isFocused: boolean;
  isMaximized: boolean;
  isMinimized: boolean;
  /** It is on its way into the Dock. */
  isMinimizing: boolean;
  /** From the end of the Dock to its place there, when several go at once. */
  dockOffset: number;
  reduceMotion: boolean;
  contentKey: string;
  snapped: SnapState;
  onFocus: () => void;
  onClose: () => void;
  onMinimize: () => void;
  onMaximize: () => void;
  onRestore: () => void;
  onSnapLeft: () => void;
  onSnapRight: () => void;
  onDragStop: (x: number, y: number) => void;
  onResizeStop: (x: number, y: number, width: number, height: number) => void;
  children?: React.ReactNode;
}

function AppWindow({
  id,
  title,
  x,
  y,
  width,
  height,
  zIndex,
  isFocused,
  isMaximized,
  isMinimized,
  isMinimizing,
  dockOffset,
  reduceMotion,
  contentKey,
  snapped,
  onFocus,
  onClose,
  onMinimize,
  onMaximize,
  onRestore,
  onSnapLeft,
  onSnapRight,
  onDragStop,
  onResizeStop,
  children,
}: AppWindowProps) {
  useEffect(() => restoreScroll(id), [id]);

  const windowRect = (isMaximized && getMaximizedRect(id)) || { x, y, width, height };
  const motionCustom: WindowPresenceCustom = {
    id,
    isMinimizing,
    iconProjection: getIconProjection(
      id,
      windowRect,
      isMinimizing || isCompanion(id),
      isMinimizing ? dockOffset : 0
    ),
    reduceMotion,
  };

  const windowContent = (
    <motion.div
      className="window-shell glass"
      custom={motionCustom}
      variants={windowVariants}
      initial="initial"
      animate={isMinimized ? "minimized" : "animate"}
      exit="exit"
      transition={windowTransition}
      style={{
        width: "100%",
        height: "100%",
        borderRadius: isMaximized ? 0 : 12,
        overflow: "hidden",
        boxShadow: "0 22px 70px rgba(0,0,0,0.55)",
        border: "1px solid rgba(255,255,255,0.14)",
        display: "flex",
        flexDirection: "column",
      }}
      onMouseDown={onFocus}
      role="dialog"
      aria-label={title}
      // React 18 has no `inert` prop, and passes the attribute through as text.
      {...(isMinimized ? { inert: "" as unknown as boolean } : {})}
    >
      {/* Window chrome — traffic lights + title */}
      <WindowChrome
        title={title}
        isFocused={isFocused}
        isMaximized={isMaximized}
        snapped={snapped}
        onClose={onClose}
        onMinimize={onMinimize}
        onMaximize={onMaximize}
        onRestore={onRestore}
        onSnapLeft={onSnapLeft}
        onSnapRight={onSnapRight}
      />

      {/* Window content area */}
      <div
        className="text-label-primary"
        style={{
          flex: 1,
          overflow: "auto",
          position: "relative",
          // Keeps layers inside an app below the title bar and its menu.
          isolation: "isolate",
          fontSize: 14,
        }}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={contentKey}
            style={{ height: "100%" }}
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -4 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );

  // Changing wrapper would start a companion's contents again.
  const keepsWrapper = isCompanion(id);

  if (isMaximized && !keepsWrapper) {
    // Maximized: bypass react-rnd; fill desktop area between menu bar and dock.
    return (
      <div
        data-app-window={id}
        style={{
          position: "fixed",
          top: MENU_BAR_HEIGHT,
          left: 0,
          right: MAXIMIZED_RIGHT,
          bottom: MAXIMIZED_BOTTOM,
          zIndex: WINDOW_Z_BASE + zIndex,
          pointerEvents: "all",
        }}
        onMouseDown={onFocus}
      >
        {windowContent}
      </div>
    );
  }

  return (
    <Rnd
      data-app-window={id}
      className="app-window-rnd"
      position={isMaximized ? { x: 0, y: MENU_BAR_HEIGHT } : { x, y }}
      size={
        isMaximized
          ? {
              width: `calc(100% - ${MAXIMIZED_RIGHT})`,
              height: `calc(100% - ${MENU_BAR_HEIGHT}px - ${MAXIMIZED_BOTTOM})`,
            }
          : { width, height }
      }
      disableDragging={isMaximized}
      style={{
        zIndex: WINDOW_Z_BASE + zIndex,
        pointerEvents: isMinimized ? "none" : "all",
        willChange: "transform",
      }}
      minWidth={320}
      minHeight={200}
      bounds="parent"
      dragHandleClassName="window-drag-handle"
      cancel="button, a, input, textarea, select, [role='button'], [role='menu'], [role='menuitem']"
      onDragStart={() => { document.body.classList.add("is-dragging"); }}
      onDragStop={(_e, d) => {
        document.body.classList.remove("is-dragging");
        onDragStop(d.x, d.y);
      }}
      onResizeStop={(_e, _dir, ref, _delta, pos) =>
        onResizeStop(
          pos.x,
          pos.y,
          ref.offsetWidth,
          ref.offsetHeight
        )
      }
      onMouseDown={onFocus}
      enableResizing={!isMaximized && !isMinimized}
    >
      {windowContent}
    </Rnd>
  );
}

// ---------------------------------------------------------------------------
// WindowRenderer
// ---------------------------------------------------------------------------

const WINDOW_CONTENT: Record<WindowId, React.ComponentType> = {
  home: HomePage,
  projects: ProjectsPage,
  about: AboutPage,
  contact: ContactPage,
  cv: CvPage,
  "glass-atlas": GlassAtlasPage,
  weather: WeatherPage,
  waypoint: WaypointPage,
  "waypoint-phone": WaypointPhoneWindow,
  pigeoncoop: PigeonCoopPage,
  buddy: BuddyPage,
  bfr: BfrPage,
  cloo: ClooPage,
};

/** The title bar of each window. */
const WINDOW_TITLES: Record<WindowId, string> = {
  home: "Home — Aden Guo",
  projects: "Projects — Aden Guo",
  about: "About — Aden Guo",
  contact: "Contact — Aden Guo",
  cv: "CV — Aden Guo",
  "glass-atlas": "Glass Atlas — Aden Guo",
  weather: "Weather & Wellness — Aden Guo",
  waypoint: "Waypoint — Aden Guo",
  "waypoint-phone": COMPANIONS["waypoint-phone"].title,
  pigeoncoop: "PigeonCoop — Aden Guo",
  buddy: "buddy — Aden Guo",
  bfr: "BFR — Aden Guo",
  cloo: "Cloo — Aden Guo",
};

/** `isEntering`: the entrance brings the first window in, so it doesn't open by itself. */
export function WindowRenderer({ isEntering }: { isEntering: boolean }) {
  const { state, dispatch, exitModes } = useWindowManager();
  const reduceMotion = useReducedMotion() ?? false;

  const handleFocus = useCallback(
    (id: WindowId) => {
      dispatch({ type: "focus", payload: { id } });
    },
    [dispatch]
  );

  const handleClose = useCallback(
    (id: WindowId) => {
      dispatch({ type: "close", payload: { ids: [id] } });
    },
    [dispatch]
  );

  const handleMinimize = useCallback(
    (id: WindowId) => {
      dispatch({ type: "minimize", payload: { ids: [id] } });
    },
    [dispatch]
  );

  const handleMaximize = useCallback(
    (id: WindowId) => {
      dispatch({ type: "maximize", payload: { id } });
    },
    [dispatch]
  );

  const handleRestore = useCallback(
    (id: WindowId) => {
      dispatch({ type: "restore", payload: { id } });
    },
    [dispatch]
  );

  /** Snap-left: fills the left half of the desktop area (below menu bar, above dock). */
  const handleSnapLeft = useCallback(
    (id: WindowId) => {
      const desktopWidth = window.innerWidth;
      const desktopHeight = window.innerHeight - MENU_BAR_HEIGHT - DOCK_HEIGHT;
      dispatch({
        type: "snapLeft",
        payload: { id, desktopWidth, desktopHeight, desktopTop: MENU_BAR_HEIGHT },
      });
    },
    [dispatch]
  );

  /** Snap-right: fills the right half of the desktop area (below menu bar, above dock). */
  const handleSnapRight = useCallback(
    (id: WindowId) => {
      const desktopWidth = window.innerWidth;
      const desktopHeight = window.innerHeight - MENU_BAR_HEIGHT - DOCK_HEIGHT;
      dispatch({
        type: "snapRight",
        payload: { id, desktopWidth, desktopHeight, desktopTop: MENU_BAR_HEIGHT },
      });
    },
    [dispatch]
  );

  const handleDragStop = useCallback(
    (id: WindowId, x: number, y: number) => {
      dispatch({ type: "drag", payload: { id, x, y } });
    },
    [dispatch]
  );

  const handleResizeStop = useCallback(
    (id: WindowId, x: number, y: number, width: number, height: number) => {
      dispatch({ type: "resize", payload: { id, x, y, width, height } });
    },
    [dispatch]
  );

  // Those that will wait at the end of the Dock, side by side around its present end.
  const arriving = state.openWindows
    .filter((win) => !win.minimized && exitModes[win.id] === "minimize" && !hasDockIcon(win.id))
    .map((win) => win.id);

  return (
    <AnimatePresence initial={!isEntering}>
      {state.openWindows.filter((win) => !win.minimized || isCompanion(win.id)).map((win) => {
        const zIndex = state.zIndexMap[win.id] ?? 0;
        const isFocused = state.focusedId === win.id;
        const title = WINDOW_TITLES[win.id] ?? win.id;

        const WindowContent = WINDOW_CONTENT[win.id];
        return (
          <AppWindow
            key={win.id}
            id={win.id}
            title={title}
            x={win.geometry.x}
            y={win.geometry.y}
            width={win.geometry.width}
            height={win.geometry.height}
            zIndex={zIndex}
            isFocused={isFocused}
            isMaximized={win.maximized}
            isMinimized={win.minimized}
            isMinimizing={exitModes[win.id] === "minimize"}
            dockOffset={(arriving.indexOf(win.id) - (arriving.length - 1) / 2) * DOCK_ITEM_SPACE}
            reduceMotion={reduceMotion}
            contentKey={win.id}
            snapped={win.snapped}
            onFocus={() => handleFocus(win.id)}
            onClose={() => handleClose(win.id)}
            onMinimize={() => handleMinimize(win.id)}
            onMaximize={() => handleMaximize(win.id)}
            onRestore={() => handleRestore(win.id)}
            onSnapLeft={() => handleSnapLeft(win.id)}
            onSnapRight={() => handleSnapRight(win.id)}
            onDragStop={(x, y) => handleDragStop(win.id, x, y)}
            onResizeStop={(x, y, w, h) =>
              handleResizeStop(win.id, x, y, w, h)
            }
          >
            <WindowContent />
          </AppWindow>
        );
      })}
    </AnimatePresence>
  );
}
