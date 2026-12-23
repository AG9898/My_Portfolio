"use client";

import { useSiteNavigator } from "./SiteNavigator";
import { useView, type View } from "./viewState";

const VIEWS: { id: View; label: string }[] = [
  { id: "desktop", label: "Desktop" },
  { id: "page", label: "Page" },
];

/** The same control in the desktop's menu bar and in the page's own bar. */
export default function ViewSwitch({ size }: { size: "menubar" | "page" }) {
  const view = useView();
  const { switchView } = useSiteNavigator();
  const isSmall = size === "menubar";

  return (
    <div
      role="group"
      aria-label="View"
      data-needs-scripts
      className={`flex shrink-0 rounded-md bg-[var(--color-control-hover)] ${isSmall ? "p-px" : "p-0.5"}`}
    >
      {VIEWS.map(({ id, label }) => {
        // While hydrating, each bar marks the view it belongs to.
        const isCurrent = (view ?? (isSmall ? "desktop" : "page")) === id;
        return (
          <button
            key={id}
            type="button"
            aria-pressed={isCurrent}
            onClick={() => switchView(id)}
            className={`rounded-[5px] text-label-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              isSmall ? "h-[18px] px-2 text-[11.5px] leading-none" : "h-7 px-3 text-[13px]"
            } ${
              isCurrent
                ? "bg-paper font-medium shadow-[0_1px_2px_rgba(0,0,0,0.25)]"
                : "hover:bg-[var(--color-control-hover)]"
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
