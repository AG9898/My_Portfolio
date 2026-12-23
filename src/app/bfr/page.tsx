"use client";

import { useState } from "react";
import { useWindowSection } from "@/app/components/View/SiteNavigator";
import { AppFrame } from "@/app/components/WindowContent/AppFrame";
import {
  Body,
  Disclosure,
  DisclosureGroup,
  Facts,
  GROUP,
  LinkRows,
  Note,
  PageTitle,
  Section,
  StackList,
  AppHeader,
  TextButton,
} from "@/app/components/WindowContent/parts";
import ActivityChart from "./ActivityChart";
import ChangeList, { MainChanges } from "./ChangeList";
import GameplayVideo from "./GameplayVideo";
import HostingUsage from "./HostingUsage";
import InvocationsChart from "./InvocationsChart";
import ReplayDemo from "./ReplayDemo";
import ServicesDiagram from "./ServicesDiagram";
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
  BFR_LEAD,
  BFR_LESSON,
  BFR_LINKS,
  BFR_LOG,
  BFR_RELEASES,
  BFR_RELEASING,
  BFR_REPLAY,
  BFR_RUNNING,
  BFR_SCALING_HEADLINE,
  BFR_SCALING_RESULTS,
  BFR_SCALING_SUMMARY,
  BFR_SECTIONS,
  BFR_SERVICES,
  BFR_SNAPSHOT_NOTE,
  BFR_STACK_GROUPS,
  BFR_STATS,
  BFR_TITLE,
  BFR_TOTALS_NOTE,
  BFR_TO_DATE,
  type BfrSection,
} from "./bfrData";

