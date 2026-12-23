"use client"

// A small model of Cloo's attention queue, with made-up panes. The marks, the
// wording, and the keys are the product's own.

import { useState, type KeyboardEvent } from "react"
import { PUSH_BUTTON } from "@/app/components/WindowContent/parts"

type Signal = "needs input" | "failed" | "ready" | "working" | "quiet"

const MARK: Record<Signal, { mark: string; color: string }> = {
  "needs input": { mark: "!", color: "text-cloo-warning" },
  failed: { mark: "x", color: "text-cloo-error" },
  ready: { mark: "+", color: "text-cloo-success" },
  working: { mark: "*", color: "text-cloo-info" },
  quiet: { mark: "-", color: "text-cloo-text" },
}

const PANES: { id: number; name: string; signal: Signal }[] = [
  { id: 1, name: "shell", signal: "quiet" },
  { id: 2, name: "claude", signal: "needs input" },
  { id: 3, name: "build", signal: "failed" },
  { id: 4, name: "codex", signal: "working" },
  { id: 5, name: "docs", signal: "ready" },
]

/** Newest first, as the app lists them. */
const QUEUE = [3, 2, 5]

export default function AttentionDemo() {
  const [queue, setQueue] = useState(QUEUE)
  const [cursor, setCursor] = useState(0)
  const [focused, setFocused] = useState(1)

  const current = queue[cursor]
  const count = (signal: Signal) =>
    queue.filter((id) => PANES.find((pane) => pane.id === id)?.signal === signal).length
  const tally =
    [
      [count("needs input"), "!"],
      [count("failed"), "x"],
      [count("ready"), "+"],
    ]
      .filter(([total]) => Number(total) > 0)
      .map(([total, mark]) => `${total}${mark}`)
      .join(" ") || "0!"

  function acknowledge() {
    setQueue((list) => list.filter((id) => id !== current))
    setCursor((index) => Math.max(0, Math.min(index, queue.length - 2)))
  }

  function handleKeys(event: KeyboardEvent) {
    if (queue.length === 0) return
    if (event.key === "ArrowDown") setCursor((index) => Math.min(index + 1, queue.length - 1))
    else if (event.key === "ArrowUp") setCursor((index) => Math.max(index - 1, 0))
    else if (event.key === "Enter") setFocused(current)
    else if (event.key === "a") acknowledge()
    else return
    event.preventDefault()
  }

  return (
    <div data-guide-spot="cloo-attention">
      <div className="overflow-hidden rounded-[10px] bg-cloo-surface font-mono text-[12px] leading-[1.7] text-cloo-text">
        <ul className="grid grid-cols-2 gap-1.5 p-2 win-md:grid-cols-5" aria-label="Panes">
          {PANES.map((pane) => {
            const { mark, color } = MARK[pane.signal]
            return (
              <li
                key={pane.id}
                className={`rounded-md border px-2 py-1.5 ${
                  pane.id === focused ? "border-cloo-accent" : "border-cloo-border"
                }`}
              >
                <span className="block text-cloo-primary">
                  {pane.id} {pane.name}
                </span>
                <span className={color}>
                  {mark} {pane.signal}
                </span>
              </li>
            )
          })}
        </ul>

        <div
          tabIndex={0}
          role="listbox"
          aria-label="Attention queue. Arrow keys move, Enter goes to the pane, A acknowledges."
          aria-activedescendant={current ? `cloo-signal-${current}` : undefined}
          onKeyDown={handleKeys}
          className="mx-2 min-h-[112px] rounded-md border border-cloo-accent bg-cloo-raised px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cloo-accent"
        >
          <p className="text-cloo-accent" role="presentation">
            attention {queue.length > 0 ? `${cursor + 1}/${queue.length}` : "0"}
          </p>
          {queue.length === 0 && <p role="presentation">Nothing needs you.</p>}
          {queue.map((id, index) => {
            const pane = PANES.find((candidate) => candidate.id === id)
            if (!pane) return null
            const { mark, color } = MARK[pane.signal]
            return (
              <div
                key={id}
                id={`cloo-signal-${id}`}
                role="option"
                aria-selected={index === cursor}
                onClick={() => setCursor(index)}
                className="cursor-default text-cloo-primary"
              >
                {index === cursor ? "> " : "  "}
                {id} {pane.name}{" "}
                <span className={color}>
                  {mark} {pane.signal}
                </span>
              </div>
            )
          })}
        </div>

        <p className="flex justify-between px-3 py-1.5" aria-live="polite">
          <span>
            in {focused} {PANES.find((pane) => pane.id === focused)?.name}
          </span>
          <span>{tally}</span>
        </p>
      </div>

      <div className="mt-2.5 flex flex-wrap gap-2">
        <button
          type="button"
          disabled={!current}
          onClick={() => setFocused(current)}
          className={`${PUSH_BUTTON} disabled:opacity-50`}
        >
          Go to the pane
        </button>
        <button
          type="button"
          disabled={!current}
          onClick={acknowledge}
          className={`${PUSH_BUTTON} disabled:opacity-50`}
        >
          Acknowledge
        </button>
        {queue.length < QUEUE.length && (
          <button
            type="button"
            onClick={() => {
              setQueue(QUEUE)
              setCursor(0)
            }}
            className={PUSH_BUTTON}
          >
            Start over
          </button>
        )}
      </div>
    </div>
  )
}
