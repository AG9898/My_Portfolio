"use client";

// Waypoint: the account beside the app itself, running in a phone.

import { Facts, Point, StackList } from "@/app/components/WindowContent/parts";
import ThemeRow from "@/app/waypoint/ThemeRow";
import WaypointPhone from "@/app/waypoint/WaypointPhone";
import {
  WAYPOINT_BUILT_LEAD,
  WAYPOINT_DETAILS,
  WAYPOINT_FOCUS,
  WAYPOINT_IDEAS,
  WAYPOINT_LEAD,
  WAYPOINT_NOTES,
  WAYPOINT_PARTS,
  WAYPOINT_PRIVACY,
  WAYPOINT_REASON,
  WAYPOINT_STACK,
  WAYPOINT_THEMES_LEAD,
} from "@/app/waypoint/waypointData";
import { Account, FoldPart, Prose, Sheet, SheetFold } from "../Sheet";

export default function WaypointSection() {
  return (
    <Sheet
      app="waypoint"
      title="Waypoint"
      folds={
        <>
          <SheetFold app="waypoint" section="design" title="The four themes, side by side">
            <p className="max-w-[62ch]">{WAYPOINT_THEMES_LEAD}</p>
            <ThemeRow />
            {WAYPOINT_DETAILS.map((detail) => (
              <FoldPart key={detail.title} title={detail.title}>
                <p>{detail.detail}</p>
              </FoldPart>
            ))}
          </SheetFold>
          <SheetFold app="waypoint" section="features" title="What's in the app">
            <div className="max-w-[760px]">
              <Facts items={WAYPOINT_PARTS} />
            </div>
          </SheetFold>
          <SheetFold app="waypoint" section="stack" title="How it's built">
            <p className="max-w-[62ch]">{WAYPOINT_BUILT_LEAD}</p>
            {WAYPOINT_NOTES.map((note) => (
              <FoldPart key={note.title} title={note.title}>
                <p>{note.detail}</p>
              </FoldPart>
            ))}
            <FoldPart title="Built with">
              <StackList groups={WAYPOINT_STACK} />
            </FoldPart>
          </SheetFold>
        </>
      }
    >
      {/* On a phone the demo follows the opening paragraphs. */}
      <div className="grid gap-x-10 gap-y-6 md:grid-cols-[minmax(0,1fr)_250px] md:grid-rows-[auto_1fr] xl:grid-cols-[minmax(0,1fr)_auto] xl:gap-x-12">
        <Account app="waypoint">
          <p>{WAYPOINT_LEAD}</p>
          <p>{WAYPOINT_REASON}</p>
        </Account>
        <div className="md:col-start-2 md:row-span-2 md:row-start-1">
          <WaypointPhone layout="sheet" />
        </div>
        <div className="min-w-0 md:-mt-2.5">
          <Prose>
            <p>{WAYPOINT_FOCUS}</p>
            {WAYPOINT_IDEAS.map((idea) => (
              <Point key={idea.title} {...idea} />
            ))}
            <p>{WAYPOINT_PRIVACY}</p>
          </Prose>
        </div>
      </div>
    </Sheet>
  );
}
