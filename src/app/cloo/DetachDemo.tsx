"use client"

// The idea behind Cloo in one interaction: close the window and the work behind
// it carries on. Drawn for this page; the tasks and counts are made up.

import { useEffect, useState } from "react"
import { useReducedMotion } from "framer-motion"
import { MAIN_BUTTON } from "@/app/components/WindowContent/parts"

const TASKS = [
  { name: "codex", task: "fix the login test", rate: 3 },
  { name: "claude", task: "update changelog", rate: 2 },
  { name: "shell", task: "watch the build", rate: 1 },
] as const

const TICK_MS = 700

export default function DetachDemo() {
  const reduceMotion = useReducedMotion() ?? false
  const [ticks, setTicks] = useState(12)
  const [attached, setAttached] = useState(true)

  useEffect(() => {
    if (reduceMotion) return
    const timer = window.setInterval(() => setTicks((current) => current + 1), TICK_MS)
    return () => window.clearInterval(timer)
  }, [reduceMotion])

  function toggle() {
    setAttached((current) => !current)
    // Without the ticking, show that time passed while nobody was looking.
    if (reduceMotion) setTicks((current) => current + 20)
  }

  return (
    <figure>
      <div className="grid gap-3 win-md:grid-cols-2">
        <div className="flex min-h-[150px] flex-col">
          <p className="mb-1.5 text-[12px] text-ink-soft">Your window</p>
          <div
            className={`flex-1 rounded-[10px] border px-3.5 py-3 ${
              attached
                ? "border-cloo-accent bg-cloo-surface text-cloo-primary"
                : "flex items-center justify-center border-dashed border-ink-soft"
            }`}
          >
            {attached ? (
              <ul className="space-y-1.5 font-mono text-[12px]">
                {TASKS.map((task) => (
                  <li key={task.name} className="flex justify-between gap-3">
                    <span className="truncate">
                      <span className="text-cloo-accent">{task.name}</span> {task.task}
                    </span>
                    <span className="shrink-0 tabular-nums text-cloo-success">
                      {ticks * task.rate} lines
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[13px] text-ink-soft">Closed. Nobody is watching.</p>
            )}
          </div>
        </div>

        <div className="flex min-h-[150px] flex-col">
          <p className="mb-1.5 text-[12px] text-ink-soft">Background process</p>
          <div className="flex-1 rounded-[10px] bg-cloo-raised text-cloo-primary px-3.5 py-3">
            <ul className="space-y-1.5 font-mono text-[12px]">
              {TASKS.map((task) => (
                <li key={task.name} className="flex justify-between gap-3">
                  <span>{task.name}</span>
                  <span className="tabular-nums text-cloo-success">
                    running, {ticks * task.rate} lines
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <button
          type="button"
          onClick={toggle}
          className={MAIN_BUTTON}
        >
          {attached ? "Close the window" : "Open it again"}
        </button>
        <figcaption className="text-[12px] text-ink-soft">
          Drawn for this page, with made-up tasks.
        </figcaption>
      </div>
    </figure>
  )
}
