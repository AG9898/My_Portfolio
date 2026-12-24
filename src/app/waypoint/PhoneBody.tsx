// A phone, drawn so it stays sharp at any width. Not any maker's phone: no logo
// and no name. Its screen is 393 by 852, the size the demo is laid out for.

import type { ReactNode, Ref } from "react";

export const SCREEN_WIDTH = 393;
export const SCREEN_HEIGHT = 852;

/** The whole drawing: the screen, a 12px frame, and room for the side buttons. */
const WIDTH = 421;
const HEIGHT = 876;
const LEFT = (WIDTH - SCREEN_WIDTH) / 2;
const TOP = (HEIGHT - SCREEN_HEIGHT) / 2;

const percent = (part: number, whole: number) => `${(part / whole) * 100}%`;

const SCREEN_BOX = {
  left: percent(LEFT, WIDTH),
  top: percent(TOP, HEIGHT),
  width: percent(SCREEN_WIDTH, WIDTH),
  height: percent(SCREEN_HEIGHT, HEIGHT),
  borderRadius: `${percent(50, SCREEN_WIDTH)} / ${percent(50, SCREEN_HEIGHT)}`,
};

export default function PhoneBody({
  screenRef,
  className = "",
  children,
}: {
  screenRef?: Ref<HTMLSpanElement>;
  /**
   * Sets the width. The height follows. Give it a shadow with `shadow-*`: a
   * `drop-shadow` filter off screen makes WebKit paint a box in the page's top
   * left corner.
   */
  className?: string;
  children: ReactNode;
}) {
  return (
    // Spans, so a button can hold it.
    <span
      className={`relative block shrink-0 rounded-[15.2%/7.3%] ${className}`}
      style={{ aspectRatio: `${WIDTH} / ${HEIGHT}` }}
    >
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <g fill="#4b5056">
          <rect x="0" y="152" width="4" height="30" rx="1.5" />
          <rect x="0" y="212" width="4" height="58" rx="1.5" />
          <rect x="0" y="284" width="4" height="58" rx="1.5" />
          <rect x="417" y="236" width="4" height="92" rx="1.5" />
        </g>
        <rect x="2" y="0" width="417" height="876" rx="62" fill="#7d848c" />
        <rect x="3" y="1" width="415" height="874" rx="61" fill="#33383e" />
        <rect x="5" y="3" width="411" height="870" rx="59" fill="#000" />
      </svg>
      <span ref={screenRef} className="absolute block isolate overflow-hidden bg-black" style={SCREEN_BOX}>
        {children}
        {/* The camera and the home bar belong to the phone, so the app leaves them room. */}
        <svg
          viewBox={`0 0 ${SCREEN_WIDTH} ${SCREEN_HEIGHT}`}
          className="pointer-events-none absolute inset-0 z-10 h-full w-full"
          aria-hidden="true"
        >
          <rect x="140.5" y="12" width="112" height="32" rx="16" fill="#000" />
          <circle cx="236" cy="28" r="5.5" fill="#12161f" />
          <circle cx="236" cy="28" r="2.4" fill="#253047" />
        </svg>
        <svg
          viewBox={`0 0 ${SCREEN_WIDTH} ${SCREEN_HEIGHT}`}
          className="pointer-events-none absolute inset-0 z-10 h-full w-full mix-blend-difference"
          aria-hidden="true"
        >
          <rect x="129.5" y="839" width="134" height="5" rx="2.5" fill="#d8d8d8" />
        </svg>
      </span>
    </span>
  );
}
