import { Note } from "@/app/components/WindowContent/parts";
import { WEATHER_COUNTS_NOTE, WEATHER_LABS } from "./weatherData";

/** Each lab and what it uses the platform for. */
export default function LabList() {
  return (
    <div data-guide-spot="labs" className="win-container text-[14px] leading-[1.6]">
      <dl className="divide-y divide-rule border-y border-rule">
        {WEATHER_LABS.map((lab) => (
          <div
            key={lab.name}
            className="grid gap-x-8 gap-y-1 py-3 win-md:grid-cols-[13rem_minmax(0,1fr)]"
          >
            <dt className="font-semibold">{lab.name}</dt>
            <dd className="max-w-[76ch]">{lab.use}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-2">
        <Note>{WEATHER_COUNTS_NOTE}</Note>
      </div>
    </div>
  );
}
