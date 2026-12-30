// ─── AppIcon ──────────────────────────────────────────────────────────────────
// The one source for app icons: desktop, Dock, Get Info, and window contents.
// Also for the two views on the entrance, which are not apps.
// Each is a hand-written SVG in public/app-icons/: a simple layered symbol on a
// softly graded tile. See "App icons" in docs/styling.md.

import Image from "next/image";
import type { AppId } from "./appMetadata";

type IconId = AppId | "desktop" | "page";

const APP_ICON_SRC: Record<IconId, string> = {
  home: "/app-icons/home.svg",
  projects: "/app-icons/projects.svg",
  about: "/app-icons/about.svg",
  contact: "/app-icons/contact.svg",
  cv: "/app-icons/cv.svg",
  "glass-atlas": "/app-icons/glass-atlas.svg",
  weather: "/app-icons/weather.svg",
  waypoint: "/app-icons/waypoint.svg",
  pigeoncoop: "/app-icons/pigeoncoop.svg",
  buddy: "/app-icons/buddy.svg",
  bfr: "/app-icons/bfr.svg",
  cloo: "/app-icons/cloo.svg",
  desktop: "/app-icons/desktop.svg",
  page: "/app-icons/page.svg",
};

interface AppIconProps {
  app: IconId;
  /** Rendered size in CSS pixels, or the largest it will reach if CSS sizes it. */
  size: number;
  /** For what is on screen first. The others load as they come into view. */
  isFirst?: boolean;
  className?: string;
}

/** Decorative: always place it beside the app's name or inside a labelled control. */
export default function AppIcon({ app, size, isFirst, className = "" }: AppIconProps) {
  return (
    <Image
      src={APP_ICON_SRC[app]}
      alt=""
      width={size}
      height={size}
      unoptimized
      loading={isFirst ? "eager" : "lazy"}
      draggable={false}
      className={`shrink-0 ${className}`}
    />
  );
}
