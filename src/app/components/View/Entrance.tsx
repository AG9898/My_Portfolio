"use client";

// ─── Entrance ─────────────────────────────────────────────────────────────────
// Asks where to start: the desktop, the page, or the blog, which is another site.
// Shown once in 30 days, on "/" only. VIEW_SCRIPT decides that before the first
// paint. No view is mounted behind it. Rules: docs/ARCHITECTURE.md, "The Entrance".

import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import resume from "@/data/resume";
import AppIcon from "../AppIcon";
import Wallpaper from "../Desktop/Wallpaper";
import { PORTFOLIO_LOGO_DARK_SRC } from "../logoAssets";
import { scrollToPlace } from "../Page/pageScroll";
import { useSiteNavigator } from "./SiteNavigator";
import { useView, type View } from "./viewState";
import { playEntrance, prefersStillness, STILL_MS } from "./viewTransition";

const VIEWS = [
  { id: "desktop", label: "Desktop", says: "Explore my projects in windows, like on a Mac." },
  {
    id: "page",
    label: "Page",
    says: "Read everything on one page. Quickest if you're short on time.",
  },
] as const;

const BLOG_URL = "https://glassatlas.dev";
/** Longer than this and the blog isn't coming, so the choice comes back. */
const BLOG_PATIENCE_MS = 8_000;

const ARROW_STEPS: Record<string, number> = {
  ArrowRight: 1,
  ArrowDown: 1,
  ArrowLeft: -1,
  ArrowUp: -1,
};

const CHOICE =
  "group flex w-[var(--column)] cursor-default flex-col items-center rounded-[22px] px-4 pb-[18px] pt-5 text-center transition-colors duration-150 [-webkit-tap-highlight-color:transparent] motion-reduce:transition-none [@media(hover:hover)]:hover:bg-[var(--color-entrance-over)] focus:outline-none focus-visible:bg-[var(--color-entrance-over)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-tint-ink";

/** Pressed, it darkens, as in the Dock. */
const ICON =
  "h-[var(--icon)] w-[var(--icon)] drop-shadow-[0_6px_12px_rgba(0,0,0,0.3)] transition-[filter] duration-100 group-active:brightness-[0.7] group-data-[pressed]:brightness-[0.7] motion-reduce:transition-none";

const LABEL = "mt-4 text-[17px] font-semibold leading-[1.3]";
const SAYS = "mt-[5px] text-balance text-[14px] leading-[1.45] text-[var(--color-entrance-soft)]";

const getChoices = () => [...document.querySelectorAll<HTMLElement>("[data-choice]")];

/** As the menu bar shows it. The server can't know it, so it comes a moment later. */
function Clock() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const interval = window.setInterval(() => setNow(new Date()), 5_000);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <p
      aria-hidden="true"
      className="fixed right-3.5 top-1.5 flex gap-2 text-[13px] text-[var(--color-entrance-soft)]"
    >
      <span>
        {now?.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
      </span>
      <span>{now?.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}</span>
    </p>
  );
}

/** The keyboard goes on in the front window, or at the top of the page. */
function focusView(view: View) {
  if (view === "page") {
    scrollToPlace({ app: "home" }, { instant: true, focus: true });
    return;
  }
  const front = document.querySelector<HTMLElement>("[data-app-window] > .window-shell");
  if (!front) return;
  front.tabIndex = -1;
  front.style.outline = "none";
  front.addEventListener("blur", () => front.removeAttribute("tabindex"), { once: true });
  front.focus({ preventScroll: true });
}