export default function Bfr() {
  const [active, setActive] = useState<BfrSection>("overview");
  useWindowSection("bfr", active, (section) => setActive(section as BfrSection));

  return (
    <AppFrame
      app="bfr"
      label="BFR"
      sections={BFR_SECTIONS}
      active={active}
      onSelect={setActive}
      roomyTabs
      action={{ label: "Play", href: BFR_LINKS.site.href }}
    >
      {active === "overview" && (
        <>
          <AppHeader
            app="bfr"
            title={BFR_TITLE}
            lead={BFR_LEAD}
          >
            <dl className={`grid grid-cols-3 divide-x divide-rule py-3 ${GROUP}`}>
              {BFR_TO_DATE.map((figure) => (
                <div
                  key={figure.label}
                  className="flex min-w-0 flex-col-reverse justify-end px-3.5"
                >
                  <dt className="text-[12px] leading-[1.35] text-ink-soft win-md:text-[13px]">
                    {figure.label}
                  </dt>
                  <dd className="text-[20px] font-semibold leading-[1.3] tracking-[-0.015em] win-md:text-[26px]">
                    {figure.value}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-2 text-[12px] leading-[1.5] text-ink-soft">
              {BFR_TOTALS_NOTE}{" "}
              <TextButton onClick={() => setActive("activity")}>See the last two weeks</TextButton>
            </p>
          </AppHeader>

          <Body>
            <Section title="The game">
              <div className="gap-6 space-y-3 win-md:flex win-md:space-y-0">
                <div className="space-y-3">
                  <p>{BFR_GAME}</p>
                  <TextButton onClick={() => setActive("battle")}>How a battle works</TextButton>
                </div>
                <GameplayVideo className="mx-auto max-w-[240px] shrink-0 win-md:mx-0" />
              </div>
            </Section>

            <Section title="Running it">
              <p>{BFR_RUNNING}</p>
              <MainChanges />
              <p>{BFR_LESSON}</p>
              <TextButton onClick={() => setActive("scaling")}>
                See every change, with the numbers
              </TextButton>
            </Section>

            <Section title="So far">
              <ol className="space-y-3">
                {BFR_LOG.map((entry) => (
                  <li key={entry.date} className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-x-3">
                    <span className="tabular-nums text-ink-soft">{entry.date}</span>
                    <div>
                      <p className="font-medium">{entry.title}</p>
                      <p className="text-ink-soft">{entry.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </Section>

            <Section title="Ten days after launch" spot="stats">
              <Facts items={BFR_STATS} />
              <DisclosureGroup>
                <Disclosure title="What they had played by then">
                  <Facts plain items={BFR_GAMEPLAY_VOLUME} />
                </Disclosure>
              </DisclosureGroup>
              <Note>
                {BFR_SNAPSHOT_NOTE} The totals at the top of this window are more recent.
              </Note>
            </Section>

            <Section title="The first month" spot="build-facts">
              <Facts items={BFR_BUILD_FACTS} />
            </Section>

            <div className="py-6">
              <Note>{BFR_DISCLAIMER}</Note>
            </div>
          </Body>
        </>
      )}

      {active === "battle" && (
        <>
          <PageTitle
            title={BFR_BATTLE.title}
            lead={BFR_BATTLE.lead}
          />
          <Body>
            <Section title="Timing">
              <p>
                {BFR_BATTLE.fairness}{" "}
                <TextButton onClick={() => setActive("stack")}>See how it checks one</TextButton>
              </p>
            </Section>
            <Section title="A turn">
              <Facts
                items={[
                  { label: "Order", value: "Each unit acts once, then the enemies do" },
                  { label: "Attack", value: "Tap. Hits can drop crystals that charge an ally" },
                  { label: "Special", value: "Swipe up once a unit is charged" },
                  { label: "Guard", value: "Swipe down" },
                  {
                    label: "Elements",
                    value:
                      "Fire beats Earth, Earth beats Thunder, Thunder beats Water, Water beats Fire. Light and Dark beat each other",
                  },
                ]}
              />
            </Section>
          </Body>
        </>
      )}

      {active === "activity" && (
        <>
          <PageTitle title={BFR_ACTIVITY_TITLE} />
          <Body>
            <Section title="Each day">
              <ActivityChart />
              <Note>{BFR_ACTIVITY_NOTE}</Note>
            </Section>
            <Section title="Releases">
              <Facts items={BFR_RELEASES} />
            </Section>
          </Body>
        </>
      )}

      {active === "scaling" && (
        <>
          <PageTitle title={BFR_SCALING_HEADLINE} lead={BFR_SCALING_SUMMARY} />
          <div className="mx-auto max-w-[920px] px-5 pb-4 pt-6 win-md:px-8">
            <InvocationsChart />
          </div>
          <Body>
            <Section title="Before and after">
              <Facts items={BFR_SCALING_RESULTS} />
            </Section>
            <Section title="Every change">
              <ChangeList />
            </Section>
            <Section title={BFR_HOSTING.title} spot="cost">
              <p>{BFR_HOSTING.lead}</p>
              <HostingUsage />
            </Section>
            <Section title={BFR_RELEASING.title}>
              <p>{BFR_RELEASING.detail}</p>
            </Section>
          </Body>
        </>
      )}

      {active === "stack" && (
        <>
          <PageTitle title={BFR_SERVICES.title} />
          <Body>
            <Section title="The services">
              <ServicesDiagram />
            </Section>
            <Section title={BFR_REPLAY.title}>
              <p>{BFR_REPLAY.lead}</p>
              <ReplayDemo />
              <Note>{BFR_REPLAY.note}</Note>
            </Section>
            <Section title="Decisions">
              <DisclosureGroup>
                {BFR_ARCHITECTURE_NOTES.map((note) => (
                  <Disclosure key={note.title} title={note.title}>
                    <p>{note.detail}</p>
                  </Disclosure>
                ))}
              </DisclosureGroup>
            </Section>
            <Section title="Built with">
              <StackList groups={BFR_STACK_GROUPS} />
            </Section>
          </Body>
        </>
      )}

      {active === "links" && (
        <>
          <PageTitle title="Play it, or join the players" />
          <Body>
            <Section title="Links">
              <LinkRows
                links={[
                  { label: "The game", address: BFR_LINKS.site.label, href: BFR_LINKS.site.href },
                  {
                    label: "Discord",
                    address: BFR_LINKS.discord.label,
                    href: BFR_LINKS.discord.href,
                  },
                ]}
              />
            </Section>
            <Section title="Source">
              <p>The repository is private.</p>
              <Note>{BFR_DISCLAIMER}</Note>
            </Section>
          </Body>
        </>
      )}
    </AppFrame>
  );
}
