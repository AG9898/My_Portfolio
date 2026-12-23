"use client";

import { useEffect, useState } from "react";
import { GROUP } from "@/app/components/WindowContent/parts";
import { WEATHER_CLOCKS } from "./weatherData";

const formatLabTime = (now: Date, timeZone: string) =>
  new Intl.DateTimeFormat("en-US", { timeZone, hour: "numeric", minute: "2-digit" }).format(now);

/** Null until mounted: the server's clock would not match the visitor's. */
function useNow() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const timer = window.setInterval(() => setNow(new Date()), 15_000);
    return () => window.clearInterval(timer);
  }, []);

  return now;
}

/** Vancouver and Seoul with the time there now, for the page's opening. */
export default function LabClocks() {
  const now = useNow();

  return (
    <ul
      className={`grid divide-y divide-rule win-md:grid-cols-2 win-md:divide-x win-md:divide-y-0 ${GROUP}`}
    >
      {WEATHER_CLOCKS.map((lab) => (
        <li key={lab.city} className="px-3.5 py-3">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-[15px] font-semibold">{lab.city}</h2>
            <p className="min-h-[1.5em] text-[15px] tabular-nums">
              {now ? formatLabTime(now, lab.timeZone) : ""}
            </p>
          </div>
          <p className="mt-1 text-[13px] font-medium leading-[1.4]">{lab.lab}</p>
          <p className="text-[13px] leading-[1.45] text-ink-soft">{lab.detail}</p>
        </li>
      ))}
    </ul>
  );
}
