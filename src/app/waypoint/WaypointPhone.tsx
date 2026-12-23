"use client";

// ─── WaypointPhone ────────────────────────────────────────────────────────────
// The real app in a phone, from a separate demo with a made-up trip. A picture
// shows first, and nothing loads from the demo until someone asks for it. If the
// demo has no address, or doesn't answer, the pictures are what there is.
//
// The demo says when it is ready, and where it is after each move, by message.
// See docs/ARCHITECTURE.md, "Waypoint's phone".

import { useCallback, useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, LoaderCircle, RotateCcw } from "lucide-react";
import PhoneBody, { SCREEN_HEIGHT, SCREEN_WIDTH } from "./PhoneBody";
import {
  WAYPOINT_DEMO_URL,
  WAYPOINT_SCREENS,
  WAYPOINT_THEMES,
  getStillSrc,
  type PhoneScreen,
  type ScreenId,
  type ThemeId,
} from "./waypointData";
import { openInstead, type PhoneRequest } from "./phoneRequest";

type Status = "still" | "loading" | "running" | "failed";

/** What the phone shows. The screen is null once someone has wandered off. */
interface Showing {
  screen: ScreenId | null;
  theme: ThemeId;
}

const FIRST: { screen: ScreenId; theme: ThemeId } = { screen: "today", theme: "daylight" };
const WAIT_MS = 20_000;
/** An error page loads too, but never says it is ready. */
const WAIT_AFTER_LOAD_MS = 8_000;

const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";
const PILL =
  "inline-flex h-10 items-center gap-1.5 rounded-full bg-tint px-5 text-[15px] font-semibold text-white shadow-[0_6px_20px_rgba(0,0,0,0.35)]";

function getScreen(id: ScreenId): PhoneScreen {
  return WAYPOINT_SCREENS.find((screen) => screen.id === id) ?? WAYPOINT_SCREENS[0];
}

function getFrameUrl(screen: ScreenId, theme: ThemeId) {
  const url = new URL(getScreen(screen).path, WAYPOINT_DEMO_URL);
  url.searchParams.set("frame", "1");
  url.searchParams.set("theme", theme);
  return url.href;
}

/** The screen a path belongs to. One with a query has to match that too. */
function findScreen(path: string): ScreenId | null {
  const actual = new URL(path, WAYPOINT_DEMO_URL);
  const match = WAYPOINT_SCREENS.find((screen) => {
    const wanted = new URL(screen.path, WAYPOINT_DEMO_URL);
    return (
      wanted.pathname === actual.pathname &&
      [...wanted.searchParams].every(([key, value]) => actual.searchParams.get(key) === value)
    );
  });
  return match?.id ?? null;
}

function parseReport(data: unknown): { path: string; theme?: ThemeId } | null {
  if (typeof data !== "object" || data === null) return null;
  const { source, path, theme } = data as Record<string, unknown>;
  if (source !== "waypoint" || typeof path !== "string" || !path.startsWith("/")) return null;
  return { path, theme: WAYPOINT_THEMES.find((known) => known.id === theme)?.id };
}

/** The last request that moved the keyboard, so coming back to the desktop doesn't. */
let focusedRequest = 0;

