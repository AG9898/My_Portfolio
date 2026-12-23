"use client";

// The page's contents: a floating list beside the text when there is room, and a
// menu in the bar when there isn't. Both are plain links to the sections.

import { ChevronDown } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import resume from "@/data/resume";
import { PROJECTS } from "@/app/projects/projectsData";
import AppIcon from "../AppIcon";
import type { AppId } from "../appMetadata";
import { getPageUrl, getPlaceId } from "./pagePlaces";
import { scrollToPlace } from "./pageScroll";

interface ListItem {
  app: AppId;
  label: string;
}

/** In reading order. */
export const PAGE_CONTENTS: ListItem[][] = [
  [{ app: "home", label: resume.basics.name }],
  PROJECTS.map(({ app, name }) => ({ app, label: name })),
  [
    { app: "about", label: "About" },
    { app: "cv", label: "CV" },
    { app: "contact", label: "Contact" },
  ],
];

export function PlaceLink({
  app,
  className,
  isCurrent = false,
  tabIndex,
  onGo,
  children,
}: {
  app: AppId;
  className?: string;
  isCurrent?: boolean;
  tabIndex?: number;
  onGo?: () => void;
  children?: ReactNode;
}) {
  return (
    <a
      tabIndex={tabIndex}
      href={`#${getPlaceId({ app })}`}
      aria-current={isCurrent ? "true" : undefined}
      className={className}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        onGo?.();
        const url = getPageUrl({ app });
        if (url !== window.location.pathname + window.location.hash) {
          window.history.pushState(null, "", url);
        }
        scrollToPlace({ app }, { focus: true });
      }}
    >
      {children}
    </a>
  );
}

function Items({ active, onGo, roomy }: { active: AppId; onGo?: () => void; roomy?: boolean }) {
  return PAGE_CONTENTS.map((group, index) => (
    <ul key={index} className={index > 0 ? "mt-1.5 border-t border-glass-edge pt-1.5" : ""}>
      {group.map(({ app, label }) => (
        <li key={app}>
          <PlaceLink
            app={app}
            isCurrent={app === active}
            onGo={onGo}
            className={`flex items-center gap-3 rounded-lg px-2 text-label-primary hover:bg-[var(--color-control-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent ${
              roomy ? "h-11 text-[16px]" : "h-8 text-[14px]"
            } ${app === active ? "bg-[var(--color-control-hover)] font-semibold" : ""}`}
          >
            <AppIcon app={app} size={roomy ? 28 : 22} />
            {label}
          </PlaceLink>
        </li>
      ))}
    </ul>
  ));
}

export function SectionList({ active }: { active: AppId }) {
  return (
    <nav
      aria-label="Sections"
      className="glass fixed left-[max(16px,calc((100vw-1520px)/2+16px))] top-[60px] z-30 hidden max-h-[calc(100vh-76px)] w-[216px] overflow-y-auto rounded-xl border border-glass-edge p-1.5 lg:block"
    >
      <Items active={active} />
    </nav>
  );
}

export function ContentsMenu({ active }: { active: AppId }) {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    function handleKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setIsOpen(false);
      buttonRef.current?.focus();
    }
    function handleOutside(event: Event) {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false);
    }
    window.addEventListener("keydown", handleKey);
    window.addEventListener("pointerdown", handleOutside);
    window.addEventListener("focusin", handleOutside);
    return () => {
      window.removeEventListener("keydown", handleKey);
      window.removeEventListener("pointerdown", handleOutside);
      window.removeEventListener("focusin", handleOutside);
    };
  }, [isOpen]);

  return (
    <div ref={rootRef} data-needs-scripts className="lg:hidden">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls="page-contents"
        onClick={() => setIsOpen((open) => !open)}
        className="flex h-11 items-center gap-1 rounded-md px-2 text-[14px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent md:h-8"
      >
        Contents
        <ChevronDown
          className={`h-4 w-4 transition-transform duration-150 motion-reduce:transition-none ${isOpen ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>
      {isOpen && (
        <nav
          id="page-contents"
          aria-label="Sections"
          className="absolute right-3 top-[50px] max-h-[calc(100dvh-64px)] w-[min(280px,calc(100vw-24px))] overflow-y-auto rounded-xl border border-glass-edge bg-paper p-1.5 shadow-[0_18px_60px_rgba(0,0,0,0.35)]"
        >
          <Items active={active} onGo={() => setIsOpen(false)} roomy />
        </nav>
      )}
    </div>
  );
}
