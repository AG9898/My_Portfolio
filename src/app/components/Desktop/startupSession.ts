// Whether the boot sequence has already played in this tab.

const STARTUP_SESSION_KEY = "portfolio-startup-complete";

export function isStartupComplete() {
  try {
    return window.sessionStorage.getItem(STARTUP_SESSION_KEY) === "true";
  } catch {
    return false;
  }
}

export function completeStartup() {
  try {
    window.sessionStorage.setItem(STARTUP_SESSION_KEY, "true");
  } catch {
    // Storage can be unavailable in private or locked-down browser contexts.
  }
}
