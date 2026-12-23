"use client";

// ─── Asking for the phone ─────────────────────────────────────────────────────
// The button that opens Waypoint's phone is in one window and the phone is in
// another. This carries what to show between them, and which button to go back to.

import { useCallback, useSyncExternalStore } from "react";
import { useOpenCompanion } from "@/app/components/WindowManager/useOpenCompanion";
import { WAYPOINT_DEMO_URL, type ScreenId, type ThemeId } from "./waypointData";

/** Without a screen or theme, the phone keeps what it was showing. */
export interface PhoneRequest {
  id: number;
  screen?: ScreenId;
  theme?: ThemeId;
}

/** A phone on its side is wide enough for the desktop, but not for the drawn one. */
const SMALL_TOUCH_SCREEN = "(pointer: coarse) and (max-height: 500px)";

let request: PhoneRequest = { id: 0 };
let opener: HTMLElement | null = null;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const getRequest = () => request;

export const usePhoneRequest = () => useSyncExternalStore(subscribe, getRequest, getRequest);

/** Opens the demo at full size where a drawn phone would be too small to use. */
export function openInstead(): boolean {
  if (!WAYPOINT_DEMO_URL || !window.matchMedia(SMALL_TOUCH_SCREEN).matches) return false;
  window.open(WAYPOINT_DEMO_URL, "_blank", "noopener");
  return true;
}

export function useOpenPhone() {
  const openCompanion = useOpenCompanion();

  return useCallback(
    (from: HTMLElement, change: Omit<PhoneRequest, "id"> = {}) => {
      if (openInstead()) return;
      opener = from;
      request = { id: request.id + 1, ...change };
      listeners.forEach((listener) => listener());
      openCompanion("waypoint-phone");
    },
    [openCompanion]
  );
}

/** Puts the keyboard back where the phone was opened from. */
export function returnToOpener() {
  const home = document.querySelector('[data-app-window="waypoint"]');
  const target = opener?.isConnected
    ? opener
    : home?.querySelector<HTMLElement>("[data-frame-action]");
  target?.focus({ preventScroll: true });
}
