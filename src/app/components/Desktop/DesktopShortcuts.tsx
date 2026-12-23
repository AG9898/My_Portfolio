"use client";

// ─── Desktop Shortcuts Sidebar ────────────────────────────────────────────────
// Left-column sidebar of file-type shortcut icons, PostHog-style.
// Positioned 16px from left, 48px from top (clears menu bar).
// Each icon fills a 56×56px slot; labels are 11px system font below,
// white in both themes as on macOS, because they sit on the wallpaper.
//
// Interaction:
//   Single click → selected state (blue highlight + label pill)
//   Double click → open app window (wired in V1_007B; noop stub here)
//   Click empty desktop → deselects (handled in Desktop.tsx)
//
// Shared appMetadata (APPS) is the single source of truth for labels/routes.

import AppIcon from "../AppIcon";
import { APPS, type AppId } from "../appMetadata";
import { useWindowManager } from "../WindowManager/WindowManagerProvider";
import { getOpeningGeometry } from "../WindowManager/windowGeometry";
import { useDesktop } from "./DesktopProvider";

// ─── Icon labels — file-system metaphors matching macos-redesign.md ───────────
export const ICON_LABELS: Partial<Record<AppId, string>> = {
  home:           "Home",
  projects:       "projects/",
  about:          "about_me.txt",
  contact:        "contact.msg",
  cv:             "aden_guo_cv.pdf",
  "glass-atlas":  "glass_atlas/",
  weather:        "weather.dash",
  waypoint:       "waypoint.trip",
  pigeoncoop:     "pigeoncoop.app",
  buddy:          "buddy.cli",
  bfr:            "bfr.game",
};

// ─── Shortcut icon ────────────────────────────────────────────────────────────

/** The app icon in its 56px slot. Get Info shows the same one. */
export function ShortcutFileIcon({ appId }: { appId: AppId }) {
  return (
    <span className="flex h-14 w-14 items-center justify-center" aria-hidden="true">
      <AppIcon
        app={appId}
        size={50}
        className="drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)]"
      />
    </span>
  );
}

// ─── Single shortcut icon item ────────────────────────────────────────────────

interface DesktopShortcutItemProps {
  appId: AppId;
  label: string;
  selected: boolean;
  onSelect: () => void;
  onOpen: () => void;
  onContextMenu: (e: React.MouseEvent) => void;
}

function DesktopShortcutItem({
  appId,
  label,
  selected,
  onSelect,
  onOpen,
  onContextMenu,
}: DesktopShortcutItemProps) {
  return (
    <button
      data-window-animation-target={appId}
      data-window-target-priority="desktop"
      data-desktop-icon
      data-app-id={appId}
      className="flex flex-col items-center w-[88px] py-1.5 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      style={{
        background: selected ? "rgba(10,132,255,0.28)" : "transparent",
        border: selected
          ? "1px solid rgba(10,132,255,0.55)"
          : "1px solid transparent",
      }}
      onClick={onSelect}
      onDoubleClick={onOpen}
      onContextMenu={onContextMenu}
      aria-label={label}
      aria-pressed={selected}
    >
      <ShortcutFileIcon appId={appId} />
      <span
        className="mt-1.5 text-[11px] leading-tight px-1 rounded max-w-full truncate text-white"
        style={{
          background: selected ? "rgba(10,132,255,0.95)" : "transparent",
          textShadow: selected ? "none" : "0 0 3px rgba(0,0,0,0.6), 0 1px 2px rgba(0,0,0,0.75)",
        }}
      >
        {label}
      </span>
    </button>
  );
}

// ─── DesktopShortcuts — the full sidebar column ───────────────────────────────

export default function DesktopShortcuts() {
  const { dispatch } = useWindowManager();
  const {
    isSelected,
    selectOnly,
    clearSelection,
    openMenu,
    openInfo,
  } = useDesktop();

  function handleOpen(id: AppId) {
    const app = APPS.find((a) => a.id === id);
    if (!app) return;
    const { x, y, ...defaultSize } = getOpeningGeometry(app);
    dispatch({
      type: "open",
      payload: {
        id: app.id,
        route: app.route,
        defaultSize,
        defaultPosition: { x, y },
      },
    });
  }

  function handleContextMenu(e: React.MouseEvent, id: AppId) {
    e.preventDefault();
    e.stopPropagation();
    selectOnly(id);
    openMenu({
      x: e.clientX,
      y: e.clientY,
      items: [
        { type: "item", label: "Open", onSelect: () => handleOpen(id) },
        { type: "separator" },
        { type: "item", label: "Get Info", onSelect: () => openInfo(id) },
      ],
    });
  }

  return (
    <div
      className="absolute z-10 flex flex-col gap-3"
      style={{ left: 16, top: 48 }}
      aria-label="Desktop shortcuts"
      // Deselect when clicking empty area within the sidebar container
      onClick={(e) => {
        if (e.target === e.currentTarget) clearSelection();
      }}
    >
      {APPS.filter((app) => app.showInDock === false).map((app) => (
        <DesktopShortcutItem
          key={app.id}
          appId={app.id}
          label={ICON_LABELS[app.id] ?? app.label}
          selected={isSelected(app.id)}
          onSelect={() => selectOnly(app.id)}
          onOpen={() => handleOpen(app.id)}
          onContextMenu={(e) => handleContextMenu(e, app.id)}
        />
      ))}
    </div>
  );
}
