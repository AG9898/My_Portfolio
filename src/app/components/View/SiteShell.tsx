"use client";

// ─── SiteShell ────────────────────────────────────────────────────────────────
// Everything both views share, and whichever view is showing. The server sends
// both, so the page can be read without scripts; after hydration only one stays
// mounted. The wallpaper and the guide sit outside the views and outlive a
// switch.

import { DesktopProvider } from "../Desktop/DesktopProvider";
import DesktopMenuLayer from "../Desktop/DesktopMenuLayer";
import DesktopShortcuts from "../Desktop/DesktopShortcuts";
import DesktopSurface from "../Desktop/DesktopSurface";
import StartupSequence from "../Desktop/StartupSequence";
import Wallpaper from "../Desktop/Wallpaper";
import { WallpaperProvider } from "../Desktop/WallpaperProvider";
import Dock from "../Dock/Dock";
import GuidePane from "../Guide/GuidePane";
import { GuideProvider } from "../Guide/GuideProvider";
import MenuBar from "../MenuBar/MenuBar";
import PageView from "../Page/PageView";
import { WindowManagerProvider } from "../WindowManager/WindowManagerProvider";
import { WindowRenderer } from "../WindowManager/WindowRenderer";
import { SiteNavigatorProvider } from "./SiteNavigator";
import { useView } from "./viewState";

function Desktop() {
  return (
    <DesktopProvider>
      <div data-desktop-shell="true">
        <div id="desktop-root" className="fixed inset-0 overflow-hidden" aria-label="Desktop">
          {/* Empty-desktop interaction layer — marquee select + context menu */}
          <div data-desktop-layer="surface">
            <DesktopSurface />
          </div>

          {/* Menu bar — 28px pinned to top, z-50 */}
          <div data-desktop-layer="menubar">
            <MenuBar />
          </div>

          {/* Desktop shortcut icons — left sidebar column, clears menu bar */}
          <div data-desktop-layer="shortcuts">
            <DesktopShortcuts />
          </div>

          {/* App windows — each window renders its own content independently */}
          <div
            data-desktop-layer="windows"
            className="pointer-events-none absolute inset-0 z-20"
          >
            <WindowRenderer />
          </div>

          {/* Dock — pinned to bottom, z-40 */}
          <div data-desktop-layer="dock">
            <Dock />
          </div>
        </div>

        {/* These two cover the guide, which sits above the desktop root. */}
        <div data-desktop-layer="boot">
          <StartupSequence />
        </div>
        <DesktopMenuLayer />
      </div>
    </DesktopProvider>
  );
}

function Views() {
  const view = useView();

  return (
    <>
      {view !== "desktop" && <PageView />}
      {view !== "page" && <Desktop />}
      <GuidePane />
    </>
  );
}

export default function SiteShell() {
  return (
    <WindowManagerProvider>
      <SiteNavigatorProvider>
        <GuideProvider>
          <WallpaperProvider>
            <div className="fixed inset-0 bg-desktop" data-desktop-layer="wallpaper">
              <Wallpaper />
            </div>
            <Views />
          </WallpaperProvider>
        </GuideProvider>
      </SiteNavigatorProvider>
    </WindowManagerProvider>
  );
}
