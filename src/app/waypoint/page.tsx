"use client";

import { useState } from "react";
import Image from "next/image";
import { useWindowSection } from "@/app/components/View/SiteNavigator";
import { AppFrame } from "@/app/components/WindowContent/AppFrame";
import {
  AppHeader,
  Body,
  Facts,
  PageTitle,
  Point,
  Section,
  StackList,
  TextButton,
} from "@/app/components/WindowContent/parts";
import PhoneBody from "./PhoneBody";
import ThemeRow from "./ThemeRow";
import { useOpenPhone } from "./phoneRequest";
import {
  WAYPOINT_BUILT_LEAD,
  WAYPOINT_DETAILS,
  WAYPOINT_FOCUS,
  WAYPOINT_IDEAS,
  WAYPOINT_LEAD,
  WAYPOINT_NOTES,
  WAYPOINT_PARTS,
  WAYPOINT_PHONE_LABEL,
  WAYPOINT_PRIVACY,
  WAYPOINT_REASON,
  WAYPOINT_SCREENS,
  WAYPOINT_SECTIONS,
  WAYPOINT_STACK,
  WAYPOINT_THEMES_LEAD,
  getStillSrc,
  type WaypointSection,
} from "./waypointData";

export default function Waypoint() {
  const [active, setActive] = useState<WaypointSection>("overview");
  useWindowSection("waypoint", active, (section) => setActive(section as WaypointSection));
  const openPhone = useOpenPhone();

  return (
    <AppFrame
      app="waypoint"
      label="Waypoint"
      sections={WAYPOINT_SECTIONS}
      active={active}
      onSelect={setActive}
      action={{
        label: WAYPOINT_PHONE_LABEL,
        onClick: (event) => openPhone(event.currentTarget),
      }}
    >
      {active === "overview" && (
        <>
          <AppHeader app="waypoint" title="Waypoint" lead={WAYPOINT_LEAD} />
          <Body>
            <Section title="Why I made it">
              <p>{WAYPOINT_REASON}</p>
            </Section>
            <Section title="The design">
              <div className="gap-8 space-y-5 win-md:flex win-md:space-y-0">
                <div className="space-y-3">
                  <p>{WAYPOINT_FOCUS}</p>
                  {WAYPOINT_IDEAS.map((idea) => (
                    <Point key={idea.title} {...idea} />
                  ))}
                  <TextButton onClick={() => setActive("design")}>See the four themes</TextButton>
                </div>
                <button
                  type="button"
                  onClick={(event) => openPhone(event.currentTarget)}
                  className="group mx-auto block w-[200px] shrink-0 self-start rounded-[28px] text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-paper win-md:mx-0"
                >
                  <PhoneBody className="w-full drop-shadow-[0_10px_16px_rgba(0,0,0,0.25)]">
                    <Image
                      src={getStillSrc("today", "daylight")}
                      alt={WAYPOINT_SCREENS[0].alt}
                      width={786}
                      height={1704}
                      unoptimized
                      draggable={false}
                      className="absolute inset-0 h-full w-full"
                    />
                  </PhoneBody>
                  <span className="mt-3 block font-medium text-tint-ink underline decoration-from-font underline-offset-[3px] group-hover:decoration-2">
                    {WAYPOINT_PHONE_LABEL}
                  </span>
                </button>
              </div>
            </Section>
            <Section title="The demo">
              <p>{WAYPOINT_PRIVACY}</p>
            </Section>
          </Body>
        </>
      )}

      {active === "features" && (
        <>
          <PageTitle title="What's in it" />
          <Body>
            <div className="py-6">
              <Facts items={WAYPOINT_PARTS} />
            </div>
          </Body>
        </>
      )}

      {active === "design" && (
        <>
          <PageTitle title="Four themes" lead={WAYPOINT_THEMES_LEAD} />
          <Body>
            <div className="py-6">
              <ThemeRow onOpen={(from, theme) => openPhone(from, { theme })} />
            </div>
            <Section title="Details">
              {WAYPOINT_DETAILS.map((detail) => (
                <Point key={detail.title} title={`${detail.title}.`} detail={detail.detail} />
              ))}
            </Section>
          </Body>
        </>
      )}

      {active === "stack" && (
        <>
          <PageTitle title="How it's built" lead={WAYPOINT_BUILT_LEAD} />
          <Body>
            <Section title="Decisions">
              {WAYPOINT_NOTES.map((note) => (
                <Point key={note.title} title={`${note.title}.`} detail={note.detail} />
              ))}
            </Section>
            <Section title="Built with">
              <StackList groups={WAYPOINT_STACK} />
            </Section>
          </Body>
        </>
      )}
    </AppFrame>
  );
}
