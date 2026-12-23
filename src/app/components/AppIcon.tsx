// ─── AppIcon ──────────────────────────────────────────────────────────────────
// The one source for app icons: desktop, Dock, Get Info, and window contents.
// Each is a hand-written SVG in public/app-icons/: a simple layered symbol on a
// softly graded tile. See "App icons" in docs/styling.md.

import Image from "next/image";
import type { AppId } from "./appMetadata";

const APP_ICON_SRC: Record<AppId, string> = {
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
};

interface AppIconProps {
  app: AppId;
  /** Rendered size in CSS pixels, or the largest it will reach if CSS sizes it. */
  size: number;
  className?: string;
}

/** Decorative: always place it beside the app's name or inside a labelled control. */
export default function AppIcon({ app, size, className = "" }: AppIconProps) {
  return (
    <Image
      src={APP_ICON_SRC[app]}
      alt=""
      width={size}
      height={size}
      unoptimized
      draggable={false}
      className={`shrink-0 ${className}`}
    />
  );
}