export default function Entrance({
  opening,
  setOpening,
}: {
  /** The view it is making way for. */
  opening: View | null;
  setOpening: (view: View | null) => void;
}) {
  const { enter } = useSiteNavigator();
  const isWaiting = useView() === "entrance" && !opening;
  const rootRef = useRef<HTMLDivElement>(null);
  const groundRef = useRef<HTMLDivElement>(null);
  const patience = useRef(0);

  const choose = useCallback(
    (view: View) => {
      const root = rootRef.current;
      const icon = root?.querySelector(`[data-choice="${view}"] img`)?.getBoundingClientRect();
      if (!root || !icon) return;
      flushSync(() => setOpening(view));
      enter(view);
      focusView(view);
      const finish = () => setOpening(null);
      playEntrance(view, root, icon).then(finish, finish);
    },
    [enter, setOpening]
  );

  // Pressed before React was ready.
  useEffect(() => {
    if (!isWaiting) return;
    const early = VIEWS.find(({ id }) => id === window.earlyChoice);
    if (!early) return;
    const timer = window.setTimeout(() => choose(early.id));
    return () => window.clearTimeout(timer);
  }, [isWaiting, choose]);

  useEffect(() => {
    if (!isWaiting) return;
    function handleKey(event: globalThis.KeyboardEvent) {
      const step = ARROW_STEPS[event.key];
      if (!step || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      const choices = getChoices();
      const here = choices.findIndex((choice) => choice === document.activeElement);
      const next = here < 0 ? 0 : Math.min(choices.length - 1, Math.max(0, here + step));
      choices[next].focus();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isWaiting]);

  // ── The blog ───────────────────────────────────────────────────────────────

  const rest = useCallback(() => {
    window.clearTimeout(patience.current);
    groundRef.current?.getAnimations().forEach((animation) => animation.cancel());
  }, []);

  // Back from the blog can bring this page back exactly as it was left.
  useEffect(() => {
    window.addEventListener("pageshow", rest);
    return () => {
      window.removeEventListener("pageshow", rest);
      window.clearTimeout(patience.current);
    };
  }, [rest]);

  /** The link does the rest. This clears the screen to the blog's background. */
  function handleBlog(event: MouseEvent) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    rest();
    groundRef.current?.animate(
      { opacity: [0, 1] },
      { duration: prefersStillness() ? STILL_MS : 220, easing: "ease-out", fill: "forwards" }
    );
    patience.current = window.setTimeout(rest, BLOG_PATIENCE_MS);
  }

  function handleBlogKey(event: KeyboardEvent<HTMLAnchorElement>) {
    if (event.key !== " ") return;
    event.preventDefault();
    event.currentTarget.click();
  }

  return (
    <div
      ref={rootRef}
      data-entrance
      data-opening={opening ?? undefined}
      className="fixed inset-0 text-ink"
      // React 18 has no `inert` prop, and passes the attribute through as text.
      {...(opening ? { inert: "" as unknown as boolean } : {})}
    >
      <div data-entrance-veil className="entrance-veil absolute inset-0" aria-hidden="true" />

      <main className="entrance-arrives absolute inset-0 grid justify-items-center overflow-auto px-5 pb-[60px] pt-9 [--column:min(264px,calc((100vw-40px-2*var(--gap))/3))] [--gap:clamp(4px,2.2vw,40px)] [--icon:clamp(88px,14vh,128px)] [align-content:safe_center]">
        <Clock />

        <div className="mb-[clamp(24px,8vh,84px)] grid justify-items-center gap-3">
          <Image
            src={PORTFOLIO_LOGO_DARK_SRC}
            alt=""
            width={96}
            height={96}
            loading="eager"
            className="h-auto w-[clamp(64px,10vh,92px)] rounded-full shadow-[0_0_0_1px_var(--color-dock-edge),0_8px_24px_rgba(0,0,0,0.28)]"
          />
          <h1 className="text-[28px] font-semibold leading-[1.2] tracking-[-0.012em]">
            {resume.basics.name}
          </h1>
        </div>

        <div
          role="group"
          aria-label="Where to start"
          className="flex items-start justify-center gap-[var(--gap)]"
        >
          {VIEWS.map(({ id, label, says }) => (
            <button
              key={id}
              type="button"
              data-choice={id}
              data-pressed={opening === id ? "" : undefined}
              aria-labelledby={`entrance-${id}`}
              aria-describedby={`entrance-${id}-says`}
              onClick={() => choose(id)}
              className={CHOICE}
            >
              <AppIcon app={id} size={128} isFirst className={ICON} />
              <span id={`entrance-${id}`} className={LABEL}>
                {label}
              </span>
              <span id={`entrance-${id}-says`} className={SAYS}>
                {says}
              </span>
            </button>
          ))}

          <a
            href={BLOG_URL}
            data-choice="blog"
            aria-labelledby="entrance-blog"
            aria-describedby="entrance-blog-says entrance-blog-address"
            draggable={false}
            onClick={handleBlog}
            onKeyDown={handleBlogKey}
            className={CHOICE}
          >
            <AppIcon app="glass-atlas" size={128} isFirst className={ICON} />
            <span id="entrance-blog" className={LABEL}>
              Blog
            </span>
            <span id="entrance-blog-says" className={SAYS}>
              Read my notes on building software and working with AI agents.
            </span>
            <span
              id="entrance-blog-address"
              className="mt-2 flex items-center gap-[3px] whitespace-nowrap text-[14px] leading-[1.45]"
            >
              glassatlas.dev
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </a>
        </div>
      </main>

      <div
        ref={groundRef}
        className="pointer-events-none absolute inset-0 bg-[var(--color-glass-atlas)] opacity-0"
        aria-hidden="true"
      />

      {/* What the page brings along as it opens, until it fills the screen. */}
      {opening === "page" && (
        <div data-entrance-sheet className="absolute inset-0 overflow-hidden">
          <Wallpaper />
        </div>
      )}
    </div>
  );
}
