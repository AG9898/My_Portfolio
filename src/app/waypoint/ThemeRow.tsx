// One screen in all four themes, and what each theme is taken from.

import Image from "next/image";
import { WAYPOINT_SCREENS, WAYPOINT_THEMES, getStillSrc, type ThemeId } from "./waypointData";

export default function ThemeRow({
  onOpen,
}: {
  /** Shows a theme on the phone. Without it the pictures are only pictures. */
  onOpen?: (from: HTMLElement, theme: ThemeId) => void;
}) {
  return (
    <ul
      data-guide-spot="themes"
      className="grid max-w-[860px] grid-cols-2 gap-x-4 gap-y-6 win-md:grid-cols-4"
    >
      {WAYPOINT_THEMES.map((theme) => {
        const picture = (
          <Image
            src={getStillSrc("today", theme.id)}
            alt={`${WAYPOINT_SCREENS[0].label} in the ${theme.label} theme`}
            width={786}
            height={1704}
            unoptimized
            className="block h-auto w-full rounded-[13%/6%] ring-1 ring-rule"
          />
        );
        return (
          <li key={theme.id} className="text-[13px] leading-[1.5]">
            {onOpen ? (
              <button
                type="button"
                onClick={(event) => onOpen(event.currentTarget, theme.id)}
                className="group block w-full rounded-[13%/6%] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
              >
                {picture}
                <span className="mt-2.5 block font-semibold text-tint-ink underline decoration-from-font underline-offset-[3px] group-hover:decoration-2">
                  {theme.label}
                  <span className="sr-only">, on the phone</span>
                </span>
              </button>
            ) : (
              <>
                {picture}
                <p className="mt-2.5 font-semibold">{theme.label}</p>
              </>
            )}
            <p className="text-ink-soft">{theme.origin}</p>
          </li>
        );
      })}
    </ul>
  );
}
