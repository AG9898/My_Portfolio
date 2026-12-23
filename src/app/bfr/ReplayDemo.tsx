"use client";

// A small model of BFR's reward check: the browser sends only the seed and the
// inputs, and the server plays the battle again. Not the game's own code.

import { useState } from "react";
import { GROUP, PUSH_BUTTON } from "@/app/components/WindowContent/parts";

const MOVES = [
  { name: "Attack", min: 40, max: 80 },
  { name: "Attack", min: 40, max: 80 },
  { name: "Skill", min: 120, max: 200 },
  { name: "Attack", min: 40, max: 80 },
] as const;

const FORGED_TOTAL = 99_999;
const FIRST_SEED = 4821;

/** mulberry32: the same seed always gives the same rolls. */
function createRoller(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
}

function playBattle(seed: number) {
  const roll = createRoller(seed);
  const hits = MOVES.map((move) => move.min + Math.floor(roll() * (move.max - move.min + 1)));
  return { hits, total: hits.reduce((sum, hit) => sum + hit, 0) };
}

const format = (value: number) => value.toLocaleString("en-US");

function BattleColumn({
  title,
  hits,
  total,
  forged = false,
}: {
  title: string;
  hits: number[];
  total: number;
  forged?: boolean;
}) {
  return (
    <div className={`min-w-0 px-3.5 py-3 ${GROUP}`}>
      <h3 className="font-medium">{title}</h3>
      <ol className="mt-1.5 text-ink-soft">
        {MOVES.map((move, index) => (
          <li key={index} className="flex justify-between gap-3">
            <span>{move.name}</span>
            <span className="tabular-nums">{hits[index]}</span>
          </li>
        ))}
      </ol>
      <p className="mt-1.5 flex justify-between gap-3 border-t border-rule pt-1.5 font-medium">
        <span>{forged ? "Claimed" : "Total"}</span>
        <span className={`tabular-nums ${forged ? "text-tint-ink" : ""}`}>{format(total)}</span>
      </p>
    </div>
  );
}

export default function ReplayDemo() {
  const [seed, setSeed] = useState(FIRST_SEED);
  const [forged, setForged] = useState(false);
  const { hits, total } = playBattle(seed);

  return (
    <div>
      <div className="grid gap-2.5 win-sm:grid-cols-2">
        <BattleColumn
          title="In the browser"
          hits={hits}
          total={forged ? FORGED_TOTAL : total}
          forged={forged}
        />
        <BattleColumn title="Replayed on the server" hits={hits} total={total} />
      </div>
      <p className="mt-3" aria-live="polite">
        {forged
          ? `The browser says ${format(FORGED_TOTAL)}. The server never reads that number: it replays the moves, gets ${format(total)}, and rewards ${format(total)}.`
          : `Seed ${seed} gives the same rolls in both places, so both reach ${format(total)}.`}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          className={PUSH_BUTTON}
          onClick={() => setForged((current) => !current)}
        >
          {forged ? "Undo the cheat" : "Try to cheat"}
        </button>
        <button
          type="button"
          className={PUSH_BUTTON}
          onClick={() => {
            setSeed((current) => (current * 31 + 7) % 10_000);
            setForged(false);
          }}
        >
          New battle
        </button>
      </div>
    </div>
  );
}
