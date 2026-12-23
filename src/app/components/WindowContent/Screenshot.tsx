"use client";

// ─── Screenshot ───────────────────────────────────────────────────────────────
// A thumbnail that opens to fill its own window. The overlay is portalled to the
// window element, which is positioned and never scrolls, so it covers exactly
// the window whether that is floating, snapped, or maximized. On the page there
// is no window, and it covers the screen.

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { X } from "lucide-react";

interface ScreenshotProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: ReactNode;
  priority?: boolean;
}

export default function Screenshot({
  src,
  alt,
  width,
  height,
  caption,
  priority = false,
}: ScreenshotProps) {
  const [host, setHost] = useState<Element | null>(null);
  const [zoomed, setZoomed] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!host) return;
    const trigger = triggerRef.current;
    closeRef.current?.focus();

    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") setHost(null);
      // The close button is the only control here, so Tab has nowhere to go.
      if (event.key === "Tab" && host?.contains(document.activeElement)) {
        event.preventDefault();
        closeRef.current?.focus();
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => {
      window.removeEventListener("keydown", handleKey);
      trigger?.focus({ preventScroll: true });
    };
  }, [host]);

  function open() {
    setZoomed(false);
    setHost(triggerRef.current?.closest("[data-app-window]") ?? document.body);
  }

  return (
    <figure>
      <button
        ref={triggerRef}
        type="button"
        onClick={open}
        aria-label={`Enlarge: ${alt}`}
        className="block w-full cursor-pointer overflow-hidden rounded-[10px] bg-paper-raised ring-1 ring-rule focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          sizes="(max-width: 960px) 100vw, 860px"
          priority={priority}
          className="block h-auto w-full"
        />
      </button>
      {caption && (
        <figcaption className={"mt-2 text-[12px] leading-[1.5] text-ink-soft"}>
          {caption}
        </figcaption>
      )}

      {host &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={alt}
            onClick={() => setHost(null)}
            className={`${
              host === document.body ? "fixed" : "absolute rounded-xl"
            } inset-0 z-50 flex items-center justify-center overflow-hidden bg-black/85`}
          >
            <Image
              src={src}
              alt={alt}
              width={width}
              height={height}
              onClick={(event) => {
                event.stopPropagation();
                setZoomed((current) => !current);
              }}
              className={`h-auto max-h-[90%] w-auto max-w-[92%] rounded-md object-contain transition-transform duration-200 motion-reduce:transition-none ${
                zoomed ? "scale-[1.85] cursor-zoom-out" : "cursor-zoom-in"
              }`}
            />
            <button
              ref={closeRef}
              type="button"
              onClick={() => setHost(null)}
              aria-label="Close image"
              className="absolute right-3 top-3 rounded-full bg-black/70 p-2 text-white hover:bg-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>,
          host,
        )}
    </figure>
  );
}
