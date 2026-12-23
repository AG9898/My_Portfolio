"use client";

import { useId, useState } from "react";
import { GROUP } from "@/app/components/WindowContent/parts";
import { EVIDENCE_LEVELS, type EvidenceId } from "./glassAtlasData";

/** What the chat does with a question, depending on what the notes cover. */
export default function EvidenceGate() {
  const name = useId();
  const [selected, setSelected] = useState<EvidenceId>("none");
  const level =
    EVIDENCE_LEVELS.find((candidate) => candidate.id === selected) ?? EVIDENCE_LEVELS[0];
  const steps = [
    { label: "The search finds", value: level.found, stops: false },
    { label: "The language model", value: level.model, stops: selected === "none" },
    { label: "The visitor sees", value: level.reply, stops: false },
  ];

  return (
    <div>
      <fieldset>
        <legend className="text-[14px] font-medium">
          A visitor asks a question. How well do my notes cover it?
        </legend>
        <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-2">
          {EVIDENCE_LEVELS.map((option) => (
            <label key={option.id} className="flex items-center gap-2 text-[14px]">
              <input
                type="radio"
                name={name}
                value={option.id}
                checked={selected === option.id}
                onChange={() => setSelected(option.id)}
                className="h-4 w-4 accent-accent-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
              />
              {option.label}
            </label>
          ))}
        </div>
      </fieldset>

      <dl
        className={`mt-4 grid divide-y divide-rule win-md:grid-cols-3 win-md:divide-x win-md:divide-y-0 ${GROUP}`}
        aria-live="polite"
      >
        {steps.map((step) => (
          <div key={step.label} className="px-3.5 py-3 win-md:min-h-[92px]">
            <dt className="text-[12px] text-ink-soft">{step.label}</dt>
            <dd
              className={`mt-1 text-[14px] font-medium leading-[1.4] ${step.stops ? "text-tint-ink" : ""}`}
            >
              {step.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
