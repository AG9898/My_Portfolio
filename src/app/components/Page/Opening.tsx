"use client";

// The top of the page: the name, a short introduction, and the desktop itself.
// The windows are the real ones' contents on the shared wallpaper, sinking
// behind the sheet that holds the rest of the page.

import type { ReactNode } from "react";
import resume from "@/data/resume";
import { INTRO } from "@/app/homeData";
import { PROJECTS } from "@/app/projects/projectsData";
import InvocationsChart from "@/app/bfr/InvocationsChart";
import PetSprite from "@/app/buddy/PetSprite";
import SessionReplay from "@/app/pigeoncoop/SessionReplay";
import LabClocks from "@/app/weather/LabClocks";
import AppIcon from "../AppIcon";
import type { AppId } from "../appMetadata";
import { useWallpaper } from "../Desktop/WallpaperProvider";
import { getApp } from "../Guide/guideRegistry";
import { BAND, PAGE_BUTTON } from "./pageParts";
import { placeProps } from "./pagePlaces";
import { PlaceLink } from "./SectionList";

/** Not reachable by Tab or a click, and skipped by screen readers. */
const INERT = { inert: "" } as Record<string, string>;

/** A picture of a window. A click goes to its section; keyboards have the list. */
function PeekWindow({
  app,
  className,
  children,
}: {
  app: AppId;
  className: string;
  children: ReactNode;
}) {
  return (
    <div
      data-app-tint={app}
      className={`absolute overflow-hidden rounded-xl bg-paper text-[14px] text-ink shadow-[0_24px_70px_rgba(0,0,0,0.45)] ring-1 ring-rule ${className}`}
    >
      <div className="relative flex h-10 items-center justify-center border-b border-rule bg-bar text-[13px]">
        <span className="absolute left-3.5 flex gap-2">
          <span className="h-3 w-3 rounded-full bg-traffic-red" />
          <span className="h-3 w-3 rounded-full bg-traffic-yellow" />
          <span className="h-3 w-3 rounded-full bg-traffic-green" />
        </span>
        {getApp(app).label}
      </div>
      <div {...INERT} className="win-container p-4">
        {children}
      </div>
      <PlaceLink app={app} tabIndex={-1} className="pointer-events-auto absolute inset-0" />
    </div>
  );
}

const BUTTON = `${PAGE_BUTTON} h-11 px-5 text-[15px]`;

export default function Opening() {
  const { isDefault } = useWallpaper();

  return (
    <section
      {...placeProps("home")}
      data-page-app="home"
      aria-label="Introduction"
      className={`relative -mt-11 overflow-hidden pt-11 focus:outline-none ${BAND}`}
    >
      <div
        className="page-veil absolute inset-0"
        data-even={isDefault ? undefined : ""}
        aria-hidden="true"
      />

      <div className="relative flex min-h-[calc(100svh-44px)] flex-col [container-type:inline-size]">
        <h1 className="mt-10 max-md:[@media(max-height:780px)]:mt-6 whitespace-nowrap text-[20.5cqi] font-bold leading-[0.86] tracking-[-0.055em] md:mt-12 lg:text-[min(20.5cqi,30vh)]">
          {resume.basics.name}
        </h1>

        <div className="relative z-10 mt-8 max-w-[31rem] max-md:[@media(max-height:780px)]:mt-5 md:mt-10">
          <p className="text-pretty text-[21px] font-medium leading-[1.35] tracking-[-0.01em] md:text-[25px]">
            {INTRO.what}
          </p>
          <p className="mt-4 text-pretty text-[16px] leading-[1.5] md:text-[17px]">{INTRO.now}</p>
          <div className="mt-7 flex flex-wrap gap-3 max-md:[@media(max-height:780px)]:mt-5">
            <PlaceLink app="cv" className={`${BUTTON} bg-ink text-paper hover:opacity-90`}>
              CV
            </PlaceLink>
            <PlaceLink
              app="contact"
              className={`${BUTTON} border border-ink-soft text-ink hover:bg-[var(--color-control-hover)]`}
            >
              Contact
            </PlaceLink>
          </div>
        </div>

        {/* A phone has a home screen, not a desktop. */}
        <ul className="mb-16 mt-12 grid grid-cols-3 gap-x-2 gap-y-6 max-md:[@media(max-height:780px)]:mt-6 max-md:[@media(max-height:780px)]:gap-y-3 md:hidden">
          {PROJECTS.map(({ app, name }) => (
            <li key={app}>
              <PlaceLink
                app={app}
                className="flex flex-col items-center gap-2 rounded-xl py-1 text-center text-[13px] font-medium leading-[1.25] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <AppIcon app={app} size={68} className="drop-shadow-[0_4px_8px_rgba(0,0,0,0.3)]" />
                {name}
              </PlaceLink>
            </li>
          ))}
        </ul>

        {/* Beside the words when there is room for both, and under them when not. */}
        <div
          className="pointer-events-none relative mt-16 hidden h-[420px] shrink-0 md:mt-auto md:block md:pt-16 xl:absolute xl:inset-y-0 xl:left-[34rem] xl:right-0 xl:mt-0 xl:h-auto xl:pt-0"
          aria-hidden="true"
        >
          <PeekWindow
            app="pigeoncoop"
            className="left-[34%] top-16 w-[560px] xl:left-[136px] xl:top-[44%]"
          >
            <SessionReplay />
          </PeekWindow>
          <PeekWindow
            app="weather"
            className="bottom-[-46px] left-[-248px] hidden w-[460px] xl:[@media(min-height:840px)]:block"
          >
            <LabClocks />
          </PeekWindow>
          {/* Narrower laptops: ends where the assistant's button begins. */}
          <div className="absolute left-0 top-44 w-[min(560px,100%)] xl:top-[58%] xl:max-[1439px]:w-[calc(100%-56px)]">
            <div className="absolute -top-[98px] left-8">
              <PetSprite state="idle" scale={0.5} />
            </div>
            <PeekWindow app="bfr" className="inset-x-0 top-0">
              <InvocationsChart />
            </PeekWindow>
          </div>
        </div>
      </div>
    </section>
  );
}
