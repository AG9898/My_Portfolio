"use client";

import { useState } from "react";
import { useWindowSection } from "@/app/components/View/SiteNavigator";
import { AppFrame } from "@/app/components/WindowContent/AppFrame";
import {
  Body,
  CommandLine,
  Disclosure,
  DisclosureGroup,
  Facts,
  GROUP,
  LinkRows,
  MAIN_BUTTON,
  PUSH_BUTTON,
  PageTitle,
  Point,
  Route,
  Section,
  StackList,
  AppHeader,
} from "@/app/components/WindowContent/parts";
import PetSprite from "./PetSprite";
import TerminalSimulator from "./TerminalSimulator";
import {
  AGENT_EVENTS,
  BUDDY_BUILT,
  BUDDY_FACTS,
  BUDDY_DOES,
  BUDDY_INSTALL,
  BUDDY_LEAD,
  BUDDY_LINKS,
  BUDDY_MOVES,
  BUDDY_NOTES,
  BUDDY_ROUTE,
  BUDDY_SECTIONS,
  FEATURES,
  PETS,
  STACK_GROUPS,
  type BuddySection,
  type PetId,
} from "./buddyData";

/** The pet stands on the terminal. The buttons and the terminal both move it. */
function PetPlayground() {
  const [petState, setPetState] = useState("idle");
  // Counts presses, so the same event can be played twice in a row.
  const [presses, setPresses] = useState(0);
  const [pet, setPet] = useState<PetId>("ragdoll");
  const [size, setSize] = useState(100);
  const selected = presses > 0 ? petState : null;

  return (
    <div>
      <div
        className={`mb-5 flex flex-wrap items-center gap-x-6 gap-y-2 px-3.5 py-2 text-[13px] ${GROUP}`}
      >
        <fieldset className="flex items-center gap-4">
          <legend className="sr-only">Pet</legend>
          {PETS.map((option) => (
            <label key={option.id} className="flex items-center gap-2">
              <input
                type="radio"
                name="buddy-pet"
                checked={pet === option.id}
                onChange={() => setPet(option.id)}
                className="h-4 w-4 accent-accent-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              />
              {option.name}
            </label>
          ))}
        </fieldset>
        <label className="flex min-w-[12rem] flex-1 items-center gap-3">
          Size
          <input
            type="range"
            min={50}
            max={120}
            step={10}
            value={size}
            onChange={(event) => setSize(Number(event.target.value))}
            aria-valuetext={`${size}%`}
            className="h-6 min-w-0 flex-1 accent-accent-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          />
        </label>
      </div>
      <div className="flex flex-col win-md:flex-row win-md:items-end win-md:justify-between win-md:gap-6">
        <div className="win-md:pb-5">
          <h2 className="text-[14px] font-medium">Pretend to be the coding agent</h2>
          <ul className="mt-2 flex flex-wrap gap-1.5 win-md:block win-md:space-y-1.5">
            {AGENT_EVENTS.map((item) => {
              const isSelected = selected === item.petState;
              return (
                <li key={item.event}>
                  <button
                    type="button"
                    title={item.event}
                    aria-pressed={isSelected}
                    onClick={() => {
                      setPetState(item.petState);
                      setPresses((count) => count + 1);
                    }}
                    className={`win-md:w-44 ${isSelected ? MAIN_BUTTON : PUSH_BUTTON}`}
                  >
                    {item.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
        {/* As tall as the largest size, so the page never moves when it changes. */}
        <div className="-mb-1.5 flex h-[250px] items-end self-center win-md:mr-10 win-md:self-end">
          <PetSprite key={presses} state={petState} pet={pet} scale={size / 100} />
        </div>
      </div>
      <TerminalSimulator
        onStateChange={(state) => {
          // Once a visitor takes over, the script stops steering the cat.
          if (presses === 0) setPetState(state);
        }}
      />
    </div>
  );
}

export default function Buddy() {
  const [active, setActive] = useState<BuddySection>("overview");
  useWindowSection("buddy", active, (section) => setActive(section as BuddySection));

  return (
    <AppFrame
      app="buddy"
      label="buddy"
      sections={BUDDY_SECTIONS}
      active={active}
      onSelect={setActive}
      action={{ label: "GitHub", href: BUDDY_LINKS.github.href }}
    >
      {active === "overview" && (
        <>
          <AppHeader
            app="buddy"
            title="buddy"
            lead={BUDDY_LEAD}
          >
            <PetPlayground />
          </AppHeader>
          <Body>
            <Section title="What each move means">
              <Facts items={BUDDY_MOVES} />
            </Section>
            <Section title="How it works">
              {BUDDY_NOTES.map((point) => (
                <Point key={point.title} {...point} />
              ))}
            </Section>
            <Section title="Get it">
              <Facts items={BUDDY_FACTS} />
              <CommandLine command={BUDDY_INSTALL} />
            </Section>
          </Body>
        </>
      )}

      {active === "features" && (
        <>
          <PageTitle
            title={BUDDY_DOES.title}
            lead={BUDDY_DOES.lead}
          />
          <Body>
            <Section title="Features">
              <DisclosureGroup>
                {FEATURES.map((feature, index) => (
                  <Disclosure
                    key={feature.title}
                    title={feature.title}
                    result={feature.result}
                    open={index === 0}
                  >
                    <p>{feature.detail}</p>
                  </Disclosure>
                ))}
              </DisclosureGroup>
            </Section>
          </Body>
        </>
      )}

      {active === "stack" && (
        <>
          <PageTitle
            title={BUDDY_BUILT.title}
            lead={BUDDY_BUILT.lead}
          />
          <Body>
            <Section title="Where an event goes">
              <Route steps={BUDDY_ROUTE} />
            </Section>
            <Section title="Built with">
              <StackList groups={STACK_GROUPS} />
            </Section>
          </Body>
        </>
      )}

      {active === "links" && (
        <>
          <PageTitle title="Get buddy" />
          <Body>
            <Section title="Install">
              <CommandLine command={BUDDY_INSTALL} />
              <p>
                Then run <code className="font-mono text-[13px]">buddy hooks install</code> to
                connect it to your agent, and{" "}
                <code className="font-mono text-[13px]">buddy start</code> to see it.
              </p>
            </Section>
            <Section title="Links">
              <LinkRows
                links={[
                  { label: "npm", address: BUDDY_LINKS.npm.label, href: BUDDY_LINKS.npm.href },
                  {
                    label: "GitHub",
                    address: BUDDY_LINKS.github.label,
                    href: BUDDY_LINKS.github.href,
                  },
                ]}
              />
            </Section>
          </Body>
        </>
      )}
    </AppFrame>
  );
}
