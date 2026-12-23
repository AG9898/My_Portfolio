"use client";

import { useState } from "react";
import { GROUP } from "@/app/components/WindowContent/parts";
import { SAMPLE_RECORDS } from "./pigeonData";

/** Sample records, in the shape the project's own schemas give them. */
export default function RecordInspector() {
  const [selected, setSelected] = useState(SAMPLE_RECORDS[0].id);
  const record = SAMPLE_RECORDS.find((candidate) => candidate.id === selected) ?? SAMPLE_RECORDS[0];

  return (
    <div
      className={`grid overflow-hidden win-md:grid-cols-[13rem_minmax(0,1fr)] ${GROUP}`}
      data-guide-spot="inspector"
    >
      <ol className="border-b border-rule p-2 win-md:space-y-0.5 win-md:border-b-0 win-md:border-r">
        {SAMPLE_RECORDS.map((candidate) => {
          const isSelected = candidate.id === selected;
          return (
            <li key={candidate.id}>
              <button
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelected(candidate.id)}
                className={`flex h-7 w-full max-md:h-10 items-center rounded-md px-2.5 text-left text-[13px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent ${
                  isSelected
                    ? "bg-accent-strong text-white"
                    : "hover:bg-[var(--color-control-hover)]"
                }`}
              >
                {candidate.name}
              </button>
            </li>
          );
        })}
      </ol>

      <div className="min-w-0 px-4 py-3.5 win-md:min-h-[250px]" aria-live="polite">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
          <h3 className="font-semibold">{record.name}</h3>
          <p className="font-mono text-[12px] text-ink-soft">{record.tag}</p>
        </div>
        <p className="text-[13px] leading-[1.5] text-ink-soft">{record.purpose}</p>
        <dl className="mt-3 divide-y divide-rule border-t border-rule font-mono text-[12px]">
          {record.fields.map((field) => (
            <div
              key={field.label}
              className="grid grid-cols-[7.75rem_minmax(0,1fr)] gap-x-3 py-1.5"
            >
              <dt className="text-ink-soft">{field.label}</dt>
              <dd className="min-w-0 break-words">{field.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