export default function WaypointPhone({
  layout,
  request,
  isAsleep = false,
}: {
  layout: "window" | "sheet";
  /** In its own window the phone has already been asked for, so it starts itself. */
  request?: PhoneRequest;
  /** Minimized. What is running carries on, and nothing new starts. */
  isAsleep?: boolean;
}) {
  const id = useId();
  const [status, setStatus] = useState<Status>("still");
  const [picture, setPicture] = useState(FIRST);
  const [showing, setShowing] = useState<Showing>(FIRST);
  /** A new number is a new frame, which leaves the browser's Back alone. */
  const [run, setRun] = useState(0);
  /** The run whose frame has loaded something, which may not be the demo. */
  const [loadedRun, setLoadedRun] = useState(0);
  const [scale, setScale] = useState(0);
  const phoneRef = useRef<HTMLDivElement>(null);
  const screenRef = useRef<HTMLSpanElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);

  const hasFrame = status === "loading" || status === "running";
  const isWindow = layout === "window";
  const answered = useRef<number | null>(null);
  const wasAsleep = useRef(isAsleep);
  const current = useRef({ status, showing });
  current.current = { status, showing };

  useEffect(() => {
    const element = screenRef.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      // Zero while another section of the window covers this one.
      if (entry.contentRect.width > 0) setScale(entry.contentRect.width / SCREEN_WIDTH);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!hasFrame) return;
    const origin = new URL(WAYPOINT_DEMO_URL).origin;
    function handleMessage(event: MessageEvent<unknown>) {
      if (event.origin !== origin || event.source !== frameRef.current?.contentWindow) return;
      const report = parseReport(event.data);
      if (!report) return;
      setStatus("running");
      setShowing((current) => ({
        screen: findScreen(report.path),
        theme: report.theme ?? current.theme,
      }));
    }
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [hasFrame, run]);

  useEffect(() => {
    if (status !== "loading") return;
    const timer = window.setTimeout(
      () => setStatus("failed"),
      loadedRun === run ? WAIT_AFTER_LOAD_MS : WAIT_MS
    );
    return () => window.clearTimeout(timer);
  }, [status, run, loadedRun]);

  // Whoever started it from the phone itself is put inside it.
  useEffect(() => {
    if (status === "running" && document.activeElement === phoneRef.current) {
      frameRef.current?.focus({ preventScroll: true });
    }
  }, [status]);

  const load = useCallback((next: { screen: ScreenId; theme: ThemeId }) => {
    setPicture(next);
    setShowing(next);
    setRun((current) => current + 1);
    setStatus("loading");
  }, []);

  useEffect(() => {
    const isWaking = wasAsleep.current && !isAsleep;
    wasAsleep.current = isAsleep;
    if (!request || isAsleep) return;
    const { status, showing } = current.current;
    const isUp = status === "loading" || status === "running";

    const isNew = answered.current !== request.id;
    const isFirst = answered.current === null;
    answered.current = request.id;
    const next = {
      screen: request.screen ?? showing.screen ?? FIRST.screen,
      theme: request.theme ?? showing.theme,
    };
    const willLoad =
      Boolean(WAYPOINT_DEMO_URL) && isNew && (isFirst || !isUp || request.screen || request.theme);

    // Coming back from the page starts it again, which must not bring it forward.
    if (isWaking || request.id > focusedRequest) {
      focusedRequest = request.id;
      const target = isUp && !willLoad ? frameRef.current : phoneRef.current;
      target?.focus({ preventScroll: true });
    }
    if (willLoad) {
      load(next);
    } else if (!WAYPOINT_DEMO_URL && isNew) {
      setPicture(next);
      setShowing(next);
    }
  }, [request, isAsleep, load]);

  function start() {
    if (openInstead()) return;
    phoneRef.current?.focus({ preventScroll: true });
    load(picture);
  }

  function choose(change: Partial<{ screen: ScreenId; theme: ThemeId }>) {
    const next = {
      screen: change.screen ?? showing.screen ?? picture.screen,
      theme: change.theme ?? showing.theme,
    };
    if (hasFrame) {
      load(next);
      return;
    }
    setPicture(next);
    setShowing(next);
  }

  const fetchAhead = (screen: ScreenId, theme: ThemeId) => {
    new window.Image().src = getStillSrc(screen, theme);
  };

  return (
    <div
      className={
        isWindow
          ? "h-full overflow-y-auto overflow-x-hidden [container-type:size]"
          : ""
      }
    >
      <div
        className={
          isWindow
            ? "flex min-h-full flex-col items-center justify-center gap-3 px-3 pb-2.5 pt-3"
            : "flex flex-col items-center gap-4 xl:flex-row xl:items-start xl:gap-5"
        }
      >
        <div
          ref={phoneRef}
          role="group"
          aria-label="Waypoint on a phone"
          tabIndex={-1}
          data-guide-spot="phone"
          className={`focus:outline-none ${
            isWindow
              ? "w-[min(calc(100cqw-24px),max(200px,calc((100cqh-104px)*0.4806)))]"
              : "w-full max-w-[250px] md:max-w-none xl:w-[300px] 2xl:w-[320px]"
          }`}
        >
          {hasFrame && (
            <a
              href={`#${id}-controls`}
              onClick={(event) => {
                event.preventDefault();
                document.getElementById(`${id}-controls`)?.querySelector("button")?.focus();
              }}
              className={`sr-only rounded-md bg-accent-strong text-center text-[13px] font-medium text-white focus:not-sr-only focus:mb-2 focus:block focus:px-3 focus:py-1.5 ${FOCUS}`}
            >
              Skip past the app
            </a>
          )}
          <PhoneBody
            screenRef={screenRef}
            className="w-full drop-shadow-[0_14px_22px_rgba(0,0,0,0.28)]"
          >
            {hasFrame && (
              <iframe
                key={run}
                ref={frameRef}
                title="Waypoint demo, with a made-up trip"
                src={getFrameUrl(picture.screen, picture.theme)}
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
                allow="clipboard-write"
                onLoad={() => setLoadedRun(run)}
                tabIndex={status === "running" ? 0 : -1}
                className="absolute left-0 top-0 origin-top-left border-0"
                style={{
                  width: SCREEN_WIDTH,
                  height: SCREEN_HEIGHT,
                  transform: `scale(${scale})`,
                }}
              />
            )}
            <Image
              src={getStillSrc(picture.screen, picture.theme)}
              alt={status === "running" ? "" : getScreen(picture.screen).alt}
              width={SCREEN_WIDTH * 2}
              height={SCREEN_HEIGHT * 2}
              unoptimized
              priority={isWindow}
              draggable={false}
              className={`absolute inset-0 h-full w-full ${
                status === "running"
                  ? "pointer-events-none opacity-0 transition-opacity duration-300 motion-reduce:transition-none"
                  : ""
              }`}
            />

            {WAYPOINT_DEMO_URL && status === "still" && !isWindow && (
              <>
                <button
                  type="button"
                  data-needs-scripts
                  onClick={start}
                  className="group absolute inset-0 z-20 flex cursor-pointer items-end justify-center pb-[34%] focus-visible:outline-none max-md:hidden"
                >
                  <span
                    className={`${PILL} group-hover:brightness-110 group-focus-visible:ring-2 group-focus-visible:ring-accent group-focus-visible:ring-offset-2`}
                  >
                    Try it
                  </span>
                </button>
                {/* On a phone the app gets the whole screen. */}
                <div className="absolute inset-x-0 bottom-0 z-20 flex justify-center pb-[34%] md:hidden">
                  <a
                    href={WAYPOINT_DEMO_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${PILL} h-11 ${FOCUS} focus-visible:ring-offset-2`}
                  >
                    Try it
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    <span className="sr-only">in a new tab</span>
                  </a>
                </div>
              </>
            )}

            {status === "loading" && (
              <div className="absolute inset-0 z-20 flex items-end justify-center pb-[34%]">
                <span className={PILL}>
                  <LoaderCircle
                    className="h-4 w-4 animate-spin motion-reduce:hidden"
                    aria-hidden="true"
                  />
                  Loading
                </span>
              </div>
            )}

            {status === "failed" && (
              <div className="absolute inset-x-[9%] bottom-[14%] z-20 rounded-2xl bg-paper p-4 text-center text-[13px] leading-[1.45] text-ink shadow-[0_12px_40px_rgba(0,0,0,0.5)]">
                <p className="font-semibold">The demo didn&apos;t answer</p>
                <p className="mt-1 text-ink-soft">You can still look through the pictures.</p>
                <button
                  type="button"
                  onClick={start}
                  className={`mt-3 h-9 w-full rounded-lg bg-tint text-[13px] font-medium text-white hover:brightness-110 ${FOCUS}`}
                >
                  Try again
                </button>
              </div>
            )}
          </PhoneBody>
          <p className="sr-only" aria-live="polite">
            {status === "loading" && "The demo is loading."}
            {status === "running" && "The demo is ready."}
            {status === "failed" && "The demo didn't answer. Pictures of it are showing instead."}
          </p>
        </div>

        <div
          id={`${id}-controls`}
          data-needs-scripts
          className={
            isWindow
              ? "w-full max-w-[340px] shrink-0 space-y-1.5"
              : "flex w-full max-w-[300px] shrink-0 flex-wrap justify-between gap-x-3 gap-y-3 text-[13px] xl:w-[120px] xl:flex-col xl:flex-nowrap xl:gap-5 xl:pt-3"
          }
        >
          <div className={isWindow ? "flex items-center gap-1.5" : "contents"}>
            <Choices
              label="Screen"
              isStrip={isWindow}
              options={WAYPOINT_SCREENS}
              active={showing.screen}
              onChoose={(screen) => choose({ screen })}
              onNear={(screen) => fetchAhead(screen, showing.theme)}
            />
            {isWindow && WAYPOINT_DEMO_URL && (
              <button
                type="button"
                onClick={() => load(FIRST)}
                aria-label="Start over"
                title="Start over"
                className={`grid h-7 w-7 shrink-0 place-items-center rounded-md text-ink-soft hover:bg-[var(--color-control-hover)] hover:text-ink ${FOCUS}`}
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
          <Choices
            label="Theme"
            isStrip={isWindow}
            options={WAYPOINT_THEMES}
            active={showing.theme}
            onChoose={(theme) => choose({ theme })}
            onNear={(theme) => fetchAhead(showing.screen ?? picture.screen, theme)}
          />
          {hasFrame && !isWindow && (
            <button
              type="button"
              onClick={() => load(FIRST)}
              className={`flex h-7 items-center gap-1.5 self-start rounded-md px-2 text-ink-soft hover:bg-[var(--color-control-hover)] hover:text-ink max-md:h-10 ${FOCUS}`}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Start over
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Choices<Id extends string>({
  label,
  isStrip,
  options,
  active,
  onChoose,
  onNear,
}: {
  label: string;
  /** One row across the phone's window, rather than a list beside the phone. */
  isStrip: boolean;
  options: readonly { id: Id; label: string }[];
  active: Id | null;
  onChoose: (id: Id) => void;
  /** Someone is about to choose this one. */
  onNear: (id: Id) => void;
}) {
  const id = useId();

  return (
    <div role="group" aria-labelledby={id} className={isStrip ? "min-w-0 flex-1" : "min-w-[104px]"}>
      <p id={id} className={isStrip ? "sr-only" : "px-2 pb-1 font-semibold"}>
        {label}
      </p>
      <ul
        className={
          isStrip ? "flex rounded-lg bg-[var(--color-control-hover)] p-0.5 text-[12px]" : "space-y-0.5"
        }
      >
        {options.map((option) => (
          <li key={option.id} className={isStrip ? "flex-auto" : undefined}>
            <button
              type="button"
              aria-pressed={option.id === active}
              onClick={() => onChoose(option.id)}
              onPointerEnter={() => onNear(option.id)}
              onFocus={() => onNear(option.id)}
              className={`flex w-full items-center rounded-md ${FOCUS} ${
                isStrip ? "h-6 justify-center whitespace-nowrap px-1" : "h-7 px-2 text-left max-md:h-10"
              } ${
                option.id === active
                  ? `font-medium text-ink ${
                      isStrip
                        ? "bg-paper shadow-[0_1px_3px_rgba(0,0,0,0.25)]"
                        : "bg-[var(--color-control-hover)]"
                    }`
                  : "text-ink-soft hover:text-ink"
              }`}
            >
              {option.label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
