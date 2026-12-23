"use client";

// A sample session that can be scrubbed, to show what a PigeonCoop record holds.
// Drawn for this page; not a capture of the app.

import { useEffect, useState } from "react";
import { Pause, Play, SkipBack, StepBack, StepForward } from "lucide-react";
import {
  QUIET_STEP,
  SESSION_RECORDS,
  SESSION_TRACKS,
  type TrackId,
  type TrackState,
} from "./pigeonData";

const LAST_STEP = SESSION_RECORDS.length;
const STEP_MS = 1100;

const FILL: Record<TrackState, string> = {
  idle: "",
  active: "bg-pigeon-run",
  done: "bg-pigeon-done",
  quiet: "pigeon-gap",
  waiting: "bg-pigeon-paused",
};

const TEXT: Record<TrackState, string> = {
  idle: "text-pigeon-muted",
  active: "text-pigeon-run",
  done: "text-pigeon-done",
  quiet: "text-pigeon-text",
  waiting: "text-pigeon-paused",
};

interface Track {
  id: TrackId;
  name: string;
  label: string;
  state: TrackState;
  /** The state to draw at each record so far. A finished track is drawn once. */
  cells: TrackState[];
}

function getTracks(step: number): Track[] {
  return SESSION_TRACKS.map(({ id, name, before }) => {
    let state: TrackState = "idle";
    let label = before;
    const cells = SESSION_RECORDS.slice(0, step).map((record) => {
      const change = record.changes.find((candidate) => candidate.track === id);
      if (!change) return state === "done" ? "idle" : state;
      state = change.state;
      label = change.label;
      return state;
    });
    return { id, name, label, state, cells };
  });
}

const CONTROL =
  "flex h-8 w-8 max-md:h-10 max-md:w-10 shrink-0 items-center justify-center rounded-md text-pigeon-text hover:bg-pigeon-node disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pigeon-run";

export default function SessionReplay() {
  const [step, setStep] = useState(QUIET_STEP);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setTimeout(() => {
      setStep((current) => Math.min(current + 1, LAST_STEP));
      if (step + 1 >= LAST_STEP) setIsPlaying(false);
    }, STEP_MS);
    return () => window.clearTimeout(timer);
  }, [isPlaying, step]);

  const record = step > 0 ? SESSION_RECORDS[step - 1] : null;

  function goTo(next: number) {
    setIsPlaying(false);
    setStep(Math.max(0, Math.min(LAST_STEP, next)));
  }

  function togglePlay() {
    if (!isPlaying && step === LAST_STEP) setStep(0);
    setIsPlaying((current) => !current);
  }

  return (
    <figure>
      <div className="overflow-hidden rounded-[10px] bg-pigeon-canvas text-pigeon-text">
        <ul className="px-3 py-2 win-md:px-4 win-md:py-3" aria-label="The session at this point">
          {getTracks(step).map((track) => (
            <li
              key={track.id}
              className="grid grid-cols-[6.75rem_minmax(0,1fr)] items-center gap-x-3 border-b border-pigeon-line/50 py-1.5 last:border-b-0 win-md:grid-cols-[13.5rem_minmax(0,1fr)]"
            >
              <p className="text-[12px] leading-[1.35] win-md:flex win-md:justify-between win-md:gap-3 win-md:text-[13px]">
                <span className="block font-medium">{track.name}</span>
                <span className={`block ${TEXT[track.state]}`}>{track.label}</span>
              </p>
              <div
                className="relative grid h-4"
                style={{ gridTemplateColumns: `repeat(${LAST_STEP}, minmax(0, 1fr))` }}
                aria-hidden="true"
              >
                {track.cells.map((state, index) => (
                  <span
                    key={index}
                    className={`${FILL[state]} ${
                      track.cells[index - 1] !== state ? "rounded-l-[3px]" : ""
                    } ${track.cells[index + 1] !== state ? "mr-0.5 rounded-r-[3px]" : ""}`}
                  />
                ))}
                <span
                  className="absolute -bottom-1.5 -top-1.5 w-px bg-pigeon-text"
                  style={{ left: `calc(${(step / LAST_STEP) * 100}% - 1px)` }}
                />
              </div>
            </li>
          ))}
        </ul>

        <div className="border-t border-pigeon-line px-3 pb-2 pt-2.5 win-md:px-4">
          <p
            className="flex min-h-[3em] flex-wrap content-start items-baseline gap-x-2 text-[13px] font-medium win-md:min-h-[1.5em]"
            aria-live={isPlaying ? "off" : "polite"}
          >
            {record ? record.text : "Nothing recorded yet"}
            {record && (
              <span className="font-mono text-[12px] font-normal text-pigeon-muted">
                {record.from}
              </span>
            )}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-1">
            <button
              type="button"
              className={CONTROL}
              onClick={() => goTo(0)}
              disabled={step === 0}
              aria-label="Back to the start"
            >
              <SkipBack className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              className={CONTROL}
              onClick={() => goTo(step - 1)}
              disabled={step === 0}
              aria-label="Previous record"
            >
              <StepBack className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              className={CONTROL}
              onClick={togglePlay}
              aria-label={isPlaying ? "Pause" : "Play the session"}
            >
              {isPlaying ? (
                <Pause className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Play className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              className={CONTROL}
              onClick={() => goTo(step + 1)}
              disabled={step === LAST_STEP}
              aria-label="Next record"
            >
              <StepForward className="h-4 w-4" aria-hidden="true" />
            </button>
            <input
              type="range"
              min={0}
              max={LAST_STEP}
              value={step}
              onChange={(change) => goTo(Number(change.target.value))}
              aria-label="Position in the session"
              aria-valuetext={
                record ? `Record ${step} of ${LAST_STEP}: ${record.text}` : "Before the session"
              }
              className="mx-2 h-8 min-w-12 flex-1 cursor-pointer accent-pigeon-run focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pigeon-run"
            />
            <span className="w-11 shrink-0 text-right text-[12px] tabular-nums text-pigeon-muted">
              {step} / {LAST_STEP}
            </span>
          </div>
        </div>
      </div>
      <figcaption className="mt-2 text-[12px] leading-[1.5] text-ink-soft">
        A made-up session, drawn for this page to show what the record holds. Drag the slider to go
        back through it.
      </figcaption>
    </figure>
  );
}
