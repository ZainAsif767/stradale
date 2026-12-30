import type { Detail } from "@/content"
import { gsap, onEnter } from "@/lib/motion"

/** Fractions of the photograph. */
type Point = { x: number; y: number }

type Parts = {
  root: HTMLElement
  word: HTMLElement
  plate: HTMLElement
  cue: HTMLElement
  aim: (x: number, y: number) => void
  details: readonly Detail[]
  passing: boolean
}

export type Lamp = {
  shine(x: number, y: number): void
  point(detail: number): void
  let(): void
  stop(): void
}

/** What the unheld light visits, once. It starts on the left bank, away from the tachometer, and ends there too. */
const TOUR: Point[] = [
  { x: 0.64, y: 0.16 },
  { x: 0.33, y: 0.34 },
  { x: 0.2, y: 0.5 },
  { x: 0.19, y: 0.77 },
  { x: 0.48, y: 0.62 },
  { x: 0.69, y: 0.36 },
  { x: 0.78, y: 0.45 },
  { x: 0.5, y: 0.5 }
]
const HOME: Point = { x: 0.2, y: 0.67 }
/** Beside the number, once that takes the screen. */
const PIPES: Point = { x: 0.17, y: 0.74 }

/** Phones: where the light stands and where the frame is centred, before the notes and then for each of them. */
const VIEWS: { light: Point; centre: number }[] = [
  { light: { x: 0.3, y: 0.5 }, centre: 0.38 },
  { light: { x: 0.31, y: 0.42 }, centre: 0.35 },
  { light: { x: 0.79, y: 0.5 }, centre: 0.76 },
  { light: { x: 0.17, y: 0.76 }, centre: 0.21 }
]

const STEP = 1.7
const CROSSING = 2.2
const LINGER = 1400
const PATIENCE = 5000

const clamp = gsap.utils.clamp
const smooth = (p: number) => p * p * (3 - 2 * p)

const tour = (t: number): Point => {
  const at = (n: number) => TOUR[n] ?? (n < 0 ? TOUR[0] : HOME)
  const i = Math.floor(t)
  const f = t - i
  const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
  const spline = (k: "x" | "y") =>
    0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f ** 3)
  return { x: spline("x"), y: spline("y") }
}

