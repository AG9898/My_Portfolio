"use client";

import { useState } from "react";
import { GROUP } from "@/app/components/WindowContent/parts";
import { BFR_ACTIVITY } from "./bfrData";

const MEASURES = [
  { id: "battles", label: "Battles" },
  { id: "players", label: "New players" },
] as const;

type Measure = (typeof MEASURES)[number]["id"];

/** Two weeks of BFR's public daily totals. The slider reads out one day. */
export default function ActivityChart() {
  const [measure, setMeasure] = useState<Measure>("battles");
  const [selected, setSelected] = useState(BFR_ACTIVITY.length - 1);
  const max = Math.max(...BFR_ACTIVITY.map((day) => day[measure]));
  const day = BFR_ACTIVITY[selected];
  const label = measure === "battles" ? "battles" : "new players";

  return (
    <figure className={`${GROUP} p-4`} data-guide-spot="activity">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p aria-live="polite">
          <span className="font-medium tabular-nums">{day[measure].toLocaleString("en-US")}</span>{" "}
          <span className="text-ink-soft">
            {label} on {day.day}
          </span>
        </p>
        <fieldset className="flex rounded-lg bg-[var(--color-control-hover)] p-0.5">
          <legend className="sr-only">Show</legend>
          {MEASURES.map((option) => (
            <label key={option.id} className="relative">
              <input
                type="radio"
                name="bfr-activity"
                checked={measure === option.id}
                onChange={() => setMeasure(option.id)}
                className="peer absolute inset-0 opacity-0"
              />
              <span className="flex h-6 items-center rounded-md px-2.5 text-[12px] text-ink-soft peer-checked:bg-paper peer-checked:font-medium peer-checked:text-ink peer-checked:shadow-[0_1px_3px_rgba(0,0,0,0.25)] peer-focus-visible:ring-2 peer-focus-visible:ring-accent">
                {option.label}
              </span>
            </label>
          ))}
        </fieldset>
      </div>

      <div
        className="mt-4 flex h-32 items-end gap-1 border-b border-rule win-md:h-40 win-md:gap-2"
        aria-hidden="true"
      >
        {BFR_ACTIVITY.map((entry, index) => (
          <div
            key={entry.day}
            onClick={() => setSelected(index)}
            className="flex h-full flex-1 items-end"
          >
            <div
              className={`w-full rounded-t-[3px] ${index === selected ? "bg-system-red" : "bg-ink-soft opacity-50"}`}
              style={{ height: `${(entry[measure] / max) * 100}%` }}
            />
          </div>
        ))}
      </div>
      <input
        type="range"
        min={0}
        max={BFR_ACTIVITY.length - 1}
        value={selected}
        onChange={(event) => setSelected(Number(event.target.value))}
        aria-label="Day"
        aria-valuetext={`${day.day}: ${day[measure].toLocaleString("en-US")} ${label}`}
        className="mt-2 h-6 w-full accent-accent-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      />
      <div className="flex justify-between text-[12px] text-ink-soft" aria-hidden="true">
        <span>{BFR_ACTIVITY[0].day}</span>
        <span>{BFR_ACTIVITY[BFR_ACTIVITY.length - 1].day}</span>
      </div>
    </figure>
  );
}
