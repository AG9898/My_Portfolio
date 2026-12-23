"use client";

// ─── GuidePane ────────────────────────────────────────────────────────────────
// The guide's conversation: bottom right in both views, and a sheet across the
// bottom of a phone, where the page can still be seen above it. Placement is in
// globals.css, because it depends on the view as well as the width.

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUp, Minus } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { PORTFOLIO_LOGO_DARK_SRC } from "../logoAssets";
import { DEMO_SUGGESTIONS } from "./demoAnswers";
import { canShowDesktop, useView } from "../View/viewState";
import { GUIDE_ENABLED, useGuide, type GuideMessage } from "./GuideProvider";

/** Smaller scrolls than this are a hand resting, not reading on. */
const SCROLL_SLACK = 6;

const FOCUS_RING =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

function Message({ message }: { message: GuideMessage }) {
  const { rerun } = useGuide();

  if (message.role === "note") {
    return (
      <p className="shrink-0 py-1 text-center text-[11px] text-label-secondary">{message.text}</p>
    );
  }
  if (message.role === "action") {
    return (
      <button
        type="button"
        onClick={() => rerun(message.action)}
        className={`mx-auto max-w-full shrink-0 truncate rounded-full border border-glass-edge px-3 py-2 text-[13px] text-label-tertiary md:py-1 md:text-[11px] hover:bg-[var(--color-control-hover)] ${FOCUS_RING}`}
      >
        {message.text}
      </button>
    );
  }
  const isVisitor = message.role === "visitor";
  return (
    <p
      className={`max-w-[88%] shrink-0 whitespace-pre-line rounded-2xl px-3 py-2 text-[15px] leading-[1.45] md:text-[13px] ${
        isVisitor
          ? "self-end rounded-br-md bg-accent-strong text-white"
          : "self-start rounded-bl-md bg-chrome text-label-primary"
      }`}
    >
      <span className="sr-only">{isVisitor ? "You: " : "Guide: "}</span>
      {message.text}
    </p>
  );
}

/**
 * True while someone reads down a page too narrow to keep the button off the
 * sheets. It returns when they scroll up, and at either end of the page.
 */
