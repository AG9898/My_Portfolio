import { GROUP } from "@/app/components/WindowContent/parts";
import { BFR_HOSTING_USAGE } from "./bfrData";

/** One month's use against what the plan covers. The scale is shared by both rows. */
export default function HostingUsage() {
  const max = Math.max(...BFR_HOSTING_USAGE.map((row) => row.used));

  return (
    <figure className={`${GROUP} p-4`}>
      <figcaption>
        <p className="font-medium">One month of database hosting</p>
        <p className="text-[12px] text-ink-soft">
          Measured on Supabase, 14 October to 14 November 2026. The line marks what the plan
          includes.
        </p>
      </figcaption>
      <dl className="mt-4 space-y-3.5">
        {BFR_HOSTING_USAGE.map((row) => (
          <div key={row.label}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-3">
              <dt className="text-[13px]">{row.label}</dt>
              <dd className="text-[13px] tabular-nums text-ink-soft">
                {row.used} GB used, {row.included} GB included
              </dd>
            </div>
            <div className="relative mt-1.5 h-3" aria-hidden="true">
              <div
                className="h-full rounded-[3px] bg-system-red"
                style={{ width: `${(row.used / max) * 100}%` }}
              />
              <div
                className="absolute -bottom-1 -top-1 w-0.5 bg-ink"
                style={{ left: `${(row.included / max) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </dl>
    </figure>
  );
}
