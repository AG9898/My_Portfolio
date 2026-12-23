"use client"

import { useState } from "react"
import { useWindowSection } from "@/app/components/View/SiteNavigator"
import { AppFrame } from "@/app/components/WindowContent/AppFrame"
import {
  Body,
  CommandLine,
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
} from "@/app/components/WindowContent/parts"
import AttentionDemo from "./AttentionDemo"
import ClooWorkspaceSimulator from "./ClooWorkspaceSimulator"
import DetachDemo from "./DetachDemo"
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
  CLOO_SECTIONS,
  CLOO_STACK,
  CLOO_STATUS_FACTS,
  CLOO_STATUS_TITLE,
  type ClooSection,
} from "./clooData"

export default function ClooPage() {
  const [active, setActive] = useState<ClooSection>("workspace")
  useWindowSection("cloo", active, (section) => setActive(section as ClooSection))

  return (
    <AppFrame
      app="cloo"
      label="Cloo"
      sections={CLOO_SECTIONS}
      active={active}
      onSelect={setActive}
      roomyTabs
      action={{ label: "GitHub", href: CLOO_LINKS.github.href }}
      persistent={{
        id: "workspace",
        content: (
          <div className="relative flex h-full flex-col overflow-y-auto">
            <p className="shrink-0 border-b border-rule px-3 py-1.5 text-[12px] leading-[1.45] text-ink-soft">
              {CLOO_PROJECT.label}. Cloo itself is {CLOO_PROJECT.status.toLowerCase()} and runs on{" "}
              {CLOO_PROJECT.platform}.{" "}
              <TextButton onClick={() => setActive("overview")}>What it is</TextButton>
            </p>
            <div className="min-h-[260px] flex-1 [color-scheme:dark]">
              <ClooWorkspaceSimulator />
            </div>
          </div>
        ),
      }}
    >
      {active === "overview" && (
        <>
          <AppHeader app="cloo" title="Cloo" lead={CLOO_PROJECT.lead}>
            <DetachDemo />
          </AppHeader>
          <Body>
            <Section title="What works today" spot="cloo-overview">
              <p>{CLOO_PROJECT.overview}</p>
              <p>{CLOO_PROJECT.audience}</p>
              <TextButton onClick={() => setActive("workspace")}>Try the simulation</TextButton>
            </Section>
            <Section title="How it behaves">
              {CLOO_NOTES.map((point) => (
                <Point key={point.title} {...point} />
              ))}
            </Section>
          </Body>
        </>
      )}

      {active === "features" && (
        <>
          <PageTitle title={CLOO_ATTENTION.title} />
          <Body>
            <Section title="The attention queue">
              <p>{CLOO_ATTENTION.text}</p>
              <AttentionDemo />
              <Note>{CLOO_ATTENTION.note}</Note>
            </Section>
            <Section title="Features" spot="cloo-features">
              <dl className="space-y-5">
                {CLOO_FEATURES.map((feature) => (
                  <div key={feature.title}>
                    <dt className="font-medium">{feature.title}</dt>
                    <dd className="text-tint-ink">{feature.result}</dd>
                    <dd className="mt-1 text-ink-soft">{feature.detail}</dd>
                  </div>
                ))}
              </dl>
            </Section>
          </Body>
        </>
      )}

      {active === "stack" && (
        <>
          <PageTitle
            title={CLOO_BUILT.title}
            lead={CLOO_BUILT.lead}
          />
          <Body>
            <Section title="How it fits together">
              <Route steps={CLOO_ROUTE} />
            </Section>
            <Section title="Built with" spot="cloo-stack">
              <StackList groups={CLOO_STACK} />
            </Section>
          </Body>
        </>
      )}

      {active === "status" && (
        <>
          <PageTitle title={CLOO_STATUS_TITLE} />
          <Body>
            <Section title="Today" spot="cloo-status">
              <Facts items={CLOO_STATUS_FACTS} />
            </Section>
            <Section title="Install">
              <CommandLine command={CLOO_INSTALL} />
              <Note>{CLOO_INSTALL_NOTE}</Note>
            </Section>
            <Section title="Source">
              <LinkRows
                links={[
                  {
                    label: "GitHub",
                    address: CLOO_LINKS.github.label,
                    href: CLOO_LINKS.github.href,
                  },
                ]}
              />
            </Section>
          </Body>
        </>
      )}
    </AppFrame>
  )
}
