"use client";

// ─── GuidePane ────────────────────────────────────────────────────────────────
// The guide's conversation: bottom right in both views, and a sheet across the
// bottom of a phone, where the page can still be seen above it. Placement is in
// globals.css, because it depends on the view as well as the width.

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUp, Minus, RotateCcw, Square } from "lucide-react";
import Image from "next/image";
import { memo, useCallback, useEffect, useRef, useState, type FormEvent, type MutableRefObject } from "react";
import { PORTFOLIO_LOGO_DARK_SRC } from "../logoAssets";
import { canShowDesktop, useView } from "../View/viewState";
import { getSuggestions } from "./guideAnswers";
import type { GuideMessage } from "./guideConversation";
import { canRetry, describeFailure, endsAnswer, needsSuggestions } from "./guideFailures";
import { cutReply, readReply, toPlainText } from "./guideMarkdown";
import { GUIDE_ENABLED, useGuide } from "./GuideProvider";
import GuideReply, { useIsNew, WaitingBubble } from "./GuideReply";
import { BUBBLE, FOCUS_RING, PILL } from "./guideStyles";
import { useFollowEnd } from "./useFollowEnd";

/** Smaller scrolls than this are a hand resting, not reading on. */
const SCROLL_SLACK = 6;
/** Later than this after the page was asked for, someone may be reading it. */
const SETTLING_MS = 5_000;

const HEADER_BUTTON = `flex h-11 w-11 items-center max-md:-my-1 md:h-7 md:w-7 justify-center rounded-md text-label-tertiary hover:bg-[var(--color-control-hover)] ${FOCUS_RING}`;

const BUTTON_ICON = "absolute transition duration-150 motion-reduce:transition-none";

function Suggestions({
  count,
  asked,
  onAsk,
}: {
  count: number;
  asked?: string[];
  onAsk: (question: string) => void;
}) {
  return getSuggestions(count, asked).map((question) => (
    <button key={question} type="button" onClick={() => onAsk(question)} className={PILL}>
      {question}
    </button>
  ));
}

/** Memoized, so an answer that is arriving doesn't draw the ones above it again. */
const Message = memo(function Message({
  message,
  rerun,
  onUndo,
  isUndoHeld,
  isWriting,
  isCutOff,
  isLast,
  reduceMotion,
  shownRef,
}: {
  message: GuideMessage;
  rerun: ReturnType<typeof useGuide>["rerun"];
  /** Missing where there are no windows. */
  onUndo?: (message: GuideMessage) => void;
  isUndoHeld: boolean;
  isWriting: boolean;
  isCutOff: boolean;
  isLast: boolean;
  reduceMotion: boolean;
  shownRef: MutableRefObject<number>;
}) {
  const isNew = useIsNew(message);

  switch (message.role) {
    case "note":
      return (
        <div className="flex shrink-0 flex-col items-center gap-1.5 py-1 text-center text-[13px] text-label-tertiary md:text-[11px]">
          <p>{message.text}</p>
          {message.undo && onUndo && (
            <button
              type="button"
              disabled={isUndoHeld}
              onClick={() => onUndo(message)}
              className={`disabled:opacity-40 rounded-full border border-glass-edge px-3 py-1 font-medium text-label-primary hover:bg-[var(--color-control-hover)] ${FOCUS_RING}`}
            >
              {message.undo.label}
            </button>
          )}
        </div>
      );
    case "action":
      return (
        <button
          type="button"
          onClick={() => rerun(message.action)}
          className={`mx-auto max-w-full shrink-0 truncate rounded-full border border-glass-edge px-3 py-2 text-[13px] text-label-tertiary md:py-1 md:text-[11px] hover:bg-[var(--color-control-hover)] ${FOCUS_RING}`}
        >
          {message.text}
        </button>
      );
    case "failure":
      return (
        <p className="shrink-0 px-3 py-1 text-[14px] leading-[1.45] text-label-tertiary md:text-[12px]">
          {describeFailure(message.failure)}
        </p>
      );
    case "visitor":
      return (
        <p className={`${BUBBLE} ${isNew ? "guide-arrives" : ""} self-end whitespace-pre-line rounded-br-md bg-accent-strong text-white [overflow-wrap:anywhere]`}>
          <span className="sr-only">You: </span>
          {message.text}
        </p>
      );
    case "guide":
      return (
        <GuideReply {...{ message, isWriting, isCutOff, isLast, reduceMotion, shownRef }} />
      );
  }
});

