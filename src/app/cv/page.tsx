"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Download, ZoomIn, ZoomOut } from "lucide-react";
import ResumeRenderer from "@/app/components/CV/ResumeRenderer";
import { MAIN_BUTTON, PUSH_BUTTON } from "@/app/components/WindowContent/parts";
import { useWindowSection } from "@/app/components/View/SiteNavigator";
import { SectionMenu, SourceList } from "@/app/components/WindowContent/SectionNav";

const PDF_URL = "/cv.pdf";

const SECTIONS = [
  { id: "contact", label: "Contact" },
  { id: "experience", label: "Experience" },
  { id: "education", label: "Education" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Technical Skills" },
] as const;

type CvSection = (typeof SECTIONS)[number]["id"];

const ZOOM_STEPS = [1, 1.2, 1.4, 1.7, 2] as const;
const SCROLL_MARGIN = 16;

export default function CV() {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<CvSection>("contact");
  const [zoomStep, setZoomStep] = useState(1);
  const zoom = ZOOM_STEPS[zoomStep];

  function getOffset(id: CvSection) {
    const scroller = scrollerRef.current;
    const section = scroller?.querySelector(`#${id}`);
    if (!scroller || !section) return null;
    const box = scroller.getBoundingClientRect();
    // The window grows out of its icon, so at first everything measures small.
    const scale = box.height / scroller.offsetHeight || 1;
    return (section.getBoundingClientRect().top - box.top) / scale + scroller.scrollTop;
  }

  function goTo(id: CvSection) {
    const offset = getOffset(id);
    if (offset === null) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    scrollerRef.current?.scrollTo({
      top: offset - SCROLL_MARGIN,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }

  function updateActive() {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    if (scroller.scrollTop === 0) {
      setActive("contact");
      return;
    }
    // The last section is often too short to reach the top.
    if (scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2) {
      setActive(SECTIONS[SECTIONS.length - 1].id);
      return;
    }
    // Just below where goTo stops. Further down, a short section would be passed over.
    const line = scroller.scrollTop + SCROLL_MARGIN * 2;
    const passed = SECTIONS.filter((section) => (getOffset(section.id) ?? Infinity) <= line);
    setActive(passed[passed.length - 1]?.id ?? "contact");
  }

  useEffect(updateActive, [zoom]);
  useWindowSection("cv", active, (section) => goTo(section as CvSection));

  return (
    <div className="win-container relative flex h-full flex-col overflow-hidden bg-paper text-ink">
      <div className="flex h-11 shrink-0 items-center gap-2 border-b border-rule bg-bar px-3">
        <SectionMenu
          label="Go to section"
          sections={SECTIONS}
          active={active}
          onSelect={goTo}
          className="win-lg:hidden"
        />
        <div role="group" aria-label="Zoom" className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => setZoomStep((step) => step - 1)}
            disabled={zoomStep === 0}
            aria-label="Zoom out"
            className={`${PUSH_BUTTON} disabled:opacity-40`}
          >
            <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <span
            className="hidden w-11 text-center text-[12px] tabular-nums text-ink-soft win-sm:block"
            aria-live="polite"
          >
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoomStep((step) => step + 1)}
            disabled={zoomStep === ZOOM_STEPS.length - 1}
            aria-label="Zoom in"
            className={`${PUSH_BUTTON} disabled:opacity-40`}
          >
            <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <a
          href={PDF_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open the PDF in a new tab"
          className={`${PUSH_BUTTON} ml-auto`}
        >
          <span className="hidden win-md:inline">Open PDF</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
        <a href={PDF_URL} download aria-label="Download the PDF" className={MAIN_BUTTON}>
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden win-md:inline">Download</span>
        </a>
      </div>

      <div className="flex min-h-0 flex-1">
        <SourceList label="CV sections" sections={SECTIONS} active={active} onSelect={goTo} />
        {/* `relative` is load-bearing: it keeps absolutely positioned text inside
            the résumé from adding a second scrollbar to the window. */}
        <div
          ref={scrollerRef}
          data-scrolls-to-sections
          onScroll={updateActive}
          className="relative min-w-0 flex-1 overflow-y-auto bg-paper-raised p-3 win-md:p-5"
        >
          <div style={{ zoom }}>
            <ResumeRenderer />
          </div>
        </div>
      </div>
    </div>
  );
}
