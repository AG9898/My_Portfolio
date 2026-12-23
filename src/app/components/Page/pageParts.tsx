"use client";

// ─── Page parts ───────────────────────────────────────────────────────────────
// What the opening and the sheets share: where they line up, and small controls.

import type { AppId } from "../appMetadata";
import { getApp } from "../Guide/guideRegistry";
import { useSiteNavigator } from "../View/SiteNavigator";

/** Runs the full width of the screen, with its contents clear of the list. */
export const BAND = 
  "px-5 md:px-10 lg:pl-[max(272px,calc((100vw-1520px)/2+272px))] lg:pr-[max(40px,calc((100vw-1520px)/2+40px))]";

/** The same, and clear of the guide's button on the other side. */
export const SHEET_BAND =
  "px-3 md:px-6 lg:pl-[max(272px,calc((100vw-1520px)/2+272px))] lg:pr-[max(112px,calc((100vw-1520px)/2+40px))]";

export const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-paper)]";

export const PAGE_BUTTON = `inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-[14px] font-medium ${FOCUS}`;

/** A quiet link inside a sheet. */
export const TEXT_LINK = `rounded-sm text-tint-ink underline decoration-from-font underline-offset-[3px] hover:decoration-2 ${FOCUS}`;

/** Leaves the page for the app's window, which holds everything the page folds. */
export function WindowLink({ app, section }: { app: AppId; section?: string }) {
  const { switchView } = useSiteNavigator();
  const { route } = getApp(app);

  return (
    <a
      href={route}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        switchView("desktop", { app, section });
      }}
      className={`hidden shrink-0 text-[14px] md:inline ${TEXT_LINK}`}
    >
      Open in its window
    </a>
  );
}
