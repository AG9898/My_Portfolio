"use client";

// PigeonCoop: what it's for, then what works and what doesn't yet. The part that
// works is the recorder, so a sample recording takes the full width of the sheet.

import {
  Disclosure,
  DisclosureGroup,
  Facts,
  Note,
  Point,
  Route,
  StackList,
} from "@/app/components/WindowContent/parts";
import Screenshot from "@/app/components/WindowContent/Screenshot";
import RecordInspector from "@/app/pigeoncoop/RecordInspector";
import SessionReplay from "@/app/pigeoncoop/SessionReplay";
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
  PIGEON_SHOTS,
  PIGEON_STATE,
  PIGEON_STACK,
  PIGEON_STATUS,
  PIGEON_STATUS_NOTE,
  PIGEON_WHY,
  PIGEON_WORKING,
  SOURCE_TIERS,
} from "@/app/pigeoncoop/pigeonData";
import { Account, FactLink, FoldPart, Prose, Sheet, SheetFactRow, SheetFold } from "../Sheet";

/** Where the data stays is in the account just above. */
const STATUS = PIGEON_STATUS.filter((fact) => fact.label !== "Your data");

export default function PigeonSection() {
  return (
    <Sheet
      app="pigeoncoop"
      title="PigeonCoop"
      folds={
        <>
          <SheetFold app="pigeoncoop" section="features" title={PIGEON_PROGRESS.title}>
            <p className="max-w-[62ch] text-ink-soft">{PIGEON_PROGRESS.lead}</p>
            <FoldPart title="Where it stands">
              <Facts items={PIGEON_STATUS} />
              <Note>{PIGEON_STATUS_NOTE}</Note>
            </FoldPart>
            <FoldPart title={PIGEON_FUTURE.title}>
              <p>{PIGEON_FUTURE.text}</p>
              <Screenshot {...PIGEON_SHOTS.workspace} />
            </FoldPart>
            <FoldPart title="Works today">
              <DisclosureGroup>
                {PIGEON_WORKING.map((item) => (
                  <Disclosure key={item.title} title={item.title} result={item.result}>
                    <p>{item.detail}</p>
                  </Disclosure>
                ))}
              </DisclosureGroup>
            </FoldPart>
            <FoldPart title="Replay">
              <p>{PIGEON_REPLAY}</p>
            </FoldPart>
            <FoldPart title={PIGEON_REVIEW.title} spot="review">
              <p>{PIGEON_REVIEW.text}</p>
              <Note>{PIGEON_REVIEW.note}</Note>
            </FoldPart>
            <FoldPart title="In design">
              <Screenshot {...PIGEON_SHOTS.states} />
              <Screenshot {...PIGEON_SHOTS.handoff} />
            </FoldPart>
            <FoldPart title="Still to come">
              <Facts items={PIGEON_PLANNED} />
            </FoldPart>
          </SheetFold>
          <SheetFold app="pigeoncoop" section="inspector" title={PIGEON_RECORDS.title}>
            <div className="max-w-[760px] space-y-4">
              <p className="text-ink-soft">{PIGEON_RECORDS.lead}</p>
              <RecordInspector />
            </div>
            <FoldPart title={PIGEON_WHY.title}>
              <p>{PIGEON_WHY.text}</p>
              <p>{PIGEON_WHY.sources}</p>
            </FoldPart>
            <FoldPart title="Where it came from">
              <p>{PIGEON_RECORDS.sources}</p>
              <Facts items={SOURCE_TIERS} />
            </FoldPart>
          </SheetFold>
          <SheetFold app="pigeoncoop" section="stack" title="How it's built">
            <p className="max-w-[62ch] text-ink-soft">
              {PIGEON_BUILT.lead}
            </p>
            <FoldPart title="Where a record goes">
              <Route steps={PIGEON_ROUTE} />
            </FoldPart>
            <FoldPart title="Decisions">
              <DisclosureGroup>
                {PIGEON_DECISIONS.map((decision) => (
                  <Disclosure key={decision.title} title={decision.title}>
                    <p>{decision.detail}</p>
                  </Disclosure>
                ))}
              </DisclosureGroup>
            </FoldPart>
            <FoldPart title="Built with">
              <StackList groups={PIGEON_STACK} />
            </FoldPart>
          </SheetFold>

        </>
      }
    >
      <div className="grid gap-x-12 gap-y-3.5 xl:grid-cols-2">
        <Account app="pigeoncoop">
          <p>{PIGEON_LEAD}</p>
        </Account>
        <Prose>
          <Point title={`${PIGEON_STATE.working.title}.`} detail={PIGEON_STATE.working.detail} />
          <Point title={`${PIGEON_STATE.building.title}.`} detail={PIGEON_STATE.building.detail} />
        </Prose>
      </div>
      <div data-guide-spot="replay" className="win-container mt-6 rounded-[10px]">
        <h3 className="sr-only">A recorded session</h3>
        <SessionReplay />
      </div>
      <div className="mt-5 border-t border-rule pt-3.5">
        <SheetFactRow
          facts={[
            ...STATUS,
            {
              label: "Source",
              value: <FactLink href={PIGEON_GITHUB.href}>{PIGEON_GITHUB.label}</FactLink>,
            },
          ]}
        />
      </div>
    </Sheet>
  );
}
