"use client";

// The résumé from resume.json, set for a screen. The phone number is left out on
// purpose: it is in the PDF for someone who asks for that.

import { Download } from "lucide-react";
import resume from "@/data/resume";
import { EDUCATION_NOTE } from "@/app/about/aboutData";
import { formatDateRange } from "@/app/components/CV/resumeFormat";
import { PUSH_BUTTON } from "@/app/components/WindowContent/parts";
import { placeProps } from "../pagePlaces";
import { Sheet } from "../Sheet";

const ROW = "grid gap-x-10 gap-y-1 py-4 text-[15px] leading-[1.55] md:grid-cols-[9.5rem_minmax(0,1fr)]";
const DATES = "tabular-nums text-ink-soft";

export default function CvSection() {
  return (
    <Sheet
      app="cv"
      title="CV"
      action={
        <a href="/cv.pdf" download className={PUSH_BUTTON}>
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          Download the PDF
        </a>
      }
    >
      <p className="max-w-[62ch] text-pretty text-[16px] leading-[1.6]">{resume.work[0].summary}</p>

      <div {...placeProps("cv", "experience")} data-guide-spot="experience" className="mt-5">
        <h3 className="sr-only">Experience</h3>
        <ol className="divide-y divide-rule border-t border-rule">
          {resume.work.map((job, index) => (
            <li
              key={`${job.name}-${job.startDate}`}
              data-guide-spot={index === 0 ? "current-role" : undefined}
              className={ROW}
            >
              <p className={DATES}>
                {formatDateRange(job.startDate, job.endDate)}
              </p>
              <div className="max-w-[46em]">
                <h4 className="text-[16px] font-semibold">
                  {job.position}, {job.name}
                </h4>
                {job.highlights?.length ? (
                  <ul className="mt-1.5 list-disc space-y-1.5 pl-4 marker:text-ink-soft">
                    {job.highlights.map((highlight) => (
                      <li key={highlight}>{highlight}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-ink-soft">{job.summary}</p>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div
        {...placeProps("cv", "education")}
        data-guide-spot="education"
        className="border-y border-rule"
      >
        <h3 className="sr-only">Education</h3>
        {resume.education.map((school) => (
          <div key={school.institution} className={ROW}>
            <p className={DATES}>
              {formatDateRange(school.startDate, school.endDate)}
            </p>
            <div className="max-w-[46em]">
              <h4 className="text-[16px] font-semibold">
                {school.studyType}, {school.area}
              </h4>
              <p className="text-ink-soft">
                {school.institution}. {EDUCATION_NOTE}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div {...placeProps("cv", "skills")} data-guide-spot="skills" className={`${ROW} pb-0`}>
        <h3 className="text-[16px] font-semibold">Skills</h3>
        <dl className="grid max-w-[46em] gap-x-10 gap-y-3 md:grid-cols-2">
          {resume.skills.map((group) => (
            <div key={group.name}>
              <dt className="font-medium">{group.name}</dt>
              <dd className="text-ink-soft">{group.keywords.join(", ")}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Sheet>
  );
}