/** Takes the light over the word, then around the engine, until the visitor takes it. */
export function carryTorch({ root, word, plate, cue, aim, details, passing }: Parts): Lamp {
  const shell = plate.parentElement!
  const number = root.lastElementChild as HTMLElement
  const items = Array.from(root.querySelectorAll<HTMLElement>("[data-passing]"))
  const spots = details.map(({ x, y }) => ({ x: x / 100, y: y / 100 }))
  const size = { w: 0, h: 0, shell: 0 }
  const to: Point = { x: 0, y: -0.3 }
  const found = new Set<number>()
  let visible = false
  let ticking = false
  let started = false
  let crossed = false
  let toured = false
  let held = false
  let ending = false
  let touched = 0
  let clock = 0
  let time = 0
  let view = 0
  let pan = NaN
  let lift = 0

  root.dataset.live = ""
  gsap.set(word, { "--lit": 0 })

  const panFor = (centre: number) => clamp(Math.min(0, size.shell - size.w), 0, size.shell / 2 - centre * size.w)

  const measure = () => {
    Object.assign(size, { w: plate.offsetWidth, h: plate.offsetHeight, shell: shell.clientWidth })
    if (!passing || !size.w) return
    pan = panFor(VIEWS[view].centre)
    plate.style.transform = `translate3d(${pan}px, 0, 0)`
  }

  const find = (i: number) => {
    if (found.has(i)) return
    found.add(i)
    root.querySelectorAll<HTMLElement>(`[data-detail="${i}"]`).forEach((el) => (el.dataset.found = ""))
  }

  const settle = () => {
    if (crossed) return
    crossed = true
    root.dataset.crossed = ""
    gsap.to(word, { "--lit": 1, duration: 0.9, ease: "power2.out" })
  }

  const overWord = (p: number): Point => {
    const box = plate.getBoundingClientRect()
    const text = word.getBoundingClientRect()
    return {
      x: (text.left - box.left + text.width * (-0.04 + 1.02 * p)) / size.w,
      y: (text.top - box.top + text.height * 0.55) / size.h
    }
  }

  const goal = (): Point => {
    if (!crossed) return overWord(smooth(clock / CROSSING))
    const sway = { x: Math.sin(time * 0.5) * 0.02, y: Math.sin(time * 0.73) * 0.03 }
    const near = (p: Point) => ({ x: p.x + sway.x, y: p.y + sway.y })
    if (passing) return near(VIEWS[view].light)
    if (ending) return near(PIPES)
    const step = (clock - CROSSING) / STEP
    if (!toured && step < TOUR.length) return tour(step)
    toured = true
    const next = spots.find((_, i) => !found.has(i))
    return near(next ?? HOME)
  }

  const pass = () => {
    const line = window.innerHeight * 0.92
    const next = items.reduce((last, item, i) => (item.getBoundingClientRect().top < line ? i + 1 : last), 0)
    if (next !== view) {
      view = next
      held = false
    }
    if (next) find(next - 1)
    // The blued pipes are the last picture: by then the invitation has been made.
    if (next === items.length) root.dataset.taken = ""
  }

  const tick = (_t: number, delta: number) => {
    if (!size.w || !size.h) return
    const dt = Math.min(delta, 60) / 1000
    time += dt
    if (passing) {
      pass()
      const target = panFor(VIEWS[view].centre)
      if (Math.abs(target - pan) > 0.2) {
        pan += (target - pan) * (1 - Math.exp(-dt * 3.4))
        plate.style.transform = `translate3d(${pan.toFixed(1)}px, 0, 0)`
      }
    }
    if (!passing) {
      ending = number.getBoundingClientRect().top < window.innerHeight * 0.72
      root.toggleAttribute("data-ending", ending)
    }
    if (held) {
      if (!ending && found.size < details.length && performance.now() - touched > PATIENCE) held = false
      else return
    }
    if (started) {
      clock += dt
      if (!crossed) {
        word.style.setProperty("--lit", (smooth(Math.min(1, clock / CROSSING)) * 0.82 + 0.02).toFixed(3))
        if (clock >= CROSSING) settle()
      }
    }
    const wish = goal()
    const pull = started ? 1 - Math.exp(-dt * (crossed ? 2.8 : 10)) : 1
    to.x += (wish.x - to.x) * pull
    to.y += (wish.y - to.y) * pull
    aim(to.x, to.y)
  }

  const begin = () => {
    if (started) return
    started = true
    if (word.getBoundingClientRect().bottom > 0) return
    clock = CROSSING
    settle()
  }

  const hold = (at: Point) => {
    window.clearTimeout(lift)
    started = true
    toured = true
    clock = Math.max(clock, CROSSING)
    settle()
    held = true
    touched = performance.now()
    Object.assign(to, at)
  }
  const take = (x: number, y: number) => {
    const box = plate.getBoundingClientRect()
    if (!box.width || !box.height) return
    root.dataset.taken = ""
    hold({ x: (x - box.left) / box.width, y: (y - box.top) / box.height })
    aim(to.x, to.y)
  }
  const mouse = (event: PointerEvent) => event.pointerType !== "touch" && take(event.clientX, event.clientY)
  const leave = (event: PointerEvent) => {
    if (event.pointerType !== "touch") held = false
  }
  const finger = (event: TouchEvent) => take(event.touches[0].clientX, event.touches[0].clientY)
  const release = () => {
    window.clearTimeout(lift)
    lift = window.setTimeout(() => (held = false), LINGER)
  }

  const run = () => {
    if (visible === ticking) return
    ticking = visible
    if (visible) gsap.ticker.add(tick)
    else gsap.ticker.remove(tick)
  }
  const watch = new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1].isIntersecting
    run()
  })
  const resize = new ResizeObserver(measure)
  watch.observe(root)
  resize.observe(plate)
  resize.observe(shell)
  const stops = [onEnter(word, begin, "0px 0px -42% 0px"), onEnter(shell, begin, "0px 0px -55% 0px")]

  root.addEventListener("pointermove", mouse)
  root.addEventListener("pointerleave", leave)
  plate.addEventListener("touchstart", finger, { passive: true })
  plate.addEventListener("touchmove", finger, { passive: true })
  plate.addEventListener("touchend", release)
  plate.addEventListener("touchcancel", release)

  return {
    shine(x, y) {
      if (!size.w) return
      if (crossed) {
        const reach = Math.max(64, size.w * 0.115)
        spots.forEach((spot, i) => Math.hypot((x - spot.x) * size.w, (y - spot.y) * size.h) < reach && find(i))
      }
      if (root.dataset.taken !== undefined) return
      root.toggleAttribute("data-inside", crossed && y > 0.24)
      // The cue rides on the rim of the pool, always on the side with more room, and slides across when that changes.
      const rim = clamp(104, 352, size.w * 0.19)
      const side = (at: number) => clamp(-1, 1, (0.54 - at) * 12)
      const cx = x * size.w + (passing ? 0 : side(x) * (rim * 0.62 + cue.offsetWidth / 2))
      const cy = y * size.h + (passing ? side(y) * rim * 0.74 : 0)
      cue.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0) translate(-50%, -50%)`
    },
    point(i) {
      hold({ ...spots[i] })
      touched = Infinity
      aim(to.x, to.y)
      find(i)
    },
    let() {
      held = false
    },
    stop() {
      visible = false
      run()
      window.clearTimeout(lift)
      watch.disconnect()
      resize.disconnect()
      stops.forEach((stop) => stop())
      root.removeEventListener("pointermove", mouse)
      root.removeEventListener("pointerleave", leave)
      plate.removeEventListener("touchstart", finger)
      plate.removeEventListener("touchmove", finger)
      plate.removeEventListener("touchend", release)
      plate.removeEventListener("touchcancel", release)
      gsap.killTweensOf(word)
      word.style.removeProperty("--lit")
      plate.style.removeProperty("transform")
      cue.style.removeProperty("transform")
      for (const flag of ["live", "taken", "crossed", "inside", "ending"]) delete root.dataset[flag]
      root.querySelectorAll<HTMLElement>("[data-found]").forEach((el) => delete el.dataset.found)
    }
  }
}
