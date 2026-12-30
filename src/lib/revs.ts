import { gsap, ScrollTrigger } from "./motion"
import { pageTop, scrollToY } from "./scroll"

export type Gear = 1 | 2 | 3 | 4 | 5 | 6
export type Revs = {
  gear: Gear
  rpm: number
  /** 0..1 inside the current chapter */
  chapter: number
  /** 0..1 of the whole page */
  page: number
  /** px/s, signed, smoothed */
  velocity: number
}

type Chapter = { gear: Gear; el: HTMLElement; start: number; end: number }

export const IDLE = 900
export const REDLINE = 9000
export const LIMIT = 10000

const PEAK = 9300
/** Revs left after each upshift. Ratios close up through the box, so the drop gets smaller. */
const LANDING: Record<Gear, number> = { 1: IDLE, 2: 5000, 3: 5150, 4: 5250, 5: 5350, 6: 5400 }

const listeners = new Set<(r: Revs) => void>()
const shifters = new Set<(from: number, to: number) => void>()

let chapters: Chapter[] = []
let limit = 1
let state: Revs = { gear: 1, rpm: IDLE, chapter: 0, page: 0, velocity: 0 }
let active = false
let ticking = false
let lastY = 0
let still = 0
let travel: { from: Gear; to: Gear } | null = null

const clamp = (n: number) => Math.min(1, Math.max(0, n))

function rpmAt(gear: Gear, chapter: number) {
  const floor = LANDING[gear]
  return floor + (PEAK - floor) * (1 - (1 - chapter) ** 1.35)
}

function measure() {
  const found = Array.from(document.querySelectorAll<HTMLElement>("section[data-gear]"))
    .map((el) => ({ el, gear: Number(el.dataset.gear) as Gear, top: pageTop(el) }))
    .sort((a, b) => a.top - b.top)
  limit = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
  // A chapter takes over once it fills half the screen, so the cut lands on the join.
  const line = window.innerHeight / 2
  chapters = found.map(({ el, gear, top }, i) => {
    const start = i === 0 ? 0 : Math.min(limit, top - line)
    const next = found[i + 1]
    const end = next ? Math.min(limit, next.top - line) : limit
    return { el, gear, start, end: Math.max(start + 1, end) }
  })
}

function read(y: number, velocity: number): Revs {
  let current = chapters[0]
  for (const chapter of chapters) if (y >= chapter.start) current = chapter
  if (!current) return { gear: 1, rpm: IDLE, chapter: 0, page: clamp(y / limit), velocity }
  const progress = clamp((y - current.start) / (current.end - current.start))
  return { gear: current.gear, rpm: rpmAt(current.gear, progress), chapter: progress, page: clamp(y / limit), velocity }
}

function shift(from: Gear, to: Gear) {
  if (from !== to) shifters.forEach((fn) => fn(from, to))
}

function commit(next: Revs, quiet = false) {
  const from = state.gear
  state = next
  if (!quiet) {
    if (!travel) shift(from, next.gear)
    else if (next.gear === travel.to) land()
  }
  listeners.forEach((fn) => fn(next))
}

function tick(_time: number, delta: number) {
  const y = window.scrollY
  const speed = delta > 0 ? ((y - lastY) / delta) * 1000 : 0
  let velocity = state.velocity + (speed - state.velocity) * 0.25
  still = y === lastY ? still + 1 : 0
  lastY = y
  if (still > 2 && Math.abs(velocity) < 4) velocity = 0
  commit(read(y, velocity))
  if (still > 2 && velocity === 0) {
    land()
    sleep()
  }
}

function wake() {
  if (ticking) return
  ticking = true
  still = 0
  gsap.ticker.add(tick)
}

function sleep() {
  ticking = false
  gsap.ticker.remove(tick)
}

function resync() {
  if (!active) return
  measure()
  lastY = window.scrollY
  commit(read(lastY, 0), true)
}

function activate() {
  if (active || typeof window === "undefined") return
  active = true
  measure()
  lastY = window.scrollY
  state = read(lastY, 0)
  window.addEventListener("scroll", wake, { passive: true })
  window.addEventListener("resize", resync)
  window.addEventListener("load", resync)
  ScrollTrigger.addEventListener("refresh", resync)
}

function release() {
  if (!active || listeners.size > 0 || shifters.size > 0) return
  active = false
  sleep()
  window.removeEventListener("scroll", wake)
  window.removeEventListener("resize", resync)
  window.removeEventListener("load", resync)
  ScrollTrigger.removeEventListener("refresh", resync)
}

function land() {
  if (!travel) return
  const { from } = travel
  travel = null
  window.removeEventListener("wheel", land)
  window.removeEventListener("touchstart", land)
  shift(from, state.gear)
}

function goTo(gear: number) {
  if (typeof window === "undefined") return
  const wasActive = active
  if (!wasActive) measure()
  const target = chapters.find((chapter) => chapter.gear === gear)
  if (gear !== 0 && !target) return
  if (active) {
    // Crossing several chapters is one shift, not a strobe of black frames.
    if (!travel) {
      window.addEventListener("wheel", land, { passive: true })
      window.addEventListener("touchstart", land, { passive: true })
    }
    travel = { from: travel?.from ?? state.gear, to: target?.gear ?? 1 }
  }
  scrollToY(target ? pageTop(target.el) : 0, { onComplete: land })
}

export const revs = {
  get(): Revs {
    if (!active && typeof window !== "undefined") {
      measure()
      state = read(window.scrollY, 0)
    }
    return state
  },
  /** Every scroll frame, and once more when the layout is re-measured. Does not fire on subscribe: call get() for the first paint. */
  subscribe(fn: (r: Revs) => void) {
    listeners.add(fn)
    activate()
    return () => {
      listeners.delete(fn)
      release()
    }
  },
  /** A chapter boundary crossed by scrolling. Silent on load, restore and resize; one call per goTo. */
  onShift(fn: (from: number, to: number) => void) {
    shifters.add(fn)
    activate()
    return () => {
      shifters.delete(fn)
      release()
    }
  },
  /** Smooth-scrolls to a chapter. 0 is the top of the page. */
  goTo,
  resync
}
