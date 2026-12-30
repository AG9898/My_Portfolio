"use client";

import { useEffect, useRef, useState } from "react";
import AppIcon from "@/app/components/AppIcon";
import { answerFrame } from "@/app/components/Guide/guideReturn";
import { GLASS_ATLAS_LINKS } from "./glassAtlasData";

/** The real site in a frame. It allows framing only from this portfolio's domains. */
export default function LiveSite() {
  const [loaded, setLoaded] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);

  // A question asked in there opens in a new tab, with the guide's conversation.
  useEffect(() => answerFrame(() => frame.current?.contentWindow), []);

  return (
    <div className="relative min-h-0 flex-1 bg-paper">
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center">
        <AppIcon app="glass-atlas" size={76} />
        <p className="text-[14px]">
          Opening{" "}
          <a
            href={GLASS_ATLAS_LINKS.site.href}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-sm underline underline-offset-[3px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {GLASS_ATLAS_LINKS.site.label}
          </a>
        </p>
      </div>
      <iframe
        ref={frame}
        title="Glass Atlas"
        src={GLASS_ATLAS_LINKS.site.href}
        onLoad={() => setLoaded(true)}
        className={`absolute inset-0 h-full w-full border-0 ${loaded ? "" : "opacity-0"}`}
        sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
        loading="lazy"
      />
    </div>
  );
}
