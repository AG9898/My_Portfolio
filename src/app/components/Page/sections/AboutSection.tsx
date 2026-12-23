"use client";

// About is a page of writing: a name for each thought on the left, the thought,
// and in the margin the project where it can be seen.

import type { ReactNode } from "react";
import SeenIn from "@/app/about/SeenIn";
import { getAboutPart, type AboutEntry } from "@/app/about/aboutData";
import { TEXT_LINK } from "../pageParts";
import { placeProps } from "../pagePlaces";
import { PlaceLink } from "../SectionList";
import { FoldPart, Sheet, SheetFold } from "../Sheet";

const main = getAboutPart("about");
const path = getAboutPart("my-path");
const FOLDED = [
  getAboutPart("how-i-work"),
  getAboutPart("interface-craft"),
  getAboutPart("what-i-value"),
];

/** "How I Work" is a tab in the window; the folds read "How I work". */
function toSentenceCase(label: string) {
  return label.replace(/ [A-Z](?=[a-z])/g, (letter) => letter.toLowerCase());
}

function Entries({ entries }: { entries: readonly AboutEntry[] }) {
  return (
    <div className="space-y-5">
      {entries.map((entry) => (
        <div
          key={entry.title}
          className="grid items-start gap-x-10 gap-y-1.5 md:grid-cols-[9rem_minmax(0,1fr)] xl:grid-cols-[9rem_minmax(0,1fr)_260px]"
        >
          <h4 className="font-semibold">{entry.title}</h4>
          <div className="min-w-0 max-w-[62ch]">
            {entry.text && <p>{entry.text}</p>}
            {entry.list && (
              <ul className="list-disc space-y-0.5 pl-4 marker:text-ink-soft">
                {entry.list.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </div>
          {entry.seenIn && (
            <div className="mt-1 md:col-start-2 md:max-w-[340px] xl:col-start-3 xl:mt-0">
              <SeenIn app={entry.seenIn.app}>{entry.seenIn.text}</SeenIn>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

/** The point first, then the sentence that carries it. */
function Claim({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="max-w-[68ch]">
      <h3 className="inline font-semibold">{title}.</h3> {children}
    </div>
  );
}

export default function AboutSection() {
  return (
    <Sheet
      app="about"
      title="About"
      folds={FOLDED.map((part) => (
        <SheetFold key={part.id} app="about" section={part.id} title={toSentenceCase(part.label)}>
          <p>{part.title}.</p>
          {part.entries.map((entry) => (
            <FoldPart key={entry.title} title={entry.title}>
              <p>{entry.text}</p>
              {entry.seenIn && <SeenIn app={entry.seenIn.app}>{entry.seenIn.text}</SeenIn>}
            </FoldPart>
          ))}
        </SheetFold>
      ))}
    >
      <div className="space-y-6 text-[16px] leading-[1.55]">
        <Claim title={main.title}>{main.lead}</Claim>
        <Entries entries={main.entries} />
        <div {...placeProps("about", "my-path")} className="border-t border-rule pt-5">
          <Claim title={path.title}>
            {path.lead}{" "}
            <PlaceLink app="cv" className={TEXT_LINK}>
              See the dates in my CV
            </PlaceLink>
          </Claim>
        </div>
      </div>
    </Sheet>
  );
}
