"use client";

import resume from "@/data/resume";
import AppIcon from "./components/AppIcon";
import type { AppId } from "./components/appMetadata";
import { useOpenApp } from "./components/WindowManager/useOpenApp";
import { INTRO } from "./homeData";
import { PROJECTS } from "./projects/projectsData";

const PLACES: { id: AppId; label: string; meta: string }[] = [
  { id: "cv", label: "CV", meta: "One page, with a PDF" },
  { id: "about", label: "About", meta: "My path and how I work" },
  { id: "contact", label: "Contact", meta: "Email, GitHub, LinkedIn" },
];

const ROW =
  "flex w-full items-center rounded-[10px] text-left hover:bg-[var(--color-control-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";

export default function Home() {
  const openApp = useOpenApp();

  return (
    <div className="win-container relative h-full overflow-y-auto bg-paper text-ink">
      <div className="min-h-full win-lg:grid win-lg:grid-cols-[19rem_minmax(0,1fr)]">
        <section className="bg-paper-raised px-6 pb-6 pt-8 win-lg:border-r win-lg:border-rule">
          <h1 className="text-[28px] font-semibold leading-[1.1] tracking-[-0.02em]">
            {resume.basics.name}
          </h1>
          <div className="mt-3 max-w-[52ch] space-y-3 text-[14px] leading-[1.55]">
            <p>{INTRO.what}</p>
            <p className="text-ink-soft">{INTRO.now}</p>
          </div>

          <ul className="-mx-2 mt-5 space-y-0.5">
            {PLACES.map((place) => (
              <li key={place.id}>
                <button
                  type="button"
                  onClick={() => openApp(place.id)}
                  className={`${ROW} gap-3 px-2 py-1.5`}
                >
                  <AppIcon app={place.id} size={36} />
                  <span className="min-w-0 leading-[1.35]">
                    <span className="block text-[14px] font-medium">{place.label}</span>
                    <span className="block text-[12px] text-ink-soft">{place.meta}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <div className="px-4 pb-8 pt-7 win-md:px-6">
          <section>
            <div className="flex items-baseline justify-between gap-3 px-2.5">
              <h2 className="text-[15px] font-semibold">What I&apos;ve built</h2>
              <button
                type="button"
                onClick={() => openApp("projects")}
                className="rounded-sm text-[13px] font-medium text-tint-ink underline decoration-from-font underline-offset-[3px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                Browse all
              </button>
            </div>
            <ul className="mt-2">
              {PROJECTS.map((project) => (
                <li key={project.app}>
                  <button
                    type="button"
                    onClick={() => openApp(project.app)}
                    className={`${ROW} gap-3.5 px-2.5 py-2`}
                  >
                    <AppIcon app={project.app} size={48} />
                    <span className="min-w-0 leading-[1.4]">
                      <span className="block text-[14px] font-medium">{project.name}</span>
                      <span className="block text-[13px] text-ink-soft">{project.summary}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-6 border-t border-rule px-2.5 pt-5">
            <h2 className="text-[15px] font-semibold">What I work with</h2>
            <dl className="mt-2.5 space-y-2 text-[13px] leading-[1.5]">
              {resume.skills.map((group) => (
                <div
                  key={group.name}
                  className="win-md:grid win-md:grid-cols-[8.5rem_minmax(0,1fr)] win-md:gap-x-4"
                >
                  <dt className="font-medium">{group.name}</dt>
                  <dd className="text-ink-soft">{group.keywords.join(", ")}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </div>
    </div>
  );
}
