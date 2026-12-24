"use client";

// ─── Window content parts ─────────────────────────────────────────────────────
// Shared pieces for app windows. Every section hangs off one vertical axis, the
// way a Mac settings pane does: its name on the left, its content on the right.
// Below 720px of window the name moves above the content.

import { useState, type ReactNode } from "react";
import { ArrowUpRight, Check, ChevronRight, Copy } from "lucide-react";
import type { AppId } from "../appMetadata";
import AppIcon from "../AppIcon";

const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";

/** A plain push button, for controls that act inside a window. */
export const PUSH_BUTTON = `flex h-7 max-md:h-10 shrink-0 items-center gap-1.5 rounded-md border border-rule bg-[var(--color-button)] px-2.5 text-[12px] font-medium text-ink shadow-[0_1px_1px_rgba(0,0,0,0.08)] hover:brightness-95 ${FOCUS}`;

/** The one main action in a window. */
export const MAIN_BUTTON = `flex h-7 max-md:h-10 shrink-0 items-center gap-1.5 rounded-md bg-tint px-3 text-[12px] font-medium text-white hover:brightness-110 ${FOCUS}`;

/** A grouped box, the way System Settings gathers related rows. */
export const GROUP = "rounded-[10px] border border-rule bg-paper-raised";

/** Opens a project: its icon, what it is, then something to see or use. */
export function AppHeader({
  app,
  title,
  lead,
  children,
}: {
  app: AppId;
  title: string;
  lead: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="mx-auto max-w-[920px] px-5 pt-6 win-md:px-8 win-md:pt-7">
      <div className="border-b border-rule pb-6">
        <div className="flex items-start gap-4">
          <AppIcon
            app={app}
            size={64}
            className="h-14 w-14 drop-shadow-[0_1px_2px_rgba(0,0,0,0.25)] win-md:h-16 win-md:w-16"
          />
          <div className="min-w-0">
            <h1 className="text-[20px] font-semibold leading-[1.2] tracking-[-0.015em] win-md:text-[24px]">
              {title}
            </h1>
            <p className="mt-1 max-w-[62ch] text-balance text-[14px] leading-[1.5] text-ink-soft">
              {lead}
            </p>
          </div>
        </div>
        {children && <div className="mt-5">{children}</div>}
      </div>
    </header>
  );
}

/** The heading for a section other than the opening one. */
export function PageTitle({ title, lead }: { title: string; lead?: ReactNode }) {
  return (
    <header className="mx-auto max-w-[920px] px-5 pt-7 win-md:px-8 win-md:pt-9">
      <h1 className="max-w-[30ch] text-balance text-[20px] font-semibold leading-[1.2] tracking-[-0.015em] win-md:text-[24px]">
        {title}
      </h1>
      {lead && (
        <p className="mt-2.5 max-w-[62ch] text-pretty text-[14px] leading-[1.6] text-ink-soft">
          {lead}
        </p>
      )}
    </header>
  );
}

export function Body({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto max-w-[920px] divide-y divide-rule px-5 pb-8 pt-2 text-[14px] leading-[1.6] win-md:px-8">
      {children}
    </div>
  );
}

export function Section({
  title,
  spot,
  children,
}: {
  title: string;
  /** A place the guide can point at. See guideRegistry.ts. */
  spot?: string;
  children: ReactNode;
}) {
  return (
    <section className="py-6">
      <div
        data-guide-spot={spot}
        className="grid gap-x-8 gap-y-3 win-lg:grid-cols-[10rem_minmax(0,1fr)]"
      >
        <h2 className="text-[14px] font-semibold leading-[1.45] win-lg:text-right">{title}</h2>
        <div className="min-w-0 max-w-[66ch] space-y-3">{children}</div>
      </div>
    </section>
  );
}

