// ─── Shared App Metadata ──────────────────────────────────────────────────────
// Single source of truth for all portfolio apps.
// Pure metadata — no state, no hooks, no runtime window geometry beyond defaults.

export type AppId =
  | "home"
  | "projects"
  | "about"
  | "contact"
  | "cv"
  | "glass-atlas"
  | "weather"
  | "waypoint"
  | "pigeoncoop"
  | "buddy"
  | "bfr"
  | "cloo";

export interface AppSize {
  width: number;
  height: number;
}

export interface AppPosition {
  x: number;
  y: number;
}

export interface AppMetadata {
  id: AppId;
  route: "/" | "/projects" | "/about" | "/contact" | "/cv" | "/glass-atlas" | "/weather" | "/waypoint" | "/pigeoncoop" | "/buddy" | "/bfr" | "/cloo";
  /** Short label used in dock, desktop shortcuts, and window list */
  label: string;
  /** Full title shown in the window title bar */
  title: string;
  /** Icon identifier — used by Dock and DesktopShortcuts to select the SVG */
  icon: AppId;
  /** Default window dimensions when the app is first opened */
  defaultSize: AppSize;
  /** Fallback top-left position; runtime open paths center windows in the viewport */
  defaultPosition: AppPosition;
  /**
   * When explicitly false, this app is excluded from the Dock and shown only
   * in DesktopShortcuts. When omitted or true, the app appears in both.
   */
  showInDock?: boolean;
  /** Opens narrower on a narrow screen, so nothing at the right is cut off. */
  fitsWidth?: boolean;
}

export const APPS: AppMetadata[] = [
  {
    id: "home",
    route: "/",
    label: "Home",
    title: "Home — Aden Guo",
    icon: "home",
    defaultSize: { width: 900, height: 600 },
    defaultPosition: { x: 120, y: 60 },
  },
  {
    id: "projects",
    route: "/projects",
    label: "Projects",
    title: "Projects — Aden Guo",
    icon: "projects",
    defaultSize: { width: 900, height: 600 },
    defaultPosition: { x: 160, y: 80 },
  },
  {
    id: "about",
    route: "/about",
    label: "About",
    title: "About — Aden Guo",
    icon: "about",
    defaultSize: { width: 900, height: 600 },
    defaultPosition: { x: 200, y: 70 },
  },
  {
    id: "contact",
    route: "/contact",
    label: "Contact",
    title: "Contact — Aden Guo",
    icon: "contact",
    defaultSize: { width: 820, height: 560 },
    defaultPosition: { x: 240, y: 90 },
  },
  {
    id: "cv",
    route: "/cv",
    label: "CV",
    title: "CV — Aden Guo",
    icon: "cv",
    defaultSize: { width: 920, height: 640 },
    defaultPosition: { x: 180, y: 50 },
  },
  {
    id: "glass-atlas",
    route: "/glass-atlas",
    label: "Glass Atlas",
    title: "Glass Atlas — Aden Guo",
    icon: "glass-atlas",
    defaultSize: { width: 900, height: 600 },
    defaultPosition: { x: 160, y: 70 },
    showInDock: false,
  },
  {
    id: "weather",
    route: "/weather",
    label: "Weather & Wellness",
    title: "Weather & Wellness — Aden Guo",
    icon: "weather",
    defaultSize: { width: 900, height: 600 },
    defaultPosition: { x: 200, y: 90 },
    showInDock: false,
  },
  {
    id: "waypoint",
    route: "/waypoint",
    label: "Waypoint",
    title: "Waypoint — Aden Guo",
    icon: "waypoint",
    defaultSize: { width: 900, height: 600 },
    defaultPosition: { x: 240, y: 104 },
    showInDock: false,
    // Its phone button is at the right-hand end.
    fitsWidth: true,
  },
  {
    id: "pigeoncoop",
    route: "/pigeoncoop",
    label: "PigeonCoop",
    title: "PigeonCoop — Aden Guo",
    icon: "pigeoncoop",
    defaultSize: { width: 900, height: 600 },
    defaultPosition: { x: 200, y: 90 },
    showInDock: false,
  },
  {
    id: "buddy",
    route: "/buddy",
    label: "buddy",
    title: "buddy — Aden Guo",
    icon: "buddy",
    defaultSize: { width: 900, height: 600 },
    defaultPosition: { x: 200, y: 90 },
    showInDock: false,
  },
  {
    id: "bfr",
    route: "/bfr",
    label: "BFR",
    title: "BFR — Aden Guo",
    icon: "bfr",
    defaultSize: { width: 900, height: 600 },
    defaultPosition: { x: 220, y: 100 },
    showInDock: false,
  },
  {
    id: "cloo",
    route: "/cloo",
    label: "Cloo",
    title: "Cloo — Aden Guo",
    icon: "cloo",
    defaultSize: { width: 900, height: 600 },
    defaultPosition: { x: 220, y: 100 },
  },
];

// ─── Companion windows ────────────────────────────────────────────────────────
// A second window that belongs to an app and opens from inside it. It has its
// app's address, and no icon, project or place on the page of its own.

interface Companion {
  app: AppId;
  title: string;
  size: AppSize;
  /** The guide opens this window to point at this spot. */
  spot: string;
}

const COMPANION_LIST = {
  "waypoint-phone": {
    app: "waypoint",
    title: "Waypoint phone",
    // Fits a screen 900 high, and leaves room beside a 900 wide window at 1366.
    size: { width: 328, height: 756 },
    spot: "phone",
  },
} satisfies Record<string, Companion>;

export type CompanionId = keyof typeof COMPANION_LIST;
export type WindowId = AppId | CompanionId;

export const COMPANIONS: Readonly<Record<CompanionId, Companion>> = COMPANION_LIST;
export const COMPANION_IDS = Object.keys(COMPANIONS) as CompanionId[];

export const isCompanion = (id: WindowId): id is CompanionId => Object.hasOwn(COMPANIONS, id);

/** The app a window belongs to. */
export const getWindowApp = (id: WindowId): AppId => (isCompanion(id) ? COMPANIONS[id].app : id);
