"use client";

// Cloo: its whole idea is that the window and the work are separate things, so
// the piece to try is closing one and watching the other carry on.

import {
  CommandLine,
  Facts,
  Note,
  Point,
  Route,
  StackList,
} from "@/app/components/WindowContent/parts";
import AttentionDemo from "@/app/cloo/AttentionDemo";
import DetachDemo from "@/app/cloo/DetachDemo";
import {
  CLOO_ATTENTION,
  CLOO_BUILT,
  CLOO_FEATURES,
  CLOO_INSTALL,
  CLOO_INSTALL_NOTE,
  CLOO_LINKS,
  CLOO_NOTES,
  CLOO_PROJECT,
  CLOO_ROUTE,
  CLOO_STACK,
  CLOO_STATUS_FACTS,
} from "@/app/cloo/clooData";
import {
  Account,
  FactLink,
  FoldPart,
  Piece,
  Sheet,
  SheetFacts,
  SheetFold,
  WithMargin,
} from "../Sheet";

export default function ClooSection() {
  return (
    <Sheet
      app="cloo"
      title="Cloo"
      section="workspace"
      folds={
        <>
          <SheetFold app="cloo" section="features" title="What it does">
            <dl
              data-guide-spot="cloo-features"
              className="grid gap-x-12 gap-y-6 win-lg:grid-cols-2"
            >
              {CLOO_FEATURES.map((feature) => (
                <div key={feature.title}>
                  <dt className="font-semibold">{feature.title}</dt>
                  <dd>{feature.result}</dd>
                  <dd className="mt-1 text-ink-soft">{feature.detail}</dd>
                </div>
              ))}
            </dl>
            <FoldPart title="The attention queue">
              <p>{CLOO_ATTENTION.text}</p>
              <AttentionDemo />
              <Note>{CLOO_ATTENTION.note}</Note>
            </FoldPart>
          </SheetFold>
          <SheetFold app="cloo" section="stack" title="How it's built">
            <p className="max-w-[68ch]">
              {CLOO_BUILT.lead}
            </p>
            <FoldPart title="How it fits together">
              <Route steps={CLOO_ROUTE} />
            </FoldPart>
            <FoldPart title="Built with" spot="cloo-stack">
              <StackList groups={CLOO_STACK} />
            </FoldPart>
          </SheetFold>
          <SheetFold app="cloo" section="status" title="Where it stands, and installing it">
            <div data-guide-spot="cloo-status" className="max-w-[760px] space-y-3">
              <Facts items={CLOO_STATUS_FACTS} />
              <CommandLine command={CLOO_INSTALL} />
              <Note>{CLOO_INSTALL_NOTE}</Note>
            </div>
          </SheetFold>
        </>
      }
    >
      <WithMargin
        margin={
          <SheetFacts
            facts={[
              { label: "Stage", value: CLOO_PROJECT.status },
              { label: "Runs on", value: CLOO_PROJECT.platform },
              { label: "Licence", value: CLOO_PROJECT.license },
              {
                label: "Source",
                value: <FactLink href={CLOO_LINKS.github.href}>{CLOO_LINKS.github.label}</FactLink>,
              },
            ]}
          />
        }
      >
        <Account app="cloo">
          <div data-guide-spot="cloo-overview" className="space-y-3.5">
            <p>{CLOO_PROJECT.lead}</p>
            <p>{CLOO_PROJECT.overview}</p>
            <p>{CLOO_PROJECT.audience}</p>
          </div>
          {CLOO_NOTES.map((point) => (
            <Point key={point.title} {...point} />
          ))}
        </Account>
        <Piece title="What happens when you close the window">
          <DetachDemo />
        </Piece>
      </WithMargin>
    </Sheet>
  );
}
