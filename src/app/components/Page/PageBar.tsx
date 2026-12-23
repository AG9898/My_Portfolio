"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import Image from "next/image";
import { useEffect, useState } from "react";
import resume from "@/data/resume";
import { PORTFOLIO_LOGO_DARK_SRC } from "../logoAssets";
import ViewSwitch from "../View/ViewSwitch";
import { ContentsMenu, PlaceLink } from "./SectionList";
import type { AppId } from "../appMetadata";

/** The desktop's menu bar, with room for a thumb. */
export default function PageBar({ active }: { active: AppId }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  // The server cannot know the saved theme, so match its markup until mounted.
  const isLight = mounted && resolvedTheme === "light";

  useEffect(() => setMounted(true), []);

  return (
    <header className="glass-menubar sticky top-0 z-40 flex h-11 items-center gap-2 border-b border-glass-edge px-4 text-label-primary md:px-5">
      <PlaceLink
        app="home"
        className="-ml-1 flex h-11 items-center md:h-8 gap-2.5 rounded-md px-1 text-[14px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <Image src={PORTFOLIO_LOGO_DARK_SRC} alt="" width={24} height={24} className="rounded-[5px]" />
        {resume.basics.name}
      </PlaceLink>

      <div className="ml-auto flex items-center gap-2 md:gap-3">
        <ContentsMenu active={active} />
        <div className="hidden md:block">
          <ViewSwitch size="page" />
        </div>
        <button
          type="button"
          data-needs-scripts
          disabled={!mounted}
          onClick={() => setTheme(isLight ? "dark" : "light")}
          aria-label={isLight ? "Switch to dark mode" : "Switch to light mode"}
          className="-mr-2 flex h-11 w-11 items-center justify-center rounded-md hover:bg-[var(--color-control-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent md:h-8 md:w-8"
        >
          {isLight ? (
            <Moon className="h-[17px] w-[17px]" aria-hidden="true" />
          ) : (
            <Sun className="h-[17px] w-[17px]" aria-hidden="true" />
          )}
        </button>
      </div>
    </header>
  );
}
