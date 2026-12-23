"use client";

import { useCallback } from "react";
import type { AppId } from "../appMetadata";
import { scrollToPlace } from "../Page/pageScroll";
import { useSiteNavigator } from "../View/SiteNavigator";
import { getView } from "../View/viewState";

/** Opens an app from inside another's content: its window, or its part of the page. */
export function useOpenApp() {
  const { openWindow } = useSiteNavigator();

  return useCallback(
    (app: AppId) => {
      if (getView() === "page") scrollToPlace({ app }, { focus: true });
      else openWindow({ app });
    },
    [openWindow]
  );
}
