import { ignition } from "@/lib/ignition"
import { revs } from "@/lib/revs"

type Listener = (from: number, to: number) => void

const QUIET = 700
const listeners = new Set<Listener>()
let release: (() => void) | undefined
let last = -Infinity

function shifted(from: number, to: number) {
  const now = performance.now()
  const crowded = now - last < QUIET
  last = now
  if (ignition.done && !crowded) listeners.forEach(fn => fn(from, to))
}

/** Shifts worth reacting to. Every crossing restarts the quiet period, so a fling through several chapters is one. */
export function onCleanShift(fn: Listener) {
  listeners.add(fn)
  release ??= revs.onShift(shifted)
  return () => {
    listeners.delete(fn)
    if (listeners.size) return
    release?.()
    release = undefined
  }
}