/** Whether the reply at `index` ended before its end. */
function isCutOff(messages: GuideMessage[], index: number): boolean {
  const next = messages[index + 1];
  return next?.role === "failure" && endsAnswer(next.failure);
}

/** What to read out once a reply is complete: all that came after the question. */
function getAnnouncement(messages: GuideMessage[]): string {
  return messages
    .slice(messages.map(({ role }) => role).lastIndexOf("visitor") + 1)
    .map((message, index, latest) => {
      if (message.role === "failure") return describeFailure(message.failure);
      if (message.role !== "guide") return message.text;
      const reply = readReply(message.text, isCutOff(latest, index));
      return toPlainText(cutReply(reply, message.stoppedAt ?? Infinity));
    })
    .join("\n");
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
  const {
    isOpen,
    setOpen,
    messages,
    isReplying,
    isStartingOver,
    isContinuing,
    arrival,
    send,
    retry,
    stop,
    startOver,
    rerun,
    undo,
    tour,
    goToStop,
    stopTour,
  } = useGuide();
  const reduceMotion = useReducedMotion() ?? false;
  const [draft, setDraft] = useState("");
  const view = useView();
  const isAside = useStepsAside(view === "page", isOpen);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const openButtonRef = useRef<HTMLButtonElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef(false);
  /** How much of the reply that is arriving shows. */
  const shownRef = useRef(0);

  const last = messages[messages.length - 1];
  /** Nothing has been asked. There can be a line about a conversation that didn't come along. */
  const isUnused = messages.every(({ role }) => role === "note");

  // The introduction is read from its beginning.
  const goToEnd = useFollowEnd(logRef, { isOn: isOpen && !isUnused, reduceMotion });

  // Someone who asks wants to see the answer, wherever they were reading.
  useEffect(() => {
    if (last?.role === "visitor") goToEnd();
  }, [last, goToEnd]);

  useEffect(() => {
    if (!isOpen && returnFocus.current) {
      returnFocus.current = false;
      openButtonRef.current?.focus();
    }
  }, [isOpen]);

  const handleUndo = useCallback(
    (message: GuideMessage) => {
      // The button that was pressed goes away.
      inputRef.current?.focus();
      undo(message);
    },
    [undo]
  );

  // AnimatePresence warns about a ref on its child.
  const getPane = () => rootRef.current?.querySelector<HTMLElement>("[data-guide-pane]");

  // A link on Glass Atlas led here, so the keyboard goes on in the conversation.
  // Not in the field, where a phone would bring its keyboard up, and not when
  // someone has already begun with the page.
  useEffect(() => {
    if (!isContinuing || performance.now() > SETTLING_MS) return;
    // Once the pane is there.
    window.requestAnimationFrame(() => {
      if (document.activeElement !== document.body || navigator.userActivation?.hasBeenActive) return;
      getPane()?.focus({ preventScroll: true });
    });
  }, [isContinuing]);

  if (!GUIDE_ENABLED) return null;

  /** For when the button that was pressed goes away. */
  function focusPane() {
    // On a phone, focusing the field would bring the keyboard up over the page.
    if (canShowDesktop()) inputRef.current?.focus();
    else getPane()?.focus();
  }

  function handleOpen() {
    setOpen(true);
    window.requestAnimationFrame(focusPane);
  }

  function handleClose() {
    returnFocus.current = true;
    setOpen(false);
  }

  const isBusy = isReplying || isStartingOver || isContinuing;
  const canSend = !isBusy && draft.trim() !== "";

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!canSend) return;
    send(draft);
    setDraft("");
  }

  function handleSuggestion(question: string) {
    focusPane();
    send(question);
  }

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
                  AI answers, kept for 24 hours
                </p>
              </div>
              {messages.length > 0 && (
                <button
                  type="button"
                  disabled={isStartingOver || isContinuing}
                  onClick={() => {
                    focusPane();
                    startOver();
                  }}
                  aria-label="Start over"
                  title="Start over"
                  className={`${HEADER_BUTTON} disabled:opacity-40`}
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close guide"
                className={HEADER_BUTTON}
              >
                <Minus className="h-4 w-4" aria-hidden="true" />
              </button>
            </header>

            <div
              ref={logRef}
              tabIndex={0}
              aria-label="Conversation"
              className="relative min-h-0 flex-1 overflow-y-auto"
            >
              <div className="flex min-h-full flex-col gap-2 p-3">
                {isUnused && !isContinuing && (
                  <>
                    <p className={`${BUBBLE} self-start rounded-bl-md bg-chrome`}>
                      Ask me about anything here and I&apos;ll{" "}
                      {view === "page" ? "take you to it" : "open it for you"}. AI writes the answers.
                      Glass Atlas, my blog, keeps our messages for 24 hours.
                    </p>
                    <div className="mt-auto flex shrink-0 flex-col items-start gap-1.5 pt-2">
                      <Suggestions count={4} onAsk={handleSuggestion} />
                    </div>
                  </>
                )}
                {messages.map((message, index) => (
                  <Message
                    key={message.id}
                    message={message}
                    rerun={rerun}
                    onUndo={view === "desktop" ? handleUndo : undefined}
                    // Only for the few that can be undone, so the others aren't drawn again.
                    isUndoHeld={isBusy && message.role === "note" && message.undo !== undefined}
                    isWriting={isReplying && message === last}
                    isCutOff={isCutOff(messages, index)}
                    isLast={message === last}
                    reduceMotion={reduceMotion}
                    shownRef={shownRef}
                  />
                ))}
                {isReplying && last?.role !== "guide" && <WaitingBubble />}
                {isContinuing && (
                  <p className="shrink-0 self-start px-3 text-[14px] text-label-tertiary md:text-[12px]">
                    Getting your conversation from Glass Atlas…
                  </p>
                )}
                {last?.role === "failure" && !isBusy && (
                  <div className="flex shrink-0 flex-col items-start gap-1.5 px-3">
                    {canRetry(last.failure) && (
                      <button
                        type="button"
                        onClick={() => {
                          focusPane();
                          retry();
                        }}
                        className={`${PILL} font-medium`}
                      >
                        Try again
                      </button>
                    )}
                    {needsSuggestions(last.failure) && (
                      <>
                        <p className="pt-1 text-[14px] text-label-tertiary md:text-[12px]">
                          These have answers ready:
                        </p>
                        <Suggestions
                          count={3}
                          asked={messages.flatMap((m) => (m.role === "visitor" ? [m.text] : []))}
                          onAsk={handleSuggestion}
                        />
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
            <p className="sr-only" aria-live="polite">
              {/* The visitor has read a conversation that came along, so only say that it did. */}
              {isBusy ? "" : arrival && arrival.lastId === last?.id ? arrival.text : getAnnouncement(messages)}
            </p>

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
                    onClick={() => {
                      // The last stop has no Next.
                      if (tour.index === tour.steps.length - 2) focusPane();
                      goToStop(tour.index + 1);
                    }}
                    className={`${tourButton} bg-accent-strong text-white`}
                  >
                    Next
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    focusPane();
                    stopTour();
                  }}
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
              {/* One button that is never really disabled, so it can't lose focus. */}
              <button
                type={isReplying ? "button" : "submit"}
                aria-disabled={!isReplying && !canSend}
                aria-label={isReplying ? "Stop answering" : "Send"}
                onClick={(event) => {
                  if (!isReplying) return;
                  // Stopping turns this back into a submit button, which would submit.
                  event.preventDefault();
                  // The second press of a double click on Send is not a wish to stop.
                  if (event.detail < 2) stop(shownRef.current);
                }}
                className={`relative flex h-11 w-11 shrink-0 md:h-9 md:w-9 items-center justify-center rounded-full bg-accent-strong text-white transition-opacity duration-150 motion-reduce:transition-none aria-disabled:opacity-40 ${FOCUS_RING}`}
              >
                {/* Both are there, one over the other, so one can turn into the other. */}
                <Square className={`${BUTTON_ICON} h-3 w-3 fill-current ${isReplying ? "" : "scale-50 opacity-0"}`} aria-hidden="true" />
                <ArrowUp className={`${BUTTON_ICON} h-4 w-4 ${isReplying ? "scale-50 opacity-0" : ""}`} aria-hidden="true" />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
