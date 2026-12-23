"use client";

// ─── AppFrame ─────────────────────────────────────────────────────────────────
// The inside of an app window: a toolbar with the app's sections, and one
// scrolling panel. It is the `win` container that win-sm/md/lg/xl measure, and
// it owns the window's only scroll container.

import { useId, useRef, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import type { AppId } from "../appMetadata";
import { MAIN_BUTTON } from "./parts";
import { SectionMenu, type FrameSection } from "./SectionNav";

interface AppFrameProps<Id extends string> {
  app: AppId;
  /** Names the section control for assistive technology. */
  label: string;
  sections: readonly FrameSection<Id>[];
  active: Id;
  onSelect: (id: Id) => void;
  /** The one place a visitor would go next, always in reach. */
  action?:
    | { label: string; href: string }
    | { label: string; onClick: (event: MouseEvent<HTMLButtonElement>) => void };
  /** Five or more sections need more room before the tabs fit. */
  roomyTabs?: boolean;
  /** Fills the panel instead of scrolling, for content that manages itself. */
  fill?: boolean;
  /** Kept mounted beside the panel, shown only when it is the active section. */
  persistent?: { id: Id; content: ReactNode };
  children: ReactNode;
}

const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";

export function AppFrame<Id extends string>({
  app,
  label,
  sections,
  active,
  onSelect,
  action,
  roomyTabs = false,
  fill = false,
  persistent,
  children,
}: AppFrameProps<Id>) {
  const idBase = useId();
  const tabRefs = useRef<Partial<Record<Id, HTMLButtonElement | null>>>({});
  const showsPersistent = persistent?.id === active;

  function handleTabKeys(event: KeyboardEvent) {
    const index = sections.findIndex((section) => section.id === active);
    const last = sections.length - 1;
    const next = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    onSelect(sections[next].id);
    tabRefs.current[sections[next].id]?.focus();
  }

  return (
    <div
      data-app-tint={app}
      className="win-container relative flex h-full flex-col overflow-hidden bg-paper text-ink"
    >
      <div className="flex h-11 shrink-0 items-center justify-between gap-3 border-b border-rule bg-bar px-3">
        <div
          role="tablist"
          aria-label={`${label} sections`}
          onKeyDown={handleTabKeys}
          className={`hidden rounded-lg bg-[var(--color-control-hover)] p-0.5 ${
            roomyTabs ? "win-md:flex" : "win-sm:flex"
          }`}
        >
          {sections.map((section) => {
            const selected = section.id === active;
            return (
              <button
                key={section.id}
                ref={(node) => {
                  tabRefs.current[section.id] = node;
                }}
                id={`${idBase}-tab-${section.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`${idBase}-panel`}
                tabIndex={selected ? 0 : -1}
                onClick={() => onSelect(section.id)}
                className={`h-6 whitespace-nowrap rounded-md px-2.5 text-[12px] win-lg:px-3.5 ${FOCUS} ${
                  selected
                    ? "bg-paper font-medium text-ink shadow-[0_1px_3px_rgba(0,0,0,0.25)]"
                    : "text-ink-soft hover:text-ink"
                }`}
              >
                {section.label}
              </button>
            );
          })}
        </div>

        <SectionMenu
          label={`${label} section`}
          sections={sections}
          active={active}
          onSelect={onSelect}
          className={roomyTabs ? "win-md:hidden" : "win-sm:hidden"}
        />

        {action && "onClick" in action && (
          <button type="button" data-frame-action onClick={action.onClick} className={MAIN_BUTTON}>
            {action.label}
          </button>
        )}
        {action && "href" in action && (
          <a href={action.href} target="_blank" rel="noopener noreferrer" className={MAIN_BUTTON}>
            {action.label}
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        )}
      </div>

      {persistent && (
        <div
          role={showsPersistent ? "tabpanel" : undefined}
          id={showsPersistent ? `${idBase}-panel` : undefined}
          aria-label={showsPersistent ? label : undefined}
          className={showsPersistent ? "min-h-0 flex-1" : "hidden"}
        >
          {persistent.content}
        </div>
      )}

      {/* Keyed so each section starts at its top. `relative` keeps absolutely
          positioned descendants from adding a second scrollbar. */}
      {!showsPersistent && (
        <div
          key={active}
          id={`${idBase}-panel`}
          role="tabpanel"
          aria-labelledby={`${idBase}-tab-${active}`}
          tabIndex={fill ? undefined : 0}
          className={`relative min-h-0 flex-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent ${
            fill ? "flex flex-col overflow-hidden" : "overflow-y-auto overflow-x-hidden"
          }`}
        >
          {children}
        </div>
      )}
    </div>
  );
}
