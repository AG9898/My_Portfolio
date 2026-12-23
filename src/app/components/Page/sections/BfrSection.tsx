"use client";

// BFR: the account of running a live game alone, and what has been changed since
// launch, with the gameplay video beside it. The services and the model of the
// server's check are in the fold about how it's built.

import {
  DisclosureGroup,
  Disclosure,
  Facts,
  Note,
  StackList,
} from "@/app/components/WindowContent/parts";
import ActivityChart from "@/app/bfr/ActivityChart";
import ChangeList, { MainChanges } from "@/app/bfr/ChangeList";
import GameplayVideo from "@/app/bfr/GameplayVideo";
import HostingUsage from "@/app/bfr/HostingUsage";
import InvocationsChart from "@/app/bfr/InvocationsChart";
import ReplayDemo from "@/app/bfr/ReplayDemo";
import ServicesDiagram from "@/app/bfr/ServicesDiagram";
import {
  BFR_ACTIVITY_NOTE,
  BFR_ACTIVITY_TITLE,
  BFR_ARCHITECTURE_NOTES,
  BFR_BATTLE,
  BFR_BUILD_FACTS,
  BFR_DISCLAIMER,
  BFR_GAME,
  BFR_GAMEPLAY_VOLUME,
  BFR_HOSTING,
  BFR_LAUNCHED,
  BFR_LEAD,
  BFR_LESSON,
  BFR_LINKS,
  BFR_LOG,
  BFR_RELEASES,
  BFR_RELEASING,
  BFR_REPLAY,
  BFR_RUNNING,
  BFR_SCALING_RESULTS,
  BFR_SCALING_SUMMARY,
  BFR_SERVICES,
  BFR_SNAPSHOT_NOTE,
  BFR_STACK_GROUPS,
  BFR_STATS,
  BFR_TITLE,
  BFR_TOTALS_NOTE,
  BFR_TO_DATE_FACTS,
} from "@/app/bfr/bfrData";
import { placeProps } from "../pagePlaces";
import {
  Account,
  FactLink,
  FoldPart,
  Prose,
  Sheet,
  SheetFactRow,
  SheetFacts,
  SheetFold,
} from "../Sheet";

const LATEST = BFR_LOG[BFR_LOG.length - 1];

const FACTS = [
  ...BFR_TO_DATE_FACTS,
  {
    label: "Play it",
    value: <FactLink href={BFR_LINKS.site.href}>{BFR_LINKS.site.label}</FactLink>,
  },
];

const MORE_FACTS = [
  { label: "Launched", value: BFR_LAUNCHED },
  { label: "Latest release", value: `${LATEST.title}, ${LATEST.date}` },
  {
    label: "Discord",
    value: <FactLink href={BFR_LINKS.discord.href}>{BFR_LINKS.discord.label}</FactLink>,
  },
];

export default function BfrSection() {
  return (
    <Sheet
      app="bfr"
      title={BFR_TITLE}
      folds={
        <>
          <SheetFold
            app="bfr"
            section="scaling"
            title="Every change, with the numbers"
          >
            <div className="grid items-start gap-x-10 gap-y-6 win-lg:grid-cols-2">
              <p>{BFR_SCALING_SUMMARY}</p>
              <InvocationsChart />
            </div>
            <FoldPart title="Before and after">
              <Facts items={BFR_SCALING_RESULTS} />
            </FoldPart>
            <FoldPart title="Every change">
              <ChangeList />
            </FoldPart>
            <FoldPart title={BFR_HOSTING.title} spot="cost">
              <p>{BFR_HOSTING.lead}</p>
              <HostingUsage />
            </FoldPart>
            <FoldPart title={BFR_RELEASING.title}>
              <p>{BFR_RELEASING.detail}</p>
            </FoldPart>
          </SheetFold>
          <SheetFold app="bfr" title="How a battle plays, and the releases so far">
            <div {...placeProps("bfr", "battle")} className="max-w-[760px] space-y-3">
              <p>{BFR_GAME}</p>
              <p>{BFR_BATTLE.lead}</p>
              <p>{BFR_BATTLE.fairness}</p>
              <SheetFacts facts={MORE_FACTS} />
            </div>
            <div {...placeProps("bfr", "activity")} className="space-y-6">
              <FoldPart title={BFR_ACTIVITY_TITLE}>
                <ActivityChart />
                <Note>{BFR_ACTIVITY_NOTE}</Note>
              </FoldPart>
              <FoldPart title="So far">
                <Facts
                  items={BFR_LOG.map((entry) => ({
                    label: entry.date,
                    value: (
                      <>
                        <span className="block text-ink">{entry.title}</span>
                        {entry.detail}
                      </>
                    ),
                  }))}
                />
              </FoldPart>
              <FoldPart title="Releases">
                <Facts items={BFR_RELEASES} />
              </FoldPart>
              <FoldPart title="Ten days after launch" spot="stats">
                <Facts items={BFR_STATS} />
                <Note>{BFR_SNAPSHOT_NOTE}</Note>
              </FoldPart>
              <FoldPart title="What they had played by then">
                <Facts items={BFR_GAMEPLAY_VOLUME} />
              </FoldPart>
            </div>
          </SheetFold>
          <SheetFold app="bfr" section="stack" title="How it's built">
            <FoldPart title={BFR_SERVICES.title}>
              <ServicesDiagram />
            </FoldPart>
            <FoldPart title={BFR_REPLAY.title}>
              <p>{BFR_REPLAY.lead}</p>
              <ReplayDemo />
              <Note>{BFR_REPLAY.note}</Note>
            </FoldPart>
            <FoldPart title="Decisions">
              <DisclosureGroup>
                {BFR_ARCHITECTURE_NOTES.map((note) => (
                  <Disclosure key={note.title} title={note.title}>
                    <p>{note.detail}</p>
                  </Disclosure>
                ))}
              </DisclosureGroup>
            </FoldPart>
            <FoldPart title="Built with">
              <StackList groups={BFR_STACK_GROUPS} />
            </FoldPart>
            <FoldPart title="The first month" spot="build-facts">
              <Facts items={BFR_BUILD_FACTS} />
            </FoldPart>
          </SheetFold>
        </>
      }
    >
      {/* On a phone the video follows the opening paragraph. */}
      <div className="grid gap-x-10 gap-y-6 md:grid-cols-[minmax(0,1fr)_240px] md:grid-rows-[auto_1fr] xl:grid-cols-[minmax(0,1fr)_290px] xl:gap-x-12">
        <Account app="bfr">
          <p>{BFR_LEAD}</p>
        </Account>
        <GameplayVideo className="mx-auto max-w-[260px] md:col-start-2 md:row-span-2 md:row-start-1 md:mx-0 md:max-w-none" />
        <div className="min-w-0 space-y-6 md:-mt-2.5">
          <Prose>
            <p>{BFR_RUNNING}</p>
          </Prose>
          <div className="win-container">
            <MainChanges />
          </div>
          <Prose>
            <p>{BFR_LESSON}</p>
          </Prose>
        </div>
      </div>
      <div className="mt-6 space-y-2 border-t border-rule pt-3.5">
        <SheetFactRow facts={FACTS} />
        <Note>{BFR_TOTALS_NOTE}</Note>
      </div>
      <div className="mt-5">
        <Note>{BFR_DISCLAIMER}</Note>
      </div>
    </Sheet>
  );
}
