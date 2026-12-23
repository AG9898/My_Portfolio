"use client";

import { useState } from "react";
import resume from "@/data/resume";
import { formatDateRange } from "@/app/components/CV/resumeFormat";
import { useWindowSection } from "@/app/components/View/SiteNavigator";
import { AppFrame } from "@/app/components/WindowContent/AppFrame";
import { Body, PageTitle, Section } from "@/app/components/WindowContent/parts";
import SeenIn from "./SeenIn";
import { ABOUT_PARTS, EDUCATION_NOTE, getAboutPart, type AboutSection } from "./aboutData";

export default function About() {
  const [active, setActive] = useState<AboutSection>("about");
  useWindowSection("about", active, (section) => setActive(section as AboutSection));
  const part = getAboutPart(active);

  return (
    <AppFrame
      app="about"
      label="About Aden"
      sections={ABOUT_PARTS}
      active={active}
      onSelect={setActive}
      roomyTabs
    >
      <PageTitle title={part.title} lead={part.lead} />
      <Body>
        {part.entries.map((entry) => (
          <Section key={entry.title} title={entry.title}>
            {entry.text && <p>{entry.text}</p>}
            {entry.list && (
              <ul className="list-disc space-y-1.5 pl-4 marker:text-tint-ink">
                {entry.list.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
            {entry.seenIn && <SeenIn app={entry.seenIn.app}>{entry.seenIn.text}</SeenIn>}
          </Section>
        ))}

        {active === "my-path" &&
          resume.work.map((job) => (
            <Section
              key={`${job.name}-${job.startDate}`}
              title={formatDateRange(job.startDate, job.endDate)}
            >
              <h3 className="font-semibold">
                {job.position}, {job.name}
              </h3>
              {job.highlights?.length ? (
                <ul className="list-disc space-y-1.5 pl-4 marker:text-tint-ink">
                  {job.highlights.map((highlight) => (
                    <li key={highlight}>{highlight}</li>
                  ))}
                </ul>
              ) : (
                <p>{job.summary}</p>
              )}
            </Section>
          ))}
        {active === "my-path" &&
          resume.education.map((school) => (
            <Section
              key={school.institution}
              title={formatDateRange(school.startDate, school.endDate)}
            >
              <h3 className="font-semibold">
                {school.studyType}, {school.area}
              </h3>
              <p>
                {school.institution}. {EDUCATION_NOTE}
              </p>
            </Section>
          ))}
      </Body>
    </AppFrame>
  );
}
