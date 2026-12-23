import { GROUP } from "@/app/components/WindowContent/parts";
import { BFR_INVOCATIONS } from "./bfrData";

const formatCount = (value: number) => value.toLocaleString("en-US");

const formatShort = (value: number) =>
  value >= 1_000_000 ? `${(value / 1_000_000).toFixed(1)}M` : `${Math.round(value / 1000)}k`;

/** The week the menus were rebuilt, in server calls a day. */
export default function InvocationsChart() {
  const max = Math.max(...BFR_INVOCATIONS.map((day) => day.value));

  return (
    <figure data-guide-spot="chart" className={`${GROUP} p-4`}>
      <figcaption>
        <p className="font-medium">Server calls a day</p>
        <p className="text-[12px] text-ink-soft">
          Vercel function invocations, 14–20 October 2026. The static menus shipped during the 15th.
        </p>
      </figcaption>

      <div className="mt-5 flex h-44 items-end gap-1.5 win-md:h-52 win-md:gap-3" aria-hidden="true">
        {BFR_INVOCATIONS.map((day) => (
          <div key={day.day} className="flex h-full min-w-0 flex-1 flex-col justify-end">
            <span className="mb-1 text-center text-[11px] tabular-nums win-md:text-[12px]">
              {formatShort(day.value)}
            </span>
            <div
              className={`rounded-t-[3px] ${day.phase === "before" ? "bg-ink-soft opacity-50" : "bg-system-red"}`}
              style={{ height: `${(day.value / max) * 84}%` }}
            />
          </div>
        ))}
      </div>
      <div
        className="mt-0 flex gap-1.5 border-t border-rule pt-1.5 win-md:gap-3"
        aria-hidden="true"
      >
        {BFR_INVOCATIONS.map((day) => (
          <span
            key={day.day}
            className="min-w-0 flex-1 text-center text-[11px] text-ink-soft win-md:text-[12px]"
          >
            {day.day.split(" ")[0]}
            <span className="hidden win-md:inline"> {day.day.split(" ")[1]}</span>
          </span>
        ))}
      </div>

      <table className="sr-only">
        <caption>Vercel function invocations per day</caption>
        <thead>
          <tr>
            <th scope="col">Day</th>
            <th scope="col">Invocations</th>
          </tr>
        </thead>
        <tbody>
          {BFR_INVOCATIONS.map((day) => (
            <tr key={day.day}>
              <td>{day.day}</td>
              <td>{formatCount(day.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
