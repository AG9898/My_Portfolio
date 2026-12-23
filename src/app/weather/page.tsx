"use client";

import { useState, type ReactNode } from "react";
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
  Point,
  Route,
  Section,
  StackList,
  AppHeader,
  TextButton,
} from "@/app/components/WindowContent/parts";
import DigitSpan from "./DigitSpan";
import LabList from "./LabList";
import {
  WEATHER_BUILT,
  WEATHER_LEAD,
  WEATHER_LINKS,
  WEATHER_NOTES,
  WEATHER_REASON,
  WEATHER_ROUTE,
  WEATHER_RUN,
  WEATHER_SECTIONS,
  WEATHER_SHOTS,
  WEATHER_STACK,
  WEATHER_STEPS,
  WEATHER_TASK,
  type WeatherSection,
} from "./weatherData";

function StudyStep({
  number,
  title,
  children,
}: {
  number: number;
  title: string;
  children: ReactNode;
}) {
  return (
    <li className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-3 py-6 win-lg:grid-cols-[10rem_minmax(0,1fr)] win-lg:gap-x-8">
      <span
        className="text-[22px] font-semibold leading-[1.1] tabular-nums text-tint-ink win-lg:text-right win-lg:text-[28px]"
        aria-hidden="true"
      >
        {number}
      </span>
      <div className="max-w-[66ch] space-y-3">
        <h2 className="text-[15px] font-semibold leading-[1.45]">{title}</h2>
        {children}
      </div>
    </li>
  );
}

export default function WeatherWellness() {
  const [active, setActive] = useState<WeatherSection>("overview");
  useWindowSection("weather", active, (section) => setActive(section as WeatherSection));

  return (
    <AppFrame
      app="weather"
      label="Weather & Wellness"
      sections={WEATHER_SECTIONS}
      active={active}
      onSelect={setActive}
      roomyTabs
      action={{ label: "Open site", href: WEATHER_LINKS.site.href }}
    >
      {active === "overview" && (
        <>
          <AppHeader
            app="weather"
            title="Weather & Wellness"
            lead={WEATHER_LEAD}
          >
            <LabList />
          </AppHeader>

          <Body>
            <Section title="Why I made it">
              <p>{WEATHER_REASON}</p>
              <p className="flex flex-wrap gap-x-5 gap-y-1">
                <TextButton onClick={() => setActive("task")}>Try one of the tasks</TextButton>
                <TextButton onClick={() => setActive("features")}>
                  Follow the weather study through
                </TextButton>
              </p>
            </Section>

            <Section title="How it works">
              {WEATHER_NOTES.map((point) => (
                <Point key={point.title} {...point} />
              ))}
            </Section>

            <div className="py-6">
              <Screenshot {...WEATHER_SHOTS.card} priority />
            </div>
          </Body>
        </>
      )}

      {active === "task" && (
        <>
          <PageTitle
            title={WEATHER_TASK.title}
            lead={WEATHER_TASK.lead}
          />
          <Body>
            <Section title="Try it">
              <DigitSpan />
              <Note>{WEATHER_TASK.note}</Note>
            </Section>
            <Section title="The full version">
              <Facts
                items={[
                  { label: "Trials", value: "14, two at each length from 3 to 9 digits" },
                  { label: "Digits", value: "1 to 9, never repeated within a sequence" },
                  { label: "Timing", value: "One second a digit, with no limit on the answer" },
                  { label: "Marking", value: "All or nothing for each sequence" },
                  { label: "Scores", value: "How many were right, and the longest one that was" },
                ]}
              />
            </Section>
          </Body>
        </>
      )}

      {active === "features" && (
        <>
          <PageTitle
            title={WEATHER_RUN.title}
            lead={WEATHER_RUN.lead}
          />
          <ol className="mx-auto max-w-[920px] divide-y divide-rule px-5 pb-8 pt-2 text-[14px] leading-[1.6] win-md:px-8">
            {WEATHER_STEPS.map((step, index) => (
              <StudyStep key={step.title} number={index + 1} title={step.title}>
                <p>{step.text}</p>
                {step.more && (
                  <DisclosureGroup>
                    <Disclosure title={step.more.title}>
                      <p>{step.more.detail}</p>
                    </Disclosure>
                  </DisclosureGroup>
                )}
                {step.shot && <Screenshot {...step.shot} />}
              </StudyStep>
            ))}
          </ol>
        </>
      )}

      {active === "stack" && (
        <>
          <PageTitle
            title={WEATHER_BUILT.title}
            lead={WEATHER_BUILT.lead}
          />
          <Body>
            <Section title="Where a session goes">
              <Route steps={WEATHER_ROUTE} />
            </Section>
            <Section title="Built with">
              <StackList groups={WEATHER_STACK} />
            </Section>
          </Body>
        </>
      )}

      {active === "links" && (
        <>
          <PageTitle title="The live platform" />
          <Body>
            <Section title="Links">
              <LinkRows
                links={[
                  {
                    label: "Research platform",
                    address: WEATHER_LINKS.site.label,
                    href: WEATHER_LINKS.site.href,
                  },
                  {
                    label: "Earlier address",
                    address: WEATHER_LINKS.legacy.label,
                    href: WEATHER_LINKS.legacy.href,
                  },
                ]}
              />
            </Section>
            <Section title="Source">
              <p>The repository is private. I can share access on request.</p>
            </Section>
          </Body>
        </>
      )}
    </AppFrame>
  );
}
