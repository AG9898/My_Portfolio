"use client";

// A shortened copy of the platform's backwards digit span: same digits, timing,
// and marking, four trials instead of fourteen. Nothing is stored or sent.

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { GROUP, MAIN_BUTTON, PUSH_BUTTON } from "@/app/components/WindowContent/parts";

const LENGTHS = [3, 4, 5, 6];
const DIGIT_MS = 1000;
const GAP_MS = 100;

type Phase = "ready" | "watching" | "answering" | "done";

/** Digits 1 to 9 with no repeats, as in the real task. */
function makeSequence(length: number) {
  const pool = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  return Array.from({ length }, () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
}

export default function DigitSpan() {
  const [phase, setPhase] = useState<Phase>("ready");
  const [trial, setTrial] = useState(0);
  const [sequence, setSequence] = useState<number[]>([]);
  const [shown, setShown] = useState<number | null>(null);
  const [answer, setAnswer] = useState<number[]>([]);
  const [results, setResults] = useState<boolean[]>([]);
  const padRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (phase !== "watching") return;
    const timers = sequence.flatMap((digit, index) => {
      const start = 400 + index * (DIGIT_MS + GAP_MS);
      return [
        window.setTimeout(() => setShown(digit), start),
        window.setTimeout(() => setShown(null), start + DIGIT_MS),
      ];
    });
    timers.push(
      window.setTimeout(() => setPhase("answering"), 400 + sequence.length * (DIGIT_MS + GAP_MS)),
    );
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [phase, sequence]);

  function startTrial(next: number) {
    setTrial(next);
    setSequence(makeSequence(LENGTHS[next]));
    setAnswer([]);
    setShown(null);
    setPhase("watching");
    // Keeps typed digits in the task when the pressed button goes away.
    padRef.current?.focus({ preventScroll: true });
  }

  function start() {
    setResults([]);
    startTrial(0);
  }

  function enter(digit: number) {
    setAnswer((current) => (current.length < sequence.length ? [...current, digit] : current));
  }

  function submit() {
    if (answer.length === 0) return;
    const correct = answer.join() === [...sequence].reverse().join();
    setResults((current) => [...current, correct]);
    if (trial + 1 < LENGTHS.length) startTrial(trial + 1);
    else setPhase("done");
  }

  function handleKeys(event: KeyboardEvent) {
    if (phase !== "answering") return;
    if (/^[1-9]$/.test(event.key)) enter(Number(event.key));
    else if (event.key === "Backspace") setAnswer((current) => current.slice(0, -1));
    else if (event.key === "Enter" && event.target === event.currentTarget) submit();
    else return;
    event.preventDefault();
  }

  const correctCount = results.filter(Boolean).length;
  const longest = Math.max(0, ...LENGTHS.filter((_, index) => results[index]));

  return (
    <div
      ref={padRef}
      tabIndex={-1}
      onKeyDown={handleKeys}
      role="group"
      aria-label="Backwards digit span, a short sample"
      data-guide-spot="digit-span"
      className={`focus-visible:outline-none ${GROUP}`}
    >
      <div className="flex items-center justify-between border-b border-rule px-3.5 py-2 text-[13px]">
        <span className="font-medium">Backwards digit span</span>
        <span className="text-ink-soft">
          {phase === "ready" ? "4 trials" : phase === "done" ? "End" : `Trial ${trial + 1} of 4`}
        </span>
      </div>

      <div className="flex min-h-[236px] flex-col items-center justify-center gap-4 px-3.5 py-5 text-center">
        {phase === "ready" && (
          <>
            <p className="max-w-[36ch]">
              Watch each digit as it appears. Then enter the sequence in backwards order.
            </p>
            <p className="text-ink-soft">1 2 3 4 5 becomes 5 4 3 2 1</p>
            <button type="button" onClick={start} className={MAIN_BUTTON}>
              Start
            </button>
          </>
        )}

        {phase === "watching" && (
          <p className="text-[64px] font-semibold leading-none tabular-nums" aria-live="assertive">
            {shown ?? <span className="sr-only">Watch</span>}
          </p>
        )}

        {phase === "answering" && (
          <>
            <p
              className="min-h-[36px] text-[26px] font-semibold tracking-[0.2em] tabular-nums"
              aria-live="polite"
            >
              {answer.length > 0 ? (
                answer.join("")
              ) : (
                <span className="text-[14px] font-normal tracking-normal text-ink-soft">
                  Last digit first
                </span>
              )}
            </p>
            <div className="grid grid-cols-5 gap-1.5 win-sm:grid-cols-9">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => (
                <button
                  key={digit}
                  type="button"
                  onClick={() => enter(digit)}
                  className={`${PUSH_BUTTON} h-9 w-9 justify-center text-[15px]`}
                >
                  {digit}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setAnswer((current) => current.slice(0, -1))}
                className={PUSH_BUTTON}
              >
                Delete
              </button>
              <button type="button" onClick={submit} className={MAIN_BUTTON}>
                Submit
              </button>
            </div>
          </>
        )}

        {phase === "done" && (
          <>
            <p className="text-[17px] font-semibold" role="status">
              {correctCount} of 4 correct
            </p>
            <p className="text-ink-soft">
              {longest > 0
                ? `Longest sequence reversed: ${longest} digits`
                : "None reversed this time"}
            </p>
            <button type="button" onClick={start} className={PUSH_BUTTON}>
              Try again
            </button>
          </>
        )}
      </div>
    </div>
  );
}
