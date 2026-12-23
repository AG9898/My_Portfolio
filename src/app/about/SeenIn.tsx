"use client";

import type { ReactNode } from "react";
import AppIcon from "@/app/components/AppIcon";
import { APPS, type AppId } from "@/app/components/appMetadata";
import { useOpenApp } from "@/app/components/WindowManager/useOpenApp";

/** A claim is worth more with the project that shows it one click away. */
export default function SeenIn({ app, children }: { app: AppId; children: ReactNode }) {
  const openApp = useOpenApp();
  const label = APPS.find((candidate) => candidate.id === app)?.label;

  return (
    <button
      type="button"
      onClick={() => openApp(app)}
      className="flex w-full items-center gap-3 rounded-[10px] border border-rule bg-paper-raised px-3 py-2.5 text-left hover:bg-[var(--color-control-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      <AppIcon app={app} size={36} />
      <span className="min-w-0 text-[13px] leading-[1.45]">
        <span className="block font-medium">{label}</span>
        <span className="block text-ink-soft">{children}</span>
      </span>
    </button>
  );
}
