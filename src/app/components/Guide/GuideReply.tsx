// ─── GuideReply ───────────────────────────────────────────────────────────────
// A reply's bubble, and the dots that wait in its place. While the reply arrives
// it shows an even flow of words (guidePacing.ts). Only what shows is paced: the
// message always has the whole text.

import { ArrowUpRight } from "lucide-react";
import { useLayoutEffect, useMemo, useRef, useState, type MutableRefObject, type ReactNode } from "react";
import type { GuideMessage } from "./guideConversation";
import { getLinkProps } from "./guideLinks";
import { cutReply, readReply } from "./guideMarkdown";
import { createPacer, type Pacer } from "./guidePacing";
import { bringConversation } from "./guideReturn";
import { BUBBLE, PILL } from "./guideStyles";
import GuideText from "./GuideText";

/** Older than this when it is first drawn, a message was there before the pane. */
const NEW_MS = 500;

/** Only what just happened moves into place, not what is there when the pane opens. */
export const useIsNew = ({ at }: { at: number }) => useState(() => Date.now() - at < NEW_MS)[0];

const ReplyBubble = ({ children, moves }: { children: ReactNode; moves: boolean }) => (
  <div className={`${BUBBLE} self-start rounded-bl-md bg-chrome text-label-primary ${moves ? "guide-arrives" : ""}`}>
    {children}
  </div>
);

/** As high as a line of text, so the first words take their place without a jump. */
const Dots = () => (
  <span className="flex h-[1.45em] items-center">
    <span className="sr-only">Thinking…</span>
    <span className="guide-dots flex gap-1" aria-hidden="true">
      <span />
      <span />
      <span />
    </span>
  </span>
);

export const WaitingBubble = () => (
  <ReplyBubble moves>
    <Dots />
  </ReplyBubble>
);

/** How much of `words` to show. All of it, unless they are arriving now. */
function useFlow(words: string, isWriting: boolean, isInterrupted: boolean, startsEmpty: boolean, isInstant: boolean) {
  const [shown, setShown] = useState(isWriting && startsEmpty ? 0 : Infinity);
  const pacer = useRef<Pacer | null>(null);

  // Before the browser paints, so the first words show as soon as they arrive.
  useLayoutEffect(() => {
    if (!pacer.current) {
      if (!isWriting) return;
      pacer.current = createPacer(setShown, { isInstant });
      if (!startsEmpty) {
        pacer.current.push(words);
        pacer.current.flush();
      }
    }
    pacer.current.push(words);
    if (isInterrupted) pacer.current.flush();
    else if (!isWriting) pacer.current.finish();
  }, [words, isWriting, isInterrupted, startsEmpty, isInstant]);

  useLayoutEffect(
    () => () => {
      pacer.current?.stop();
      pacer.current = null;
    },
    []
  );

  return shown;
}

export default function GuideReply({
  message,
  isWriting,
  isCutOff,
  isLast,
  reduceMotion,
  shownRef,
}: {
  message: Extract<GuideMessage, { role: "guide" }>;
  /** It is arriving now. */
  isWriting: boolean;
  /** It ended early, so a mark can be missing its other half. */
  isCutOff: boolean;
  isLast: boolean;
  reduceMotion: boolean;
  /** Set to what shows, for Stop. */
  shownRef: MutableRefObject<number>;
}) {
  const isNew = useIsNew(message);
  const [wasWriting] = useState(isWriting);
  const whole = useMemo(
    () => readReply(message.text, isWriting || isCutOff),
    [message.text, isWriting, isCutOff]
  );
  const flow = useFlow(whole.words, isWriting, !isLast, isNew, reduceMotion);
  const shown = message.stoppedAt ?? flow;
  const reply = useMemo(() => cutReply(whole, shown), [whole, shown]);

  useLayoutEffect(() => {
    if (isWriting) shownRef.current = shown;
  }, [isWriting, shown, shownRef]);

  return (
    <>
      <ReplyBubble moves={isNew && !wasWriting}>
        <span className="sr-only">Guide: </span>
        {isWriting && reply.words === "" ? <Dots /> : <GuideText reply={reply} />}
      </ReplyBubble>
      {/* After the text, which would push them down. */}
      {message.links && !isWriting && shown >= whole.words.length && (
        <ul aria-label="Links" className={`flex shrink-0 flex-wrap gap-1.5 ${isNew ? "guide-arrives" : ""}`}>
          {message.links.map(({ label, url }) => (
            <li key={url} className="max-w-full">
              <a {...getLinkProps(url)} onClick={bringConversation} className={`${PILL} flex items-center gap-1`}>
                <span className="truncate">{label}</span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
