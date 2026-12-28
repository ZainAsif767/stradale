export interface Scene {
  read(): void
  write(now: number, dt: number): boolean
}

const active = new Set<Scene>()
let frame = 0
let previousTime = 0

function wake() {
  if (!frame && active.size) frame = requestAnimationFrame(tick)
}

function tick(now: number) {
  frame = 0
  const dt = previousTime ? Math.min((now - previousTime) / 1000, 0.1) : 1 / 60
  let again = false
  for (const scene of active) scene.read()
  for (const scene of active) if (scene.write(now, dt)) again = true
  previousTime = again ? now : 0
  if (again) wake()
}

export function addScene(el: Element, scene: Scene, margin = "240px") {
  function activate(visible: boolean) {
    if (visible) {
      if (!active.size) {
        window.addEventListener("scroll", wake, { passive: true })
        window.addEventListener("resize", wake, { passive: true })
      }
      active.add(scene)
      wake()
    } else {
      active.delete(scene)
      if (!active.size) {
        window.removeEventListener("scroll", wake)
        window.removeEventListener("resize", wake)
        cancelAnimationFrame(frame)
        frame = previousTime = 0
      }
    }
  }

  const observer = new IntersectionObserver(entries => {
    activate(entries[entries.length - 1].isIntersecting)
  }, { rootMargin: margin })
  observer.observe(el)
  return () => {
    observer.disconnect()
    activate(false)
  }
}

const styleCache = new WeakMap<HTMLElement, Map<string, string>>()

export function setStyle(el: HTMLElement, prop: string, value: string) {
  let cache = styleCache.get(el)
  if (!cache) {
    cache = new Map()
    styleCache.set(el, cache)
  }
  if (cache.get(prop) === value) return
  el.style.setProperty(prop, value)
  cache.set(prop, value)
}

export function follow(cur: number, target: number, dt: number, tau: number) {
  return tau <= 0 ? target : cur + (target - cur) * -Math.expm1(-Math.max(0, dt) / tau)
}

export const clamp = (t: number) => Math.max(0, Math.min(1, t))

export function smooth(start: number, end: number, value: number) {
  const t = clamp((value - start) / (end - start))
  return t * t * (3 - 2 * t)
}

export function createMonotoneCurve(points: readonly (readonly [number, number])[]) {
  if (points.length < 2) throw new RangeError("A curve needs two or more points.")
  const last = points.length - 1
  const slopes = points.slice(1).map(([x, y], i) => {
    const [prevX, prevY] = points[i]
    if (!(x > prevX)) throw new RangeError("Curve coordinates must increase along the x axis.")
    return (y - prevY) / (x - prevX)
  })
  const tangents = points.map((_, i) => {
    if (i === 0) return slopes[0]
    if (i === last) return slopes[last - 1]
    const a = slopes[i - 1]
    const b = slopes[i]
    return a * b <= 0 ? 0 : (a + b) / 2
  })
  slopes.forEach((slope, i) => {
    if (!slope) {
      tangents[i] = tangents[i + 1] = 0
      return
    }
    const length = Math.hypot(tangents[i] / slope, tangents[i + 1] / slope)
    if (length > 3) {
      tangents[i] *= 3 / length
      tangents[i + 1] *= 3 / length
    }
  })

  return (x: number) => {
    if (x <= points[0][0]) return points[0][1]
    if (x >= points[last][0]) return points[last][1]
    let i = 0
    while (x > points[i + 1][0]) i++
    const [x0, y0] = points[i]
    const [x1, y1] = points[i + 1]
    const h = x1 - x0
    const t = (x - x0) / h
    const u = 1 - t
    return y0 + (y1 - y0) * t * t * (3 - 2 * t) +
      h * u * t * (u * tangents[i] - t * tangents[i + 1])
  }
}

let grain: string | undefined

export function paintGrain(el: HTMLElement) {
  const size = 180
  if (!grain) {
    const canvas = document.createElement("canvas")
    canvas.width = canvas.height = size
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    const pixels = ctx.createImageData(size, size)
    for (let i = 0; i < pixels.data.length; i += 4) {
      const gray = Math.floor(Math.random() * 256)
      pixels.data.fill(gray, i, i + 3)
      pixels.data[i + 3] = 255
    }
    ctx.putImageData(pixels, 0, 0)
    grain = `url(${canvas.toDataURL()})`
  }
  setStyle(el, "background-image", grain)
  setStyle(el, "background-size", `${size / window.devicePixelRatio}px`)
}

export function applyCineReveal(el: HTMLElement, t: number) {
  const eased = smooth(0, 1, t)
  setStyle(el, "opacity", eased.toFixed(4))
  setStyle(el, "filter", eased === 1 ? "none" : `blur(${((1 - eased) * 0.13).toFixed(4)}em)`)
  setStyle(el, "transform", `translate3d(0,${((1 - eased) * 0.22).toFixed(4)}em,0)`)
}
