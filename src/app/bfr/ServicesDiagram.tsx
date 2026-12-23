"use client";

// How BFR's services connect: the browser, Cloudflare and Supabase from top to
// bottom, on five lanes. Each arrow keeps one lane, so none of them cross.

import { useState } from "react";
import { GROUP } from "@/app/components/WindowContent/parts";
import {
  BFR_FLOWS,
  BFR_PARTS,
  BFR_SERVICES,
  type BfrFlow,
  type BfrPart,
} from "./bfrData";

type Selection = { kind: "part"; id: BfrPart } | { kind: "flow"; id: BfrFlow };

interface PickerProps {
  /** Nothing is chosen at first, and the summary shows. */
  selection: Selection | null;
  onSelect: (selection: Selection) => void;
}

const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";

const touches = (flow: BfrFlow, part: BfrPart) =>
  BFR_FLOWS[flow].from === part || BFR_FLOWS[flow].to === part;

function Part({
  id,
  className = "",
  selection,
  onSelect,
}: PickerProps & { id: BfrPart; className?: string }) {
  const isSelected = selection?.kind === "part" && selection.id === id;
  const isEnd = selection?.kind === "flow" && touches(selection.id, id);

  return (
    <button
      type="button"
      aria-pressed={isSelected}
      onClick={() => onSelect({ kind: "part", id })}
      className={`min-h-10 min-w-0 rounded-md border px-0.5 py-1 font-medium ${FOCUS} ${
        isSelected
          ? "border-accent-strong bg-accent-strong text-white"
          : `bg-[var(--color-button)] hover:brightness-95 ${isEnd ? "border-tint-ink" : "border-rule"}`
      } ${className}`}
    >
      {BFR_PARTS[id].name}
    </button>
  );
}

function Head({ up = false }: { up?: boolean }) {
  return (
    <svg
      viewBox="0 0 10 7"
      className={`h-[7px] w-2.5 shrink-0 fill-current ${up ? "" : "rotate-180"}`}
      aria-hidden="true"
    >
      <path d="M5 0 10 7H0z" />
    </svg>
  );
}

function Flow({
  id,
  up = false,
  className = "",
  selection,
  onSelect,
}: PickerProps & { id: BfrFlow; /** Points at the box above. */ up?: boolean; className?: string }) {
  const flow = BFR_FLOWS[id];
  const isSelected = selection?.kind === "flow" && selection.id === id;
  const isLinked = isSelected || (selection?.kind === "part" && touches(id, selection.id));
  const line = <span className="min-h-2 w-0.5 flex-1 bg-current" aria-hidden="true" />;

  return (
    <button
      type="button"
      aria-pressed={isSelected}
      onClick={() => onSelect({ kind: "flow", id })}
      className={`group/flow flex min-w-0 flex-col items-center rounded-md ${FOCUS} ${
        isLinked ? "text-tint-ink" : "text-ink-soft"
      } ${className}`}
    >
      {(up || flow.isTwoWay) && <Head up />}
      {line}
      <span
        className={`my-0.5 rounded py-0.5 win-sm:px-1 ${
          isSelected
            ? "bg-accent-strong text-white"
            : "text-ink group-hover/flow:bg-[var(--color-control-hover)]"
        }`}
      >
        {flow.name}
        <span className="sr-only">
          , {flow.isTwoWay ? "between" : "from"} {BFR_PARTS[flow.from].name.toLowerCase()}{" "}
          {flow.isTwoWay ? "and" : "to"} {BFR_PARTS[flow.to].name.toLowerCase()}
        </span>
      </span>
      {line}
      {(!up || flow.isTwoWay) && <Head />}
    </button>
  );
}

const BOX = "grid gap-1 rounded-lg border border-rule bg-paper p-1 pt-0.5";

export default function ServicesDiagram({ title }: { /** Where nothing above names it. */ title?: string }) {
  const [selection, setSelection] = useState<Selection | null>(null);
  const picker = { selection, onSelect: setSelection };
  const chosen =
    selection && (selection.kind === "part" ? BFR_PARTS[selection.id] : BFR_FLOWS[selection.id]);

  return (
    <figure data-guide-spot="services" className={`win-container ${GROUP}`}>
      {title && <h3 className="px-3 pt-2 text-[14px] font-semibold">{title}</h3>}
      <div
        role="group"
        aria-label={BFR_SERVICES.title}
        className="mx-auto grid max-w-[560px] grid-cols-5 gap-x-1 p-2 text-center text-[12px] leading-[1.25] win-sm:text-[13px]"
      >
        <div className={`col-span-5 grid-cols-5 ${BOX}`}>
          <p className="col-span-5 text-ink-soft">Browser</p>
          <Part id="engine" {...picker} />
          <Part id="site" className="col-span-4" {...picker} />
        </div>

        <Flow id="moves" className="col-start-1 row-start-2 h-16" {...picker} />
        <Flow id="page-data" up className="col-start-2 row-start-2" {...picker} />
        <Flow id="pages" up className="col-start-3 row-start-2" {...picker} />
        <Flow id="direct" className="col-start-4 row-span-3 row-start-2" {...picker} />
        <Flow id="account" className="col-start-5 row-span-3 row-start-2" {...picker} />

        <div className={`col-span-3 col-start-1 row-start-3 grid-cols-3 ${BOX}`}>
          <p className="col-span-3 text-ink-soft">Cloudflare</p>
          <Part id="server" className="col-span-2" {...picker} />
          <Part id="files" {...picker} />
        </div>

        <Flow id="rewards" className="col-start-1 row-start-4 h-16" {...picker} />
        <Flow id="read" up className="col-start-2 row-start-4" {...picker} />

        <div className={`col-span-5 row-start-5 grid-cols-5 ${BOX}`}>
          <p className="col-span-5 text-ink-soft">Supabase</p>
          <Part id="database" className="col-span-4" {...picker} />
          <Part id="signin" {...picker} />
        </div>
      </div>

      <figcaption className="border-t border-rule px-3 py-2 text-[13px] leading-[1.5]">
        <p data-needs-scripts className="min-h-[6em] win-sm:min-h-[3em]" aria-live="polite">
          {chosen ? (
            <>
              <strong className="font-semibold">{chosen.name}.</strong> {chosen.detail}
            </>
          ) : (
            <>
              {BFR_SERVICES.lead} <span className="text-ink-soft">{BFR_SERVICES.hint}</span>
            </>
          )}
        </p>
        <noscript>
          <p>{BFR_SERVICES.lead}</p>
          <dl className="mt-2 space-y-1">
            {[...Object.values(BFR_PARTS), ...Object.values(BFR_FLOWS)].map((item) => (
              <div key={item.name}>
                <dt className="inline font-semibold">{item.name}. </dt>
                <dd className="inline">{item.detail}</dd>
              </div>
            ))}
          </dl>
        </noscript>
      </figcaption>
    </figure>
  );
}
