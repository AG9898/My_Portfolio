import { useCallback, useEffect, useState } from "react"
import { useReducedMotion } from "framer-motion"
import { RotateCcw } from "lucide-react"
import { BUDDY_BANNER, BUDDY_TAGLINE, TERMINAL_SCRIPT } from "./buddyData"

interface TerminalSimulatorProps {
  onStateChange: (state: string) => void
}

// Timing constants (ms)
const BANNER_LINE_DELAY = 60
const CHAR_DELAY = 85
const POST_COMMAND_PAUSE = 600
const OUTPUT_LINE_DELAY = 130
const INTER_COMMAND_PAUSE = 900

interface TerminalLine {
  kind: "banner" | "tagline" | "prompt" | "command" | "output" | "blank"
  text: string
  /** For "command" lines: how many chars are currently visible */
  visibleChars?: number
}

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

export default function TerminalSimulator({ onStateChange }: TerminalSimulatorProps) {
  const [lines, setLines] = useState<TerminalLine[]>([])
  const [done, setDone] = useState(false)
  const [replayKey, setReplayKey] = useState(0)

  const reduceMotion = useReducedMotion()

  const appendLine = useCallback((line: TerminalLine) => {
    setLines((prev) => [...prev, line])
  }, [])

  const updateLastLine = useCallback((updater: (prev: TerminalLine) => TerminalLine) => {
    setLines((prev) => {
      if (prev.length === 0) return prev
      const updated = [...prev]
      updated[updated.length - 1] = updater(updated[updated.length - 1])
      return updated
    })
  }, [])

  useEffect(() => {
    // Belongs to this run, so a replay can never revive the one before it.
    let cancelled = false
    setLines([])
    setDone(false)

    if (reduceMotion) {
      setLines([
        ...BUDDY_BANNER.split("\n").map((text): TerminalLine => ({ kind: "banner", text })),
        { kind: "tagline", text: BUDDY_TAGLINE },
        ...TERMINAL_SCRIPT.flatMap((entry): TerminalLine[] => [
          { kind: "command", text: entry.command },
          ...entry.output.map(
            (text): TerminalLine => ({ kind: text === "" ? "blank" : "output", text })
          ),
        ]),
      ])
      return
    }

    async function run() {
      // 1. Render banner lines
      for (const bannerLine of BUDDY_BANNER.split("\n")) {
        if (cancelled) return
        appendLine({ kind: "banner", text: bannerLine })
        await sleep(BANNER_LINE_DELAY)
      }

      if (cancelled) return
      appendLine({ kind: "tagline", text: BUDDY_TAGLINE })
      await sleep(500)

      // 2. Step through script entries
      for (const entry of TERMINAL_SCRIPT) {
        if (cancelled) return

        // Show prompt + start typing command
        appendLine({ kind: "command", text: entry.command, visibleChars: 0 })

        // Typewriter: reveal one character at a time
        for (let i = 1; i <= entry.command.length; i++) {
          if (cancelled) return
          await sleep(CHAR_DELAY)
          const chars = i
          updateLastLine((prev) => ({ ...prev, visibleChars: chars }))
        }

        if (cancelled) return
        await sleep(POST_COMMAND_PAUSE)

        // Reveal output lines
        for (const outputLine of entry.output) {
          if (cancelled) return
          appendLine({ kind: outputLine === "" ? "blank" : "output", text: outputLine })
          await sleep(OUTPUT_LINE_DELAY)
        }

        if (cancelled) return
        // Notify parent of state change after all output is shown
        onStateChange(entry.petState)

        await sleep(INTER_COMMAND_PAUSE)
      }

      if (!cancelled) {
        setDone(true)
      }
    }

    run()

    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [replayKey, reduceMotion])

  function handleReplay() {
    setReplayKey((k) => k + 1)
    onStateChange("idle")
  }

  return (
    <div className="relative w-full overflow-hidden rounded-[10px] border border-rule bg-paper-raised font-mono text-[12px] leading-relaxed">
      {/* The newest line stays in view. Still, complete text when motion is reduced. */}
      <div
        className={`flex flex-col space-y-0.5 px-4 py-3 ${
          reduceMotion ? "" : "h-[300px] justify-end overflow-hidden"
        }`}
      >
        {lines.map((line, idx) => {
          if (line.kind === "banner") {
            return (
              <div key={idx} className="whitespace-pre text-tint-ink">
                {line.text}
              </div>
            )
          }
          if (line.kind === "tagline") {
            return (
              <div key={idx} className="mb-2 whitespace-pre text-ink-soft">
                {line.text}
              </div>
            )
          }
          if (line.kind === "blank") {
            return <div key={idx} className="h-1 shrink-0" />
          }
          if (line.kind === "command") {
            const visible = line.visibleChars ?? line.text.length
            const displayed = line.text.slice(0, visible)
            const cursor = visible < line.text.length
            return (
              <div key={idx} className="flex items-center gap-1.5">
                <span className="text-tint-ink select-none">$</span>
                <span className="text-ink">
                  {displayed}
                  {cursor && (
                    <span
                      className="inline-block w-1.5 h-3.5 bg-ink-soft align-middle ml-px animate-pulse"
                      aria-hidden="true"
                    />
                  )}
                </span>
              </div>
            )
          }
          if (line.kind === "output") {
            return (
              <div key={idx} className="whitespace-pre-wrap pl-4 text-ink-soft">
                {line.text}
              </div>
            )
          }
          return null
        })}

        {/* Blinking cursor at bottom when idle/not done */}
        {!done && lines.length === 0 && (
          <div className="flex items-center gap-1.5">
            <span className="text-tint-ink select-none">$</span>
            <span
              className="inline-block w-1.5 h-3.5 bg-ink-soft align-middle animate-pulse"
              aria-hidden="true"
            />
          </div>
        )}
      </div>

      {done && (
        <button
          type="button"
          onClick={handleReplay}
          className="absolute right-3 top-3 flex h-7 items-center gap-1.5 rounded-md border border-rule bg-[var(--color-button)] px-2.5 font-sans text-[12px] font-medium text-ink hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Replay
        </button>
      )}
    </div>
  )
}
