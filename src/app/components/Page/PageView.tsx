"use client";

// ─── PageView ─────────────────────────────────────────────────────────────────
// The portfolio opened up for reading: one page with a section for each app.
// Sections draw the same data and demos as the windows, never copies of them.
// Rules: docs/ARCHITECTURE.md, "Two Views".

import { useEffect, useState } from "react";
import type { AppId } from "../appMetadata";
import Opening from "./Opening";
import PageBar from "./PageBar";
import { getPageUrl, placeProps } from "./pagePlaces";
import { getReadingPlace } from "./pageScroll";
import { SectionList } from "./SectionList";
import AboutSection from "./sections/AboutSection";
import BfrSection from "./sections/BfrSection";
import BuddySection from "./sections/BuddySection";
import ClooSection from "./sections/ClooSection";
import ContactSection from "./sections/ContactSection";
import CvSection from "./sections/CvSection";
import GlassAtlasSection from "./sections/GlassAtlasSection";
import PigeonSection from "./sections/PigeonSection";
import WaypointSection from "./sections/WaypointSection";
import WeatherSection from "./sections/WeatherSection";

/** Follows the reader: which section is on screen, and the address that matches. */
function useReadingApp(): AppId {
  const [active, setActive] = useState<AppId>("home");

  useEffect(() => {
    let frame = 0;
    let current: AppId | null = null;

    function update() {
      frame = 0;
      const { app } = getReadingPlace();
      if (app === current) return;
      const isFirst = current === null;
      current = app;
      setActive(app);
      // Arriving must not rewrite the address someone followed.
      if (isFirst) return;
      // Passing Next's own state back keeps this out of its router.
      window.history.replaceState(window.history.state, "", getPageUrl({ app }));
    }
    function schedule() {
      if (!frame) frame = window.requestAnimationFrame(update);
    }

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return active;
}

export default function PageView() {
  const active = useReadingApp();

  return (
    <div data-page-view className="relative text-ink">
      <a
        href="#projects"
        className="fixed left-3 top-[-60px] z-50 rounded-md bg-accent-strong px-3 py-2 text-[14px] font-medium text-white focus:top-2"
      >
        Skip to projects
      </a>
      <PageBar active={active} />
      <SectionList active={active} />
      <main>
        <Opening />
        <div data-page-sheets className="relative py-3 shadow-[0_-10px_36px_rgba(0,0,0,0.22)] max-lg:pb-20 md:py-6">
          <div className="page-veil absolute inset-0" data-even="" aria-hidden="true" />
          <div {...placeProps("projects")} className="relative">
            <BfrSection />
            <WeatherSection />
            <WaypointSection />
            <PigeonSection />
            <ClooSection />
            <GlassAtlasSection />
            <BuddySection />
          </div>
          <AboutSection />
          <CvSection />
          <ContactSection />
        </div>
      </main>
    </div>
  );
}
