"use client";

// buddy lives on top of other things, so the cat stands on the first fold and
// reacts to whatever you tell it the agent is doing.

import { useState } from "react";
import {
  CommandLine,
  Disclosure,
  DisclosureGroup,
  Facts,
  MAIN_BUTTON,
  PUSH_BUTTON,
  Point,
  Route,
  StackList,
} from "@/app/components/WindowContent/parts";
import PetSprite from "@/app/buddy/PetSprite";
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
  FEATURES,
  STACK_GROUPS,
} from "@/app/buddy/buddyData";
import { placeProps } from "../pagePlaces";
import { Account, FactLink, FoldPart, Sheet, SheetFacts, SheetFold } from "../Sheet";

/** The five things an agent can do, and the cat that acts them out. */
function PetPiece() {
  const [petState, setPetState] = useState("idle");
  // Counts presses, so the same event can be played twice in a row.
  const [presses, setPresses] = useState(0);

  return (
    <div className="flex h-full flex-col justify-between">
      <div>
        <h3 className="text-[14px] font-semibold">Pretend to be the coding agent</h3>
        <ul className="mt-2.5 flex flex-wrap gap-2">
          {AGENT_EVENTS.map((item) => {
            const isSelected = presses > 0 && petState === item.petState;
            return (
              <li key={item.event}>
                <button
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => {
                    setPetState(item.petState);
                    setPresses((count) => count + 1);
                  }}
                  className={isSelected ? MAIN_BUTTON : PUSH_BUTTON}
                >
                  {item.label}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="-mb-[5px] mt-6 flex h-[210px] items-end self-center xl:[zoom:1.5]">
        <PetSprite key={presses} state={petState} scale={1} />
      </div>
    </div>
  );
}

export default function BuddySection() {
  return (
    <Sheet
      app="buddy"
      title="buddy"
      isGrounded
      folds={
        <>
          <SheetFold app="buddy" section="features" title="What it does">
            <p className="max-w-[62ch] text-ink-soft">{BUDDY_DOES.lead}</p>
            <DisclosureGroup>
              {FEATURES.map((feature) => (
                <Disclosure key={feature.title} title={feature.title} result={feature.result}>
                  <p>{feature.detail}</p>
                </Disclosure>
              ))}
            </DisclosureGroup>
            <FoldPart title="What each move means">
              <Facts items={BUDDY_MOVES} />
            </FoldPart>
          </SheetFold>
          <SheetFold app="buddy" section="stack" title="How it's built">
            <p className="max-w-[62ch] text-ink-soft">
              {BUDDY_BUILT.lead}
            </p>
            <FoldPart title="Where an event goes">
              <Route steps={BUDDY_ROUTE} />
            </FoldPart>
            <FoldPart title="Built with">
              <StackList groups={STACK_GROUPS} />
            </FoldPart>
          </SheetFold>

        </>
      }
    >
      <div className="grid gap-x-12 gap-y-7 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-6 xl:pb-7">
          <Account app="buddy">
            <p>{BUDDY_LEAD}</p>
            {BUDDY_NOTES.map((point) => (
              <Point key={point.title} {...point} />
            ))}
          </Account>
          <div {...placeProps("buddy", "links")} className="space-y-3">
            <SheetFacts
              facts={[
                ...BUDDY_FACTS,
                {
                  label: "npm",
                  value: <FactLink href={BUDDY_LINKS.npm.href}>{BUDDY_LINKS.npm.label}</FactLink>,
                },
                {
                  label: "Source",
                  value: (
                    <FactLink href={BUDDY_LINKS.github.href}>{BUDDY_LINKS.github.label}</FactLink>
                  ),
                },
              ]}
            />
            <CommandLine command={BUDDY_INSTALL} />
          </div>
        </div>
        <PetPiece />
      </div>
    </Sheet>
  );
}