/** Label and value rows in a grouped box. */
export function Facts({
  items,
  plain = false,
}: {
  items: readonly { label: string; value: ReactNode }[];
  /** Leaves out the box, for facts that already sit inside one. */
  plain?: boolean;
}) {
  return (
    <dl className={`divide-y divide-rule ${plain ? "" : GROUP}`}>
      {items.map((item) => (
        <div
          key={item.label}
          className={`grid grid-cols-[minmax(5.5rem,34%)_minmax(0,1fr)] gap-x-4 py-2 ${plain ? "" : "px-3.5"}`}
        >
          <dt>{item.label}</dt>
          <dd className="min-w-0 tabular-nums text-ink-soft">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Holds Disclosures as rows of one box. */
export function DisclosureGroup({ children }: { children: ReactNode }) {
  return <div className={`divide-y divide-rule ${GROUP}`}>{children}</div>;
}

/** The point is always visible; the detail is one click away. */
export function Disclosure({
  title,
  result,
  spot,
  open = false,
  children,
}: {
  title: string;
  result?: ReactNode;
  spot?: string;
  open?: boolean;
  children: ReactNode;
}) {
  return (
    <details data-guide-spot={spot} open={open} className="group">
      <summary
        className={`flex cursor-default list-none gap-2 rounded-[9px] px-3 py-2 hover:bg-[var(--color-control-hover)] [&::-webkit-details-marker]:hidden ${FOCUS}`}
      >
        <ChevronRight
          className="mt-[3px] h-4 w-4 shrink-0 text-ink-soft transition-transform duration-150 group-open:rotate-90 motion-reduce:transition-none"
          strokeWidth={2.5}
          aria-hidden="true"
        />
        <span className="min-w-0">
          <span className="block font-medium">{title}</span>
          {result && <span className="block text-ink-soft">{result}</span>}
        </span>
      </summary>
      <div className="space-y-3 pb-3 pl-9 pr-3.5 pt-0.5">{children}</div>
    </details>
  );
}

/** Where a request or event goes, in order. */
export function Route({ steps }: { steps: readonly { name: string; detail: ReactNode }[] }) {
  return (
    <ol className="relative">
      {steps.map((step, index) => (
        <li key={step.name} className="relative flex gap-4 pb-5 last:pb-0">
          {index < steps.length - 1 && (
            <span
              className="absolute bottom-0 left-[5px] top-[14px] w-0.5 bg-rule"
              aria-hidden="true"
            />
          )}
          <span
            className="relative mt-[5px] h-3 w-3 shrink-0 rounded-full border-[3px] border-[var(--tint-ink)] bg-paper"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <p className="font-medium">{step.name}</p>
            <p className="text-ink-soft">{step.detail}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function StackList({
  groups,
}: {
  groups: readonly { label: string; items: readonly string[] }[];
}) {
  return (
    <dl className="space-y-3">
      {groups.map((group) => (
        <div key={group.label}>
          <dt className="font-medium">{group.label}</dt>
          <dd className="text-ink-soft">{group.items.join(", ")}</dd>
        </div>
      ))}
    </dl>
  );
}

export function LinkRows({
  links,
}: {
  links: readonly { label: string; address: string; href: string; note?: string }[];
}) {
  return (
    <ul className={`divide-y divide-rule overflow-hidden ${GROUP}`}>
      {links.map((link) => (
        <li key={link.href}>
          <a
            href={link.href}
            target={link.href.startsWith("http") ? "_blank" : undefined}
            rel={link.href.startsWith("http") ? "noopener noreferrer" : undefined}
            className="flex items-center gap-3 px-3.5 py-2.5 hover:bg-[var(--color-control-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
          >
            <span className="min-w-0 flex-1">
              <span className="block font-medium">{link.label}</span>
              <span className="block break-words text-tint-ink">{link.address}</span>
              {link.note && <span className="block text-ink-soft">{link.note}</span>}
            </span>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-ink-soft" aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  );
}

/** One hard problem and how it was met: the problem in bold, then the answer. */
export function Point({
  title,
  detail,
  children,
}: {
  title: string;
  detail: string;
  /** A way to see it for yourself. */
  children?: ReactNode;
}) {
  return (
    <p>
      <strong className="font-semibold">{title}</strong> {detail}
      {children && <> {children}</>}
    </p>
  );
}

/** Text from a data file, with anything between backticks set as code. */
export function WithCode({ text }: { text: string }) {
  return text.split("`").map((part, index) =>
    index % 2 === 1 ? (
      <code key={index} className="font-mono text-[13px]">
        {part}
      </code>
    ) : (
      part
    )
  );
}

export function Note({ children }: { children: ReactNode }) {
  return <p className="text-[12px] leading-[1.55] text-ink-soft">{children}</p>;
}

export function TextButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-sm text-left font-medium text-tint-ink underline decoration-from-font underline-offset-[3px] hover:decoration-2 ${FOCUS}`}
    >
      {children}
    </button>
  );
}

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("failed");
    }
    window.setTimeout(() => setState("idle"), 2000);
  }

  return (
    <button type="button" onClick={copy} aria-label={label} className={PUSH_BUTTON}>
      {state === "copied" ? (
        <Check className="h-3.5 w-3.5" aria-hidden="true" />
      ) : (
        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
      )}
      <span aria-live="polite">
        {state === "copied" ? "Copied" : state === "failed" ? "Select it to copy" : "Copy"}
      </span>
    </button>
  );
}

/** A command to run, with a button that copies it. */
export function CommandLine({ command }: { command: string }) {
  return (
    <div className={`flex flex-wrap items-center justify-between gap-2 py-2 pl-3.5 pr-2 ${GROUP}`}>
      <code className="min-w-0 select-all break-words font-mono text-[13px]">{command}</code>
      <CopyButton text={command} label={`Copy the command ${command}`} />
    </div>
  );
}
