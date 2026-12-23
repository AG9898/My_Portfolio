"use client";

// Weather & Wellness: the account beside one of the tasks, then the labs that
// share the platform and what each one uses it for.

import {
  Disclosure,
  DisclosureGroup,
  Point,
  Route,
  StackList,
} from "@/app/components/WindowContent/parts";
import Screenshot from "@/app/components/WindowContent/Screenshot";
import DigitSpan from "@/app/weather/DigitSpan";
import LabList from "@/app/weather/LabList";
import {
  WEATHER_BUILT,
  WEATHER_LEAD,
  WEATHER_LINKS,
  WEATHER_NOTES,
  WEATHER_REASON,
  WEATHER_ROUTE,
  WEATHER_RUN,
  WEATHER_SHOTS,
  WEATHER_STACK,
  WEATHER_STEPS,
  WEATHER_TASK,
} from "@/app/weather/weatherData";
import { placeProps } from "../pagePlaces";
import { Account, FactLink, FoldPart, Piece, Sheet, SheetFold } from "../Sheet";

export default function WeatherSection() {
  return (
    <Sheet
      app="weather"
      title="Weather & Wellness"
      folds={
        <>
          <SheetFold app="weather" section="features" title="How a study runs">
            <p className="max-w-[62ch] text-ink-soft">{WEATHER_RUN.lead}</p>
            <div className="max-w-[640px]">
              <Screenshot {...WEATHER_SHOTS.card} />
            </div>
            <ol className="space-y-8">
              {WEATHER_STEPS.map((step, index) => (
                <li
                  key={step.title}
                  className="grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-3"
                >
                  <span
                    className="font-semibold tabular-nums text-tint-ink"
                    aria-hidden="true"
                  >
                    {index + 1}
                  </span>
                  <div className="max-w-[68ch] space-y-3">
                    <h4 className="text-[16px] font-semibold">{step.title}</h4>
                    <p>{step.text}</p>
                    {step.more && (
                      <DisclosureGroup>
                        <Disclosure title={step.more.title}>
                          <p>{step.more.detail}</p>
                        </Disclosure>
                      </DisclosureGroup>
                    )}
                    {step.shot && <Screenshot {...step.shot} />}
                  </div>
                </li>
              ))}
            </ol>
          </SheetFold>
          <SheetFold app="weather" section="stack" title="How it's built">
            <p className="max-w-[62ch] text-ink-soft">
              {WEATHER_BUILT.lead}
            </p>
            <FoldPart title="Where a session goes">
              <Route steps={WEATHER_ROUTE} />
            </FoldPart>
            <FoldPart title="Built with">
              <StackList groups={WEATHER_STACK} />
            </FoldPart>
          </SheetFold>

        </>
      }
    >
      <div className="grid items-start gap-x-12 gap-y-7 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Account app="weather">
          <p>{WEATHER_LEAD}</p>
          <p>{WEATHER_REASON}</p>
          {WEATHER_NOTES.map((point) => (
            <Point key={point.title} {...point} />
          ))}
        </Account>
        <div {...placeProps("weather", "task")}>
          <Piece title={`One of the tasks: ${WEATHER_TASK.title.toLowerCase()}`} lead={WEATHER_TASK.lead} note={WEATHER_TASK.note}>
            <DigitSpan />
          </Piece>
        </div>
      </div>
      <div className="mt-6">
        <LabList />
      </div>
      <p className="mt-3 text-[14px]">
        <FactLink href={WEATHER_LINKS.site.href}>{WEATHER_LINKS.site.label}</FactLink>
      </p>
    </Sheet>
  );
}
