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
import { useEffect, useRef, type ReactNode } from "react";
import AppIcon from "../AppIcon";
import PhoneThumbnail from "@/app/waypoint/PhoneThumbnail";
import {
  APPS,
  COMPANIONS,
  isCompanion,
  type AppId,
  type CompanionId,
  type WindowId,
} from "../appMetadata";
import { getApp } from "../Guide/guideRegistry";
import { useWindowManager } from "../WindowManager/WindowManagerProvider";
import {
  DOCK_ITEM_SPACE,
  getCenteredWindowPositionForViewport,
} from "../WindowManager/windowGeometry";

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

const DOCK_APPS = APPS.filter((app) => app.showInDock !== false);
/** Its padding and border, and the line before the minimized windows with its gap. */
const DOCK_EDGES = 26;
const DOCK_LINE_SPACE = 9;

/** What stands in the Dock for a companion window while it is minimized. */
const THUMBNAILS: Record<CompanionId, ReactNode> = {
  "waypoint-phone": <PhoneThumbnail />,
};

/** A minimized window of an app that has no icon of its own in the Dock. */
function WindowThumbnail({ app }: { app: AppId }) {
  return (
    <span className="flex aspect-[4/3] w-[80%] flex-col overflow-hidden rounded-[10%/13%] border border-glass-edge bg-paper">
      <span className="flex h-[18%] shrink-0 items-center gap-[4%] border-b border-rule bg-paper-raised px-[6%]">
        {["bg-traffic-red", "bg-traffic-yellow", "bg-traffic-green"].map((color) => (
          <span key={color} className={`aspect-square h-[42%] rounded-full ${color}`} />
        ))}
      </span>
      <span className="flex min-h-0 flex-1 items-center justify-center">
        <AppIcon app={app} size={40} className="h-[76%] w-auto" />
      </span>
    </span>
  );
}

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
      className="relative flex min-w-0 flex-col items-center"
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

  // A minimized window waits at the end, past a line, as on a Mac. One whose app
  // has an icon here already comes back through that.
  const waiting = state.openWindows
    .filter((w) => w.minimized && !DOCK_APPS.some((app) => app.id === w.id))
    .map((w) => w.id);
  // The one that was minimized last is the last.
  const order = useRef<WindowId[]>([]);
  order.current = [
    ...order.current.filter((id) => waiting.includes(id)),
    ...waiting.filter((id) => !order.current.includes(id)),
  ];

  // The guide's pane moves above a Dock that would run into it (globals.css).
  const width =
    DOCK_EDGES +
    (DOCK_APPS.length + waiting.length) * DOCK_ITEM_SPACE -
    (DOCK_ITEM_SPACE - DOCK_BASE_SIZE) +
    (waiting.length > 0 ? DOCK_LINE_SPACE : 0);
  useEffect(() => {
    document.documentElement.style.setProperty("--dock-width", `${width}px`);
  }, [width]);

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
        className="glass-dock pointer-events-auto flex min-w-0 items-end gap-2 px-3 pt-2 pb-2 rounded-[22px]"
        style={{
          border: "1px solid rgba(255,255,255,0.22)",
          boxShadow:
            "inset 0 1px 0 rgba(255,255,255,0.35), inset 0 -1px 0 rgba(0,0,0,0.2), 0 30px 80px rgba(0,0,0,0.5)",
        }}
        aria-label="App shortcuts"
        onMouseMove={(event) => mouseX.set(event.clientX)}
        onMouseLeave={() => mouseX.set(Number.POSITIVE_INFINITY)}
      >
        {DOCK_APPS.map((app) => {
          const isOpen = state.openWindows.some((window) => window.id === app.id);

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
        {waiting.length > 0 && (
          <span aria-hidden="true" className="mb-1.5 h-12 w-px shrink-0 bg-[rgba(255,255,255,0.35)]" />
        )}
        {order.current.map((id) => (
          <DockItem
            key={id}
            id={id}
            label={isCompanion(id) ? COMPANIONS[id].title : getApp(id).label}
            icon={isCompanion(id) ? THUMBNAILS[id] : <WindowThumbnail app={id} />}
            mouseX={mouseX}
            isOpen={false}
            onClick={() =>
              isCompanion(id)
                ? dispatch({ type: "restore", payload: { id } })
                : handleAppClick(id)
            }
          />
        ))}
        {/* Where a window goes that is about to join them. */}
        <span
          aria-hidden="true"
          data-window-animation-target="end"
          data-window-target-priority="dock"
          className="-ml-2 h-14 w-0"
        />
      </nav>
    </div>
  );
}
