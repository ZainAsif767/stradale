import { media } from "./media"

const LIMIT = 3500

let done = false
const waiting = new Set<() => void>()

function complete() {
  if (done) return
  done = true
  const queue = [...waiting]
  waiting.clear()
  queue.forEach((fn) => fn())
}

/** The loader's "done" signal. Everything that should wait for the hero to be visible hangs off this. */
export const ignition = {
  get done() {
    return done
  },
  complete,
  whenDone(fn: () => void) {
    if (done) {
      fn()
      return () => {}
    }
    waiting.add(fn)
    return () => {
      waiting.delete(fn)
    }
  }
}

if (typeof window !== "undefined") {
  if (window.matchMedia(media.reduced).matches) complete()
  else window.setTimeout(complete, LIMIT)
}
