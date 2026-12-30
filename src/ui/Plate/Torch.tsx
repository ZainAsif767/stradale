"use client"

import { useEffect, useImperativeHandle, useRef, type CSSProperties, type ReactNode, type Ref } from "react"
import { gsap, matches, media } from "@/lib/motion"

export type TorchHandle = {
  /** Sends the light to a point, % of the photo, as if a pointer were there. */
  aim(x: number, y: number): void
  /** Lets go: the light returns to its rest point. */
  release(): void
}

type Props = {
  rest: [number, number]
  className: string
  children: ReactNode
  onLight?: (x: number, y: number) => void
  ref?: Ref<TorchHandle>
}

const FOLLOW = 0.14
const RETURN_AFTER = 1400

export function Torch({ rest, className, children, onLight, ref: handle }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const steer = useRef<TorchHandle>(null)
  const report = useRef(onLight)
  const [rx, ry] = rest

  useImperativeHandle(
    handle,
    () => ({
      aim: (x, y) => steer.current?.aim(x, y),
      release: () => steer.current?.release()
    }),
    []
  )

  useEffect(() => {
    report.current = onLight
  }, [onLight])

  useEffect(() => {
    const pool = ref.current
    const frame = pool?.parentElement
    const plate = frame?.parentElement
    if (!pool || !frame || !plate || matches(media.reduced)) return

    const drifts = !matches(media.hover)
    const home = { x: rx / 100, y: ry / 100 }
    const at = { ...home }
    const to = { ...home }
    let held = false
    let visible = false
    let running = false
    let clock = 0
    let timer = 0

    const paint = () => {
      const { offsetWidth: w, offsetHeight: h } = frame
      if (!w || !h) return
      pool.style.setProperty("--tx", `${(at.x * w).toFixed(1)}px`)
      pool.style.setProperty("--ty", `${(at.y * h).toFixed(1)}px`)
      report.current?.(at.x * 100, at.y * 100)
    }

    const tick = (_t: number, delta: number) => {
      if (!held && drifts) {
        clock += delta / 1000
        to.x = home.x + Math.sin(clock * 0.42) * 0.13
        to.y = home.y + Math.sin(clock * 0.61 + 0.8) * 0.12 - 0.086
      }
      const pull = 1 - (1 - FOLLOW) ** (delta / 16.7)
      const gain = held ? pull : pull * 0.35
      at.x += (to.x - at.x) * gain
      at.y += (to.y - at.y) * gain
      paint()
      if (!drifts && Math.abs(to.x - at.x) + Math.abs(to.y - at.y) < 0.0004) pause()
    }
    const run = () => {
      if (running || !visible) return
      running = true
      gsap.ticker.add(tick)
    }
    const pause = () => {
      running = false
      gsap.ticker.remove(tick)
    }

    const aim = (x: number, y: number) => {
      const box = frame.getBoundingClientRect()
      if (!box.width || !box.height) return
      window.clearTimeout(timer)
      held = true
      to.x = (x - box.left) / box.width
      to.y = (y - box.top) / box.height
      run()
    }
    const drop = () => {
      held = false
      to.x = home.x
      to.y = home.y
      run()
    }

    steer.current = {
      aim: (x, y) => {
        window.clearTimeout(timer)
        held = true
        to.x = x / 100
        to.y = y / 100
        run()
      },
      release: drop
    }

    const mouse = (event: PointerEvent) => event.pointerType !== "touch" && aim(event.clientX, event.clientY)
    const leave = (event: PointerEvent) => event.pointerType !== "touch" && drop()
    // Touch events, not pointer events: the browser cancels the pointer as soon as the page scrolls.
    const finger = (event: TouchEvent) => aim(event.touches[0].clientX, event.touches[0].clientY)
    const lift = () => {
      timer = window.setTimeout(drop, RETURN_AFTER)
    }

    const observer = new IntersectionObserver((entries) => {
      // A busy page delivers several at once; only the last one is true now.
      visible = entries[entries.length - 1].isIntersecting
      if (!visible) pause()
      else if (drifts || held) run()
    })
    observer.observe(plate)
    plate.addEventListener("pointermove", mouse)
    plate.addEventListener("pointerleave", leave)
    plate.addEventListener("touchstart", finger, { passive: true })
    plate.addEventListener("touchmove", finger, { passive: true })
    plate.addEventListener("touchend", lift)
    plate.addEventListener("touchcancel", lift)
    return () => {
      steer.current = null
      pause()
      window.clearTimeout(timer)
      observer.disconnect()
      plate.removeEventListener("pointermove", mouse)
      plate.removeEventListener("pointerleave", leave)
      plate.removeEventListener("touchstart", finger)
      plate.removeEventListener("touchmove", finger)
      plate.removeEventListener("touchend", lift)
      plate.removeEventListener("touchcancel", lift)
      pool.style.removeProperty("--tx")
      pool.style.removeProperty("--ty")
    }
  }, [rx, ry])

  return (
    <div ref={ref} className={className} style={{ "--rx": rx / 100, "--ry": ry / 100 } as CSSProperties}>
      {children}
    </div>
  )
}
