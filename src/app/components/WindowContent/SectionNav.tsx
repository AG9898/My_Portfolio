"use client";

// The two ways to move around a window besides tabs: a source list down the
// side when there is room, and a pop-up menu in the toolbar when there isn't.

import { ChevronsUpDown } from "lucide-react";

export interface FrameSection<Id extends string> {
  id: Id;
  label: string;
  count?: number;
}

interface SectionNavProps<Id extends string> {
  label: string;
  sections: readonly FrameSection<Id>[];
  active: Id;
  onSelect: (id: Id) => void;
}

export function SectionMenu<Id extends string>({
  label,
  sections,
  active,
  onSelect,
  className = "",
}: SectionNavProps<Id> & { className?: string }) {
  return (
    <label className={`relative flex min-w-0 items-center ${className}`}>
      <span className="sr-only">{label}</span>
      <select
        value={active}
        onChange={(event) => onSelect(event.target.value as Id)}
        className="h-7 min-w-0 cursor-default appearance-none rounded-md border border-rule bg-paper pl-2.5 pr-7 text-[12px] font-medium text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        {sections.map((section) => (
          <option key={section.id} value={section.id}>
            {section.label}
          </option>
        ))}
      </select>
      <ChevronsUpDown
        className="pointer-events-none absolute right-2 h-3.5 w-3.5 text-ink-soft"
        aria-hidden="true"
      />
    </label>
  );
}

/** Shown from 720px of window. Pair it with a SectionMenu below that. */
export function SourceList<Id extends string>({
  label,
  sections,
  active,
  onSelect,
}: SectionNavProps<Id>) {
  return (
    <nav
      aria-label={label}
      className="hidden w-44 shrink-0 border-r border-rule bg-paper-raised p-2.5 win-lg:block"
    >
      <ul className="space-y-0.5">
        {sections.map((section) => {
          const selected = section.id === active;
          return (
            <li key={section.id}>
              <button
                type="button"
                aria-current={selected ? "true" : undefined}
                onClick={() => onSelect(section.id)}
                className={`flex h-7 w-full items-center justify-between gap-2 rounded-md px-2.5 text-left text-[13px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  selected
                    ? "bg-accent-strong text-white"
                    : "text-ink hover:bg-[var(--color-control-hover)]"
                }`}
              >
                <span className="truncate">{section.label}</span>
                {section.count !== undefined && (
                  <span className={`tabular-nums ${selected ? "text-white" : "text-ink-soft"}`}>
                    {section.count}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
