"use client"

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react"
import { useReducedMotion } from "framer-motion"
import { PET_ANIMATION_STATES, PETS, type PetId } from "./buddyData"

// Spritesheet layout constants
const COLUMNS = 8
const ROWS = 9

type PetState = keyof typeof PET_ANIMATION_STATES

interface PetSpriteProps {
  state: PetState | string
  pet?: PetId
  /** 1 is the size the frames were drawn at. */
  scale?: number
}

function getStateData(state: string) {
  return PET_ANIMATION_STATES[state] ?? PET_ANIMATION_STATES["idle"]
}

function frameToBackground(col: number, row: number): string {
  const xPct = (col / (COLUMNS - 1)) * 100
  const yPct = (row / (ROWS - 1)) * 100
  return `${xPct}% ${yPct}%`
}

/** Both pets share one frame layout, so only the sheet changes. */
function getSpriteStyle(pet: PetId, scale: number) {
  const { sheet } = PETS.find((candidate) => candidate.id === pet) ?? PETS[0]
  return {
    width: 192 * scale,
    height: 208 * scale,
    backgroundImage: `url(${sheet})`,
    backgroundSize: `${COLUMNS * 100}% ${ROWS * 100}%`,
    backgroundRepeat: "no-repeat",
    imageRendering: "pixelated",
  } as const
}

const subscribeToNothing = () => () => {}

export default function PetSprite({ state, pet = "ragdoll", scale = 1 }: PetSpriteProps) {
  // The server cannot know the setting, so match its markup while hydrating.
  const isHydrated = useSyncExternalStore(subscribeToNothing, () => true, () => false)
  const prefersReduced = useReducedMotion() && isHydrated
  const style = getSpriteStyle(pet, scale)
  const label = `${pet === "penguin" ? "Penguin" : "Ragdoll cat"}, ${state}`

  // For reduced motion: hold the pose that best shows the state
  if (prefersReduced) {
    const { frames } = getStateData(state)
    const frame = frames[Math.floor(frames.length / 2)]
    return (
      <div
        style={{ ...style, backgroundPosition: frameToBackground(frame.col, frame.row) }}
        aria-label={label}
        role="img"
      />
    )
  }

  return <AnimatedSprite state={state} style={style} label={label} />
}

/** Remount with a new key to play a one-shot animation again. */
function AnimatedSprite({
  state: requested,
  style,
  label,
}: {
  state: string
  style: CSSProperties
  label: string
}) {
  const [frameIdx, setFrameIdx] = useState(0)
  const [finished, setFinished] = useState<string | null>(null)

  // One-shot animations settle into their fallback, as they do in the app.
  const state =
    finished === requested ? getStateData(requested).fallback ?? requested : requested

  useEffect(() => setFinished(null), [requested])

  // Track current state and frame idx in refs to avoid stale closures in rAF
  const frameIdxRef = useRef(0)
  const stateRef = useRef(state)
  const rafRef = useRef<number | null>(null)
  const lastTimestampRef = useRef<number | null>(null)
  const elapsedRef = useRef(0)

  useEffect(() => {
    // When state changes, reset to frame 0
    stateRef.current = state
    frameIdxRef.current = 0
    setFrameIdx(0)
    lastTimestampRef.current = null
    elapsedRef.current = 0

    const data = getStateData(state)

    function tick(timestamp: number) {
      if (lastTimestampRef.current === null) {
        lastTimestampRef.current = timestamp
      }
      const delta = timestamp - lastTimestampRef.current
      lastTimestampRef.current = timestamp
      elapsedRef.current += delta

      const currentFrameIdx = frameIdxRef.current
      const frames = data.frames
      const frameDuration = frames[currentFrameIdx]?.ms ?? 120

      if (elapsedRef.current >= frameDuration) {
        elapsedRef.current = 0
        const nextIdx = currentFrameIdx + 1

        if (nextIdx >= frames.length) {
          if (data.once) {
            setFinished(state)
            return
          }
          frameIdxRef.current = 0
          setFrameIdx(0)
        } else {
          frameIdxRef.current = nextIdx
          setFrameIdx(nextIdx)
        }
      }

      rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
    }
  }, [state])

  const currentData = getStateData(state)
  const safeIdx = Math.min(frameIdx, currentData.frames.length - 1)
  const frame = currentData.frames[safeIdx]
  const bgPos = frameToBackground(frame.col, frame.row)

  return (
    <div
      style={{ ...style, backgroundPosition: bgPos }}
      aria-label={label}
      role="img"
    />
  )
}