function useStepsAside(isOnPage: boolean, isOpen: boolean) {
  const [isAside, setAside] = useState(false);

  useEffect(() => {
    setAside(false);
    if (!isOnPage || isOpen) return;
    const narrow = window.matchMedia("(max-width: 1023px)");
    let last = window.scrollY;

    function update() {
      const top = window.scrollY;
      const moved = top - last;
      if (Math.abs(moved) < SCROLL_SLACK) return;
      last = top;
      const isAtEnd = top + window.innerHeight >= document.documentElement.scrollHeight - 40;
      setAside(narrow.matches && moved > 0 && !isAtEnd);
    }

    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [isOnPage, isOpen]);

  return isAside;
}

export default function GuidePane() {
  const guide = useGuide();
  const { isOpen, setOpen, messages, isReplying, send, tour, goToStop, stopTour } = guide;
  const reduceMotion = useReducedMotion() ?? false;
  const [draft, setDraft] = useState("");
  const view = useView();
  const isAside = useStepsAside(view === "page", isOpen);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const openButtonRef = useRef<HTMLButtonElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef(false);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [messages, isReplying]);

  useEffect(() => {
    if (!isOpen && returnFocus.current) {
      returnFocus.current = false;
      openButtonRef.current?.focus();
    }
  }, [isOpen]);

  if (!GUIDE_ENABLED) return null;

  function handleOpen() {
    setOpen(true);
    // On a phone, focusing the field would bring the keyboard up over the page.
    window.requestAnimationFrame(() => {
      if (canShowDesktop()) inputRef.current?.focus();
      else rootRef.current?.querySelector<HTMLElement>("[data-guide-pane]")?.focus();
    });
  }

  function handleClose() {
    returnFocus.current = true;
    setOpen(false);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (isReplying || !draft.trim()) return;
    send(draft);
    setDraft("");
  }

  const lastReply = isReplying
    ? ""
    : [...messages].reverse().find((m) => m.role === "guide")?.text ?? "";
  const tourButton = `rounded-md px-2.5 py-1 text-[14px] font-medium max-md:min-h-11 max-md:px-3.5 md:text-[12px] disabled:opacity-40 ${FOCUS_RING}`;

  return (
    <div ref={rootRef} className="contents" data-guide-root>
      {!isOpen && (
        <button
          ref={openButtonRef}
          data-needs-scripts
          type="button"
          onClick={handleOpen}
          className={`glass fixed bottom-4 right-4 z-[45] flex h-11 md:h-10 items-center gap-2 rounded-full border border-glass-edge pl-2 pr-4 text-[13px] font-medium text-label-primary transition-opacity duration-150 motion-reduce:transition-none ${isAside ? "max-lg:pointer-events-none max-lg:opacity-0 max-lg:focus-visible:opacity-100" : ""} ${FOCUS_RING}`}
        >
          <Image src={PORTFOLIO_LOGO_DARK_SRC} alt="" width={24} height={24} className="rounded-full" />
          <span>
            Ask<span className="guide-label-rest"> about my work</span>
          </span>
        </button>
      )}

      <AnimatePresence>
        {isOpen && (
          <motion.section
            tabIndex={-1}
            data-guide-pane
            aria-label="Guide"
            className="guide-pane glass fixed z-[45] flex flex-col overflow-hidden rounded-t-2xl border border-glass-edge text-label-primary focus:outline-none md:rounded-xl"
            style={{ boxShadow: "0 22px 70px rgba(0,0,0,0.45)" }}
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            onKeyDown={(event) => {
              if (event.key === "Escape") handleClose();
            }}
          >
            <header className="flex shrink-0 items-center gap-2.5 border-b border-glass-edge px-3 py-2">
              <Image src={PORTFOLIO_LOGO_DARK_SRC} alt="" width={28} height={28} className="rounded-full" />
              <div className="min-w-0 flex-1">
                <h2 className="text-[15px] font-semibold leading-tight md:text-[13px]">Ask Aden</h2>
                <p className="text-[13px] leading-tight text-label-tertiary md:text-[11px]">
                  AI, answering from my work
                </p>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close guide"
                className={`flex h-11 w-11 items-center max-md:-my-1 md:h-7 md:w-7 justify-center rounded-md text-label-tertiary hover:bg-[var(--color-control-hover)] ${FOCUS_RING}`}
              >
                <Minus className="h-4 w-4" aria-hidden="true" />
              </button>
            </header>

            <div
              ref={logRef}
              tabIndex={0}
              aria-label="Conversation"
              className="relative flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-3"
            >
              {messages.length === 0 && (
                <>
                  <p className="max-w-[88%] self-start rounded-2xl rounded-bl-md bg-chrome px-3 py-2 text-[15px] leading-[1.45] md:text-[13px]">
                    Ask me about anything here and I&apos;ll{" "}
                    {view === "page" ? "take you to it" : "open it for you"}.
                  </p>
                  <div className="mt-auto flex flex-col items-start gap-1.5 pt-4">
                    {DEMO_SUGGESTIONS.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => send(suggestion)}
                        className={`rounded-full border border-glass-edge px-3.5 py-2.5 text-left text-[14px] hover:bg-[var(--color-control-hover)] md:px-3 md:py-1.5 md:text-[12px] ${FOCUS_RING}`}
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </>
              )}
              {messages.map((message) => (
                <Message key={message.id} message={message} />
              ))}
              {isReplying && messages[messages.length - 1]?.role !== "guide" && (
                <p className="self-start px-3 text-[12px] text-label-tertiary">Thinking…</p>
              )}
            </div>
            <p className="sr-only" aria-live="polite">{lastReply}</p>

            {tour && (
              <div className="flex shrink-0 items-center gap-1 border-t border-glass-edge px-3 py-2">
                <p className="flex-1 text-[12px] tabular-nums text-label-tertiary">
                  Stop {tour.index + 1} of {tour.steps.length}
                </p>
                <button
                  type="button"
                  disabled={tour.index === 0 || isReplying}
                  onClick={() => goToStop(tour.index - 1)}
                  className={`${tourButton} hover:bg-[var(--color-control-hover)]`}
                >
                  Back
                </button>
                {tour.index < tour.steps.length - 1 && (
                  <button
                    type="button"
                    disabled={isReplying}
                    onClick={() => goToStop(tour.index + 1)}
                    className={`${tourButton} bg-accent-strong text-white`}
                  >
                    Next
                  </button>
                )}
                <button
                  type="button"
                  onClick={stopTour}
                  className={`${tourButton} hover:bg-[var(--color-control-hover)]`}
                >
                  {tour.index === tour.steps.length - 1 ? "Done" : "Stop"}
                </button>
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              className="flex shrink-0 items-center gap-2 border-t border-glass-edge p-2"
            >
              <input
                ref={inputRef}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                maxLength={500}
                aria-label="Your question"
                placeholder="Ask, or say “open PigeonCoop”"
                className="h-11 min-w-0 flex-1 rounded-full border border-glass-edge bg-chrome px-4 text-[16px] md:h-9 md:px-3 md:text-[13px] text-label-primary placeholder:text-label-tertiary focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
              />
              <button
                type="submit"
                disabled={isReplying || !draft.trim()}
                aria-label="Send"
                className={`flex h-11 w-11 shrink-0 md:h-9 md:w-9 items-center justify-center rounded-full bg-accent-strong text-white disabled:opacity-40 ${FOCUS_RING}`}
              >
                <ArrowUp className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
