"use client";

// ─── Sheet ────────────────────────────────────────────────────────────────────
// One part of the page, complete in itself: a sheet of paper on the wallpaper
// with its own edges, and the rest of its detail folded along the bottom.
// Aim for one laptop screen while closed. Each section lays out its own inside,
// so sheets differ by what they hold and never by size of type or colour.

import { Fragment, type ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import AppIcon from "../AppIcon";
import type { AppId } from "../appMetadata";
import { getProjectWhy } from "@/app/projects/projectsData";
import { SHEET_BAND, TEXT_LINK, WindowLink } from "./pageParts";
import { placeProps } from "./pagePlaces";

/** The sheet's inner margin, shared by its body and its folded rows. */
const INSET = "px-5 md:px-8";

export function Sheet({
  app,
  title,
  section,
  action,
  folds,
  isGrounded = false,
  children,
}: {
  app: AppId;
  title: string;
  /** Where the window opens. */
  section?: string;
  /** Sits beside the link to the window. */
  action?: ReactNode;
  folds?: ReactNode;
  /** Leaves no space at the bottom, for something that stands on the first fold. */
  isGrounded?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      {...placeProps(app)}
      data-page-app={app}
      data-app-tint={app}
      aria-label={title}
      className={`relative py-2.5 focus:outline-none md:py-5 ${SHEET_BAND}`}
    >
      <article className="overflow-hidden rounded-xl bg-paper shadow-[0_10px_36px_rgba(0,0,0,0.16)] ring-1 ring-rule">
        <header className={`flex flex-wrap items-center gap-x-5 gap-y-3 pt-5 md:pt-6 ${INSET}`}>
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <AppIcon app={app} size={32} className="h-8 w-8 shrink-0" />
            <h2 className="min-w-0 text-[21px] font-semibold leading-[1.2] tracking-[-0.015em]">
              {title}
            </h2>
          </div>
          {action}
          <WindowLink app={app} section={section} />
        </header>
        <div className={`pt-4 ${isGrounded ? "" : "pb-6 md:pb-7"} ${INSET}`}>{children}</div>
        {folds && <div className="divide-y divide-rule border-t border-rule">{folds}</div>}
      </article>
    </section>
  );
}

/** A reading column with something beside it: facts, or where a claim was seen. */
export function WithMargin({ margin, children }: { margin: ReactNode; children: ReactNode }) {
  return (
    <div className="grid items-start gap-x-12 gap-y-7 xl:grid-cols-[minmax(0,1fr)_290px]">
      <div className="min-w-0 space-y-6">{children}</div>
      {margin}
    </div>
  );
}

/** Aden's own telling. Opens with why the project exists, once he has said so. */
export function Account({ app, children }: { app: AppId; children: ReactNode }) {
  const why = getProjectWhy(app);

  return (
    <Prose>
      {why && <p>{why}</p>}
      {children}
    </Prose>
  );
}

/** The account's column and type, for a part of it that stands elsewhere. */
export function Prose({ children }: { children: ReactNode }) {
  return (
    <div className="max-w-[62ch] space-y-3.5 text-pretty text-[16px] leading-[1.6]">{children}</div>
  );
}

export interface SheetFact {
  label: string;
  value: ReactNode;
}

/** A plain two-column table, with a note for the date the figures were read. */
export function SheetFacts({ facts, note }: { facts: readonly SheetFact[]; note?: string }) {
  return (
    <div className="text-[14px] leading-[1.5]">
      <dl className="divide-y divide-rule border-y border-rule">
        {facts.map((fact) => (
          <div
            key={fact.label}
            className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-x-4 py-[7px]"
          >
            <dt className="text-ink-soft">{fact.label}</dt>
            <dd className="min-w-0 break-words tabular-nums">{fact.value}</dd>
          </div>
        ))}
      </dl>
      {note && <p className="mt-2 text-[12px] text-ink-soft">{note}</p>}
    </div>
  );
}

/** The same facts side by side, under a piece that takes the full width. */
export function SheetFactRow({ facts }: { facts: readonly SheetFact[] }) {
  return (
    <dl className="grid gap-x-8 gap-y-3 text-[14px] leading-[1.45] sm:grid-cols-2 xl:flex">
      {facts.map((fact) => (
        <div key={fact.label} className="xl:flex-1 xl:last:flex-none">
          <dt className="text-ink-soft">{fact.label}</dt>
          <dd className="break-words">{fact.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** An address that reads as one of the facts. Breaks after a slash if it must. */
export function FactLink({ href, children }: { href: string; children: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`max-md:-my-2.5 max-md:inline-block max-md:py-2.5 ${TEXT_LINK}`}>
      {children.split("/").map((part, index) => (
        <Fragment key={index}>
          {index > 0 && (
            <>
              /<wbr />
            </>
          )}
          {part}
        </Fragment>
      ))}
    </a>
  );
}

/** The one thing to try, named by what it shows. */
export function Piece({
  title,
  lead,
  note,
  children,
}: {
  title: string;
  lead?: string;
  note?: string;
  children: ReactNode;
}) {
  return (
    <div className="win-container text-[14px] leading-[1.5]">
      <h3 className="font-semibold">{title}</h3>
      {lead && <p className="text-ink-soft">{lead}</p>}
      <div className="mt-2.5">{children}</div>
      {note && <p className="mt-2.5 text-[12px] text-ink-soft">{note}</p>}
    </div>
  );
}

/** A row along the bottom of the sheet that opens in place. */
export function SheetFold({
  app,
  section,
  spot,
  title,
  children,
}: {
  app: AppId;
  /** The window section this holds, if it stands in for one. */
  section?: string;
  spot?: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <details {...(section ? placeProps(app, section) : {})} data-guide-spot={spot} className="group">
      <summary
        className={`flex cursor-pointer list-none items-center gap-2.5 py-2.5 text-[15px] hover:bg-[var(--color-control-hover)] max-md:min-h-11 [&::-webkit-details-marker]:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent ${INSET}`}
      >
        <ChevronRight
          className="h-4 w-4 shrink-0 text-ink-soft transition-transform duration-150 group-open:rotate-90 motion-reduce:transition-none"
          strokeWidth={2.5}
          aria-hidden="true"
        />
        <h3 className="group-open:font-semibold">{title}</h3>
      </summary>
      <div className={`win-container space-y-6 pb-8 pt-2 text-[15px] leading-[1.6] ${INSET}`}>
        {children}
      </div>
    </details>
  );
}

/** A named part inside a SheetFold, on the same two columns a window uses. */
export function FoldPart({
  title,
  spot,
  children,
}: {
  title: string;
  spot?: string;
  children: ReactNode;
}) {
  return (
    <div
      data-guide-spot={spot}
      className="grid gap-x-10 gap-y-3 win-lg:grid-cols-[11rem_minmax(0,1fr)]"
    >
      <h4 className="font-semibold">{title}</h4>
      <div className="min-w-0 max-w-[68ch] space-y-3">{children}</div>
    </div>
  );
}
