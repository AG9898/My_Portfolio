"use client";

// The published notes and the links between them, copied from the site's public
// /api/note-graph on NOTE_MAP_DATE. Positions were set by hand for this page.

import { useState } from "react";
import { GROUP } from "@/app/components/WindowContent/parts";
import { AUTHORED_LINKS, NOTES, NOTE_URL, SIMILAR_LINKS, type NoteId } from "./glassAtlasData";

type Point = {
  x: number;
  y: number;
  /** Where the title sits when below the dot would put it on a link. */
  above?: boolean;
  shift?: number;
};
interface Layout {
  width: number;
  height: number;
  at: Record<NoteId, Point>;
}

const WIDE: Layout = {
  width: 660,
  height: 350,
  at: {
    inspiration: { x: 84, y: 50 },
    integration: { x: 268, y: 96, above: true },
    persistent: { x: 116, y: 196, shift: -30 },
    terminal: { x: 268, y: 290 },
    infinite: { x: 452, y: 60, above: true },
    docs: { x: 556, y: 176, shift: 32 },
    loop: { x: 440, y: 278 },
  },
};

const NARROW: Layout = {
  width: 300,
  height: 420,
  at: {
    inspiration: { x: 60, y: 28 },
    infinite: { x: 206, y: 48, above: true },
    integration: { x: 104, y: 122 },
    docs: { x: 252, y: 196, shift: -14 },
    persistent: { x: 62, y: 248 },
    loop: { x: 178, y: 316, shift: 26 },
    terminal: { x: 88, y: 376 },
  },
};

/** Bends similarity links so they don't sit on top of an authored one. */
function bend(from: Point, to: Point) {
  const x = (from.x + to.x) / 2 + (to.y - from.y) * 0.14;
  const y = (from.y + to.y) / 2 - (to.x - from.x) * 0.14;
  return `M${from.x} ${from.y}Q${x} ${y} ${to.x} ${to.y}`;
}

const touches = (link: readonly [NoteId, NoteId], id: NoteId) => link.includes(id);

export default function NoteMap() {
  const [showAuthored, setShowAuthored] = useState(true);
  const [showSimilar, setShowSimilar] = useState(true);
  const [active, setActive] = useState<NoteId | null>(null);

  const visible = [...(showAuthored ? AUTHORED_LINKS : []), ...(showSimilar ? SIMILAR_LINKS : [])];
  const isNear = (id: NoteId) =>
    active === null ||
    id === active ||
    visible.some((link) => touches(link, active) && touches(link, id));
  const isLinkNear = (link: readonly [NoteId, NoteId]) => active === null || touches(link, active);
  const note = NOTES.find((candidate) => candidate.id === active);
  const neighbours = active ? NOTES.filter((other) => other.id !== active && isNear(other.id)) : [];

  const draw = (layout: Layout, className: string) => (
    <svg
      viewBox={`0 0 ${layout.width} ${layout.height}`}
      className={`h-auto w-full ${className}`}
      role="group"
      aria-label="Map of the notes. Each one opens on Glass Atlas."
    >
      <g fill="none" aria-hidden="true">
        {showSimilar &&
          SIMILAR_LINKS.map((link) => (
            <path
              key={link.join()}
              d={bend(layout.at[link[0]], layout.at[link[1]])}
              strokeWidth="1.5"
              strokeDasharray="6 5"
              opacity={isLinkNear(link) ? 0.8 : 0.15}
              className="stroke-ink-soft"
            />
          ))}
        {showAuthored &&
          AUTHORED_LINKS.map((link) => (
            <path
              key={link.join()}
              d={`M${layout.at[link[0]].x} ${layout.at[link[0]].y}L${layout.at[link[1]].x} ${layout.at[link[1]].y}`}
              strokeWidth="2"
              opacity={isLinkNear(link) ? 1 : 0.15}
              className="stroke-tint-ink"
            />
          ))}
      </g>
      {NOTES.map((entry) => {
        const { x, y, above, shift = 0 } = layout.at[entry.id];
        const top = above ? y - entry.lines.length * 14 - 2 : y + 24;
        return (
          <a
            key={entry.id}
            href={`${NOTE_URL}/${entry.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={entry.title}
            onPointerEnter={() => setActive(entry.id)}
            onPointerLeave={() => setActive(null)}
            onFocus={() => setActive(entry.id)}
            onBlur={() => setActive(null)}
            className="group/note focus:outline-none"
          >
            {/* A larger target than the dot itself */}
            <rect
              x={x + shift - 60}
              y={above ? y - 40 : y - 14}
              width="120"
              height="54"
              fill="transparent"
            />
            <circle
              cx={x}
              cy={y}
              r="12"
              fill="none"
              strokeWidth="2.5"
              className="stroke-accent opacity-0 group-focus-visible/note:opacity-100"
            />
            <circle cx={x} cy={y} r={entry.id === active ? 9 : 7} className="fill-tint-ink" />
            <text
              textAnchor="middle"
              fontSize="12"
              strokeWidth="8"
              paintOrder="stroke"
              strokeLinejoin="round"
              className={`stroke-paper-raised ${isNear(entry.id) ? "fill-ink" : "fill-ink-soft"}`}
            >
              {entry.lines.map((line, index) => (
                <tspan key={line} x={x + shift} y={top + index * 14}>
                  {line}
                </tspan>
              ))}
            </text>
          </a>
        );
      })}
    </svg>
  );

  return (
    <figure className={GROUP} data-guide-spot="note-map">
      <div className="flex flex-wrap gap-x-5 gap-y-1.5 border-b border-rule px-3.5 py-2 text-[13px]">
        {[
          { label: "Links I wrote", on: showAuthored, set: setShowAuthored },
          { label: "Similar in meaning", on: showSimilar, set: setShowSimilar },
        ].map((toggle) => (
          <label key={toggle.label} className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={toggle.on}
              onChange={(event) => toggle.set(event.target.checked)}
              className="h-4 w-4 accent-accent-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            />
            {toggle.label}
          </label>
        ))}
      </div>
      <div className="p-2">
        {draw(WIDE, "hidden win-md:block")}
        {draw(NARROW, "mx-auto max-w-[360px] win-md:hidden")}
      </div>
      <figcaption className="min-h-[54px] border-t border-rule px-3.5 py-2 text-[13px] leading-[1.45] text-ink-soft">
        {note ? (
          <>
            <span className="font-medium text-ink">{note.title}.</span>{" "}
            {neighbours.length > 0
              ? `Next to ${neighbours.map((other) => other.title).join("; ")}`
              : "No links showing"}
          </>
        ) : (
          "Point at a note, or tab to it, to see what it connects to. Open one to read it."
        )}
      </figcaption>
    </figure>
  );
}
