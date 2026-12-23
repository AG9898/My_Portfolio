"use client";

// A clip of the game. The still shows first, and stays if the clip can't load.
// Nothing plays, or downloads beyond the still, until it's asked for.

import { useId } from "react";
import { BFR_GAMEPLAY } from "./bfrData";

export default function GameplayVideo({ className = "" }: { className?: string }) {
  const id = useId();

  return (
    <figure className={`w-full text-[12px] leading-[1.5] ${className}`}>
      {/* Above the video, so it's read before anyone reaches the play button. */}
      <p id={`${id}-warning`} className="mb-1.5 font-semibold">
        {BFR_GAMEPLAY.warning}
      </p>
      <video
        controls
        muted
        playsInline
        preload="none"
        src={BFR_GAMEPLAY.src}
        poster={BFR_GAMEPLAY.poster}
        width={BFR_GAMEPLAY.width}
        height={BFR_GAMEPLAY.height}
        aria-label="BFR gameplay"
        aria-describedby={`${id}-warning ${id}-description`}
        className="block h-auto w-full rounded-[10px] bg-black ring-1 ring-rule focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      />
      <figcaption id={`${id}-description`} className="mt-2 text-ink-soft">
        {BFR_GAMEPLAY.description}
      </figcaption>
    </figure>
  );
}
