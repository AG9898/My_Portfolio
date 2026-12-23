"use client";

import { useState } from "react";
import { useWindowSection } from "@/app/components/View/SiteNavigator";
import { AppFrame } from "@/app/components/WindowContent/AppFrame";
import Screenshot from "@/app/components/WindowContent/Screenshot";
import {
  Body,
  Disclosure,
  DisclosureGroup,
  Facts,
  LinkRows,
  Note,
  PageTitle,
  Route,
  Section,
  StackList,
  AppHeader,
  TextButton,
} from "@/app/components/WindowContent/parts";
import RecordInspector from "./RecordInspector";
import SessionReplay from "./SessionReplay";
import {
  PIGEON_BUILT,
  PIGEON_DECISIONS,
  PIGEON_FUTURE,
  PIGEON_GITHUB,
  PIGEON_LEAD,
  PIGEON_PLANNED,
  PIGEON_PROGRESS,
  PIGEON_RECORDS,
  PIGEON_REPLAY,
  PIGEON_REVIEW,
  PIGEON_ROUTE,
  PIGEON_SECTIONS,
  PIGEON_SHOTS,
  PIGEON_STATE,
  PIGEON_STACK,
  PIGEON_STATUS,
  PIGEON_STATUS_NOTE,
  PIGEON_WHY,
  PIGEON_WORKING,
  SOURCE_TIERS,
  type PigeonSection,
} from "./pigeonData";

export default function PigeonCoop() {
  const [active, setActive] = useState<PigeonSection>("overview");
  useWindowSection("pigeoncoop", active, (section) => setActive(section as PigeonSection));

  return (
    <AppFrame
      app="pigeoncoop"
      label="PigeonCoop"
      sections={PIGEON_SECTIONS}
      active={active}
      onSelect={setActive}
      roomyTabs
      action={{ label: "GitHub", href: PIGEON_GITHUB.href }}
    >
      {active === "overview" && (
        <>
          <AppHeader
            app="pigeoncoop"
            title="PigeonCoop"
            lead={PIGEON_LEAD}
          >
            <div data-guide-spot="replay" className="rounded-[10px]">
              <SessionReplay />
            </div>
          </AppHeader>

          <Body>
            <Section title={PIGEON_STATE.working.title}>
              <p>{PIGEON_STATE.working.detail}</p>
            </Section>

            <Section title={PIGEON_STATE.building.title}>
              <p>{PIGEON_STATE.building.detail}</p>
              <TextButton onClick={() => setActive("features")}>See the full list</TextButton>
            </Section>

            <Section title={PIGEON_FUTURE.title}>
              <p>{PIGEON_FUTURE.text}</p>
              <Screenshot {...PIGEON_SHOTS.workspace} />
            </Section>

            <Section title={PIGEON_WHY.title}>
              <p>{PIGEON_WHY.text}</p>
              <p>
                {PIGEON_WHY.sources}{" "}
                <TextButton onClick={() => setActive("inspector")}>Look inside a record</TextButton>
              </p>
            </Section>

            <Section title="Where it stands">
              <Facts items={PIGEON_STATUS} />
              <Note>{PIGEON_STATUS_NOTE}</Note>
            </Section>
          </Body>
        </>
      )}

      {active === "inspector" && (
        <>
          <PageTitle
            title={PIGEON_RECORDS.title}
            lead={PIGEON_RECORDS.lead}
          />
          <Body>
            <Section title="Records">
              <RecordInspector />
            </Section>
            <Section title="Where it came from">
              <p>{PIGEON_RECORDS.sources}</p>
              <Facts items={SOURCE_TIERS} />
            </Section>
          </Body>
        </>
      )}

      {active === "features" && (
        <>
          <PageTitle
            title={PIGEON_PROGRESS.title}
            lead={PIGEON_PROGRESS.lead}
          />
          <Body>
            <Section title="Works today">
              <DisclosureGroup>
                {PIGEON_WORKING.map((item) => (
                  <Disclosure key={item.title} title={item.title} result={item.result}>
                    <p>{item.detail}</p>
                  </Disclosure>
                ))}
              </DisclosureGroup>
            </Section>

            <Section title="Replay">
              <p>{PIGEON_REPLAY}</p>
            </Section>

            <Section title={PIGEON_REVIEW.title} spot="review">
              <p>{PIGEON_REVIEW.text}</p>
              <Note>{PIGEON_REVIEW.note}</Note>
            </Section>

            <Section title="In design">
              <Screenshot {...PIGEON_SHOTS.states} />
              <Screenshot {...PIGEON_SHOTS.handoff} />
            </Section>

            <Section title="Still to come">
              <Facts items={PIGEON_PLANNED} />
            </Section>
          </Body>
        </>
      )}

      {active === "stack" && (
        <>
          <PageTitle
            title={PIGEON_BUILT.title}
            lead={PIGEON_BUILT.lead}
          />
          <Body>
            <Section title="Where a record goes">
              <Route steps={PIGEON_ROUTE} />
            </Section>
            <Section title="Decisions">
              <DisclosureGroup>
                {PIGEON_DECISIONS.map((decision) => (
                  <Disclosure key={decision.title} title={decision.title}>
                    <p>{decision.detail}</p>
                  </Disclosure>
                ))}
              </DisclosureGroup>
            </Section>
            <Section title="Built with">
              <StackList groups={PIGEON_STACK} />
            </Section>
          </Body>
        </>
      )}

      {active === "links" && (
        <>
          <PageTitle title="Read the source" />
          <Body>
            <Section title="Links">
              <LinkRows
                links={[
                  { label: "GitHub", address: PIGEON_GITHUB.label, href: PIGEON_GITHUB.href },
                ]}
              />
              <p>
                There is no release to download yet. Issues and feedback are welcome on the
                repository.
              </p>
            </Section>
          </Body>
        </>
      )}
    </AppFrame>
  );
}
