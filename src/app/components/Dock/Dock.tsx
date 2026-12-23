"use client";

// ─── Dock ─────────────────────────────────────────────────────────────────────
// Uses .glass-dock from globals.css. Icon artwork comes from AppIcon.

import {
  motion,
  MotionValue,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { useRef, type ReactNode } from "react";
import AppIcon from "../AppIcon";
import PhoneThumbnail from "@/app/waypoint/PhoneThumbnail";
import {
  APPS,
  COMPANIONS,
  COMPANION_IDS,
  type AppId,
  type CompanionId,
  type WindowId,
} from "../appMetadata";
import { useWindowManager } from "../WindowManager/WindowManagerProvider";
import { getCenteredWindowPositionForViewport } from "../WindowManager/windowGeometry";

const DOCK_BASE_SIZE = 56;
const DOCK_MAX_SIZE = 86;
const DOCK_RADIUS = 100;
const DOCK_MAX_LIFT = -8;
const DOCK_SPRING = { stiffness: 600, damping: 35, duration: 0.22 };
const TOOLTIP_RADIUS = 30;

function getFalloff(mouseX: number, centerX: number) {
  const dist = Math.abs(mouseX - centerX);
  if (!Number.isFinite(mouseX) || dist >= DOCK_RADIUS) {
    return 0;
  }

  const f = 1 - dist / DOCK_RADIUS;
  return Math.cos((1 - f) * Math.PI / 2);
}

/** What stands in the Dock for a companion window while it is minimized. */
const THUMBNAILS: Record<CompanionId, ReactNode> = {
  "waypoint-phone": <PhoneThumbnail />,
};

interface DockItemProps {
  id: WindowId;
  label: string;
  icon: ReactNode;
  mouseX: MotionValue<number>;
  isOpen: boolean;
  onClick: () => void;
}

function DockItem({ id, label, icon, mouseX, isOpen, onClick }: DockItemProps) {
  const itemRef = useRef<HTMLDivElement>(null);

  const sizeTransform = useTransform(mouseX, (latest) => {
    const bounds = itemRef.current?.getBoundingClientRect();
    if (!bounds) return DOCK_BASE_SIZE;

    const eased = getFalloff(latest, bounds.left + bounds.width / 2);
    return DOCK_BASE_SIZE + (DOCK_MAX_SIZE - DOCK_BASE_SIZE) * eased;
  });
  const liftTransform = useTransform(mouseX, (latest) => {
    const bounds = itemRef.current?.getBoundingClientRect();
    if (!bounds) return 0;

    return DOCK_MAX_LIFT * getFalloff(latest, bounds.left + bounds.width / 2);
  });
  const tooltipOpacityTransform = useTransform<number, number>(
    mouseX,
    (latest) => {
      const bounds = itemRef.current?.getBoundingClientRect();
      if (!bounds) return 0;

      const dist = Math.abs(latest - (bounds.left + bounds.width / 2));
      return Number.isFinite(latest) && dist <= TOOLTIP_RADIUS ? 1 : 0;
    }
  );

  const size = useSpring(sizeTransform, DOCK_SPRING);
  const y = useSpring(liftTransform, DOCK_SPRING);
  const tooltipOpacity = useSpring(tooltipOpacityTransform, DOCK_SPRING);

  return (
    <div
      ref={itemRef}
      className="relative flex flex-col items-center"
      style={{ width: DOCK_BASE_SIZE }}
    >
      <motion.span
        className="glass-chrome pointer-events-none absolute bottom-[74px] max-w-[120px] truncate rounded-md border border-glass-edge px-2 py-1 text-[11px] text-label-primary shadow-lg"
        style={{ opacity: tooltipOpacity, y }}
        aria-hidden="true"
      >
        {label}
      </motion.span>
      <motion.button
        data-window-animation-target={id}
        data-window-target-priority="dock"
        className="relative flex items-center justify-center rounded-[18px] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
        style={{
          width: size,
          height: size,
          y,
          filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.35))",
        }}
        transition={DOCK_SPRING}
        aria-label={label}
        onClick={onClick}
      >
        {icon}
      </motion.button>
      <div
        className="mt-0.5 rounded-full bg-label-primary"
        style={{
          width: 4,
          height: 4,
          opacity: isOpen ? 0.9 : 0,
        }}
      />
    </div>
  );
}

// ─── Dock ──────────────────────────────────────────────────────────────────────

export default function Dock() {
  const { state, dispatch } = useWindowManager();
  const mouseX = useMotionValue(Number.POSITIVE_INFINITY);

  function handleAppClick(appId: AppId) {
    const app = APPS.find((a) => a.id === appId);
    if (!app) return;
    dispatch({
      type: "open",
      payload: {
        id: app.id,
        route: app.route,
        defaultSize: app.defaultSize,
        defaultPosition: getCenteredWindowPositionForViewport(app.defaultSize),
      },
    });
  }

  return (
    <div
      className="absolute bottom-3 left-0 right-0 flex justify-center z-40 pointer-events-none"
      aria-label="Dock"
    >
      <nav
        className="glass-dock pointer-events-auto flex items-end gap-2 px-3 pt-2 pb-2 rounded-[22px]"
        style={{
          border: "1px solid rgba(255,255,255,0.22)",
          boxShadow:
            "inset 0 1px 0 rgba(255,255,255,0.35), inset 0 -1px 0 rgba(0,0,0,0.2), 0 30px 80px rgba(0,0,0,0.5)",
        }}
        aria-label="App shortcuts"
        onMouseMove={(event) => mouseX.set(event.clientX)}
        onMouseLeave={() => mouseX.set(Number.POSITIVE_INFINITY)}
      >
        {APPS.filter((app) => app.showInDock !== false).map((app) => {
          const isOpen = state.openWindows.some(
            (window) => window.id === app.id && !window.minimized
          );

          return (
            <DockItem
              key={app.id}
              id={app.id}
              label={app.label}
              // Any larger and the magnified icon covers its own tooltip
              icon={<AppIcon app={app.id} size={60} className="h-[70%] w-[70%]" />}
              mouseX={mouseX}
              isOpen={isOpen}
              onClick={() => handleAppClick(app.id)}
            />
          );
        })}
        {/* A minimized second window waits at the end, past a line, as on a Mac. */}
        {COMPANION_IDS.map((id) => {
          const isMinimized = state.openWindows.some((w) => w.id === id && w.minimized);
          return (
            <div
              key={id}
              data-window-animation-target={isMinimized ? undefined : id}
              data-window-target-priority="dock"
              className={isMinimized ? "flex items-end gap-2" : "-ml-2 h-14 w-0"}
            >
              {isMinimized && (
                <>
                  <span aria-hidden="true" className="mb-1.5 h-12 w-px bg-[rgba(255,255,255,0.35)]" />
                  <DockItem
                    id={id}
                    label={COMPANIONS[id].title}
                    icon={THUMBNAILS[id]}
                    mouseX={mouseX}
                    isOpen={false}
                    onClick={() => dispatch({ type: "restore", payload: { id } })}
                  />
                </>
              )}
            </div>
          );
        })}
      </nav>
    </div>
  );
}
