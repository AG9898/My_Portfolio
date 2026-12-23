"use client";

import { useState } from "react";
import { useWindowSection } from "@/app/components/View/SiteNavigator";
import { AppFrame } from "@/app/components/WindowContent/AppFrame";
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
} from "@/app/components/WindowContent/parts";
import EvidenceGate from "./EvidenceGate";
import LiveSite from "./LiveSite";
import NoteMap from "./NoteMap";
import {
  GLASS_ATLAS_BUILT,
  GLASS_ATLAS_GAPS,
  GLASS_ATLAS_HIGHLIGHTS,
  GLASS_ATLAS_LEAD,
  GLASS_ATLAS_LINKS,
  GLASS_ATLAS_MAP,
  GLASS_ATLAS_REASON,
  GLASS_ATLAS_ROUTE,
  GLASS_ATLAS_SECTIONS,
  GLASS_ATLAS_STACK,
  QUESTION_KINDS,
  type GlassAtlasSection,
} from "./glassAtlasData";

export default function GlassAtlas() {
  const [active, setActive] = useState<GlassAtlasSection>("overview");
  useWindowSection("glass-atlas", active, (section) => setActive(section as GlassAtlasSection));

  return (
    <AppFrame
      app="glass-atlas"
      label="Glass Atlas"
      sections={GLASS_ATLAS_SECTIONS}
      active={active}
      onSelect={setActive}
      roomyTabs
      action={{ label: "Open site", href: GLASS_ATLAS_LINKS.site.href }}
      fill={active === "overview"}
    >
      {active === "overview" && <LiveSite />}

      {active === "about" && (
        <>
          <AppHeader
            app="glass-atlas"
            title="Glass Atlas"
            lead={GLASS_ATLAS_LEAD}
          >
            <EvidenceGate />
          </AppHeader>
          <Body>
            <Section title="Why I made it">
              <p>{GLASS_ATLAS_REASON}</p>
            </Section>
            <Section title="Gaps">
              <Point {...GLASS_ATLAS_GAPS} />
            </Section>
            <Section title="How it answers" spot="highlights">
              <DisclosureGroup>
                {GLASS_ATLAS_HIGHLIGHTS.map((highlight) => (
                  <Disclosure
                    key={highlight.title}
                    title={highlight.title}
                    result={highlight.result}
                  >
                    <p>{highlight.detail}</p>
                  </Disclosure>
                ))}
              </DisclosureGroup>
            </Section>
            <Section title="Writing">
              <p>
                I write in Markdown with a live preview beside it. Typing{" "}
                <code className="font-mono text-[13px]">[[</code> links to another note, and those
                links help build the map of how the notes relate. I can ask for a critique of a
                draft before I publish it.
              </p>
            </Section>
          </Body>
        </>
      )}

      {active === "map" && (
        <>
          <PageTitle
            title={GLASS_ATLAS_MAP.title}
            lead={GLASS_ATLAS_MAP.lead}
          />
          <div className="mx-auto max-w-[920px] px-5 pb-8 pt-5 win-md:px-8">
            <NoteMap />
            <div className="mt-3">
              <Note>{GLASS_ATLAS_MAP.note}</Note>
            </div>
          </div>
        </>
      )}

      {active === "stack" && (
        <>
          <PageTitle
            title={GLASS_ATLAS_BUILT.title}
            lead={GLASS_ATLAS_BUILT.lead}
          />
          <Body>
            <Section title="Four kinds of question">
              <Facts items={QUESTION_KINDS} />
            </Section>
            <Section title="Where a question goes">
              <Route steps={GLASS_ATLAS_ROUTE} />
            </Section>
            <Section title="Built with">
              <StackList groups={GLASS_ATLAS_STACK} />
            </Section>
          </Body>
        </>
      )}

      {active === "links" && (
        <>
          <PageTitle title="The site and its source" />
          <Body>
            <Section title="Links">
              <LinkRows
                links={[
                  {
                    label: "The site",
                    address: GLASS_ATLAS_LINKS.site.label,
                    href: GLASS_ATLAS_LINKS.site.href,
                  },
                  {
                    label: "GitHub",
                    address: GLASS_ATLAS_LINKS.github.label,
                    href: GLASS_ATLAS_LINKS.github.href,
                  },
                ]}
              />
              <p>
                The site and its source are open to everyone. Only the writing desk needs a sign-in.
              </p>
            </Section>
          </Body>
        </>
      )}
    </AppFrame>
  );
}
