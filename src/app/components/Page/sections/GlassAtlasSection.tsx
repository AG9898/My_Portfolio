"use client";

// Glass Atlas is its notes, so the map of them takes most of the sheet and the
// account stands beside it.

import {
  Disclosure,
  DisclosureGroup,
  Facts,
  Point,
  Route,
  StackList,
} from "@/app/components/WindowContent/parts";
import EvidenceGate from "@/app/glass-atlas/EvidenceGate";
import NoteMap from "@/app/glass-atlas/NoteMap";
import {
  GLASS_ATLAS_BUILT,
  GLASS_ATLAS_GAPS,
  GLASS_ATLAS_HIGHLIGHTS,
  GLASS_ATLAS_LEAD,
  GLASS_ATLAS_LINKS,
  GLASS_ATLAS_MAP,
  GLASS_ATLAS_REASON,
  GLASS_ATLAS_ROUTE,
  GLASS_ATLAS_STACK,
  NOTES,
  NOTE_MAP_DATE,
  QUESTION_KINDS,
} from "@/app/glass-atlas/glassAtlasData";
import { placeProps } from "../pagePlaces";
import { Account, FactLink, FoldPart, Piece, Sheet, SheetFacts, SheetFold } from "../Sheet";

export default function GlassAtlasSection() {
  return (
    <Sheet
      app="glass-atlas"
      title="Glass Atlas"
      folds={
        <>
          <SheetFold app="glass-atlas" section="about" title="How it answers, and when it doesn't" spot="highlights">
            <div className="max-w-[760px]">
              <EvidenceGate />
            </div>
            <DisclosureGroup>
              {GLASS_ATLAS_HIGHLIGHTS.map((highlight) => (
                <Disclosure key={highlight.title} title={highlight.title} result={highlight.result}>
                  <p>{highlight.detail}</p>
                </Disclosure>
              ))}
            </DisclosureGroup>
          </SheetFold>
          <SheetFold app="glass-atlas" section="stack" title="How it's built">
            <p className="max-w-[62ch] text-ink-soft">
              {GLASS_ATLAS_BUILT.lead}
            </p>
            <FoldPart title="Four kinds of question">
              <Facts items={QUESTION_KINDS} />
            </FoldPart>
            <FoldPart title="Where a question goes">
              <Route steps={GLASS_ATLAS_ROUTE} />
            </FoldPart>
            <FoldPart title="Built with">
              <StackList groups={GLASS_ATLAS_STACK} />
            </FoldPart>
          </SheetFold>

        </>
      }
    >
      <div className="grid items-start gap-x-12 gap-y-7 xl:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]">
        <div className="space-y-6">
          <Account app="glass-atlas">
            <p>{GLASS_ATLAS_LEAD}</p>
            <p>{GLASS_ATLAS_REASON}</p>
            <Point {...GLASS_ATLAS_GAPS} />
          </Account>
          <SheetFacts
            facts={[
              { label: "Notes", value: `${NOTES.length} on ${NOTE_MAP_DATE}` },
              {
                label: "Site",
                value: (
                  <FactLink href={GLASS_ATLAS_LINKS.site.href}>
                    {GLASS_ATLAS_LINKS.site.label}
                  </FactLink>
                ),
              },
              {
                label: "Source",
                value: (
                  <FactLink href={GLASS_ATLAS_LINKS.github.href}>
                    {GLASS_ATLAS_LINKS.github.label}
                  </FactLink>
                ),
              },
            ]}
          />
        </div>
        <div {...placeProps("glass-atlas", "map")}>
          <Piece
            title={GLASS_ATLAS_MAP.title}
            lead={GLASS_ATLAS_MAP.lead}
            note={GLASS_ATLAS_MAP.note}
          >
            <NoteMap />
          </Piece>
        </div>
      </div>
    </Sheet>
  );
}
