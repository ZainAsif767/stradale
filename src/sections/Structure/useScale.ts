import type { RefObject } from "react"
import { ignition } from "@/lib/ignition"
import { gsap, media, ScrollTrigger, useGSAP } from "@/lib/motion"
import type { FigureHandle } from "@/ui"

/** Radians per second and damping ratio: the dial's needle, with a car on it. */
const OMEGA = 8.5
const DAMPING = 0.6
/** Share of the weight that scrolling loads. The rest drops on at the end, so the reading swings and settles. */
const LOADED = 0.8

type Refs = {
  numeral: RefObject<HTMLDivElement | null>
  pointer: RefObject<HTMLDivElement | null>
  figure: RefObject<FigureHandle | null>
}

/** A weighing scale: scroll sets the load, a damped spring carries the reading, the numeral and the pointer. */
export function useScale({ numeral, pointer, figure }: Refs) {
  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add(media.motion, () => {
      const pan = numeral.current
      const mark = pointer.current
      const readout = figure.current
      if (!pan || !mark || !readout) return

      let load = 0
      let reading = 0
      let speed = 0
      let running = false

      const show = () => {
        readout.set(reading)
        pan.style.transform = `translate3d(0, ${((reading - 1) * 16).toFixed(3)}%, 0)`
        mark.style.transform = `translate3d(${((reading - 1) * 100).toFixed(3)}%, 0, 0)`
      }

      const step = (_time: number, delta: number) => {
        const dt = Math.min(delta, 34) / 1000
        speed += (OMEGA * OMEGA * (load - reading) - 2 * DAMPING * OMEGA * speed) * dt
        reading += speed * dt
        if (Math.abs(load - reading) < 0.0003 && Math.abs(speed) < 0.003) {
          reading = load
          speed = 0
          running = false
          gsap.ticker.remove(step)
        }
        show()
      }

      const wake = () => {
        if (running || !ignition.done) return
        running = true
        gsap.ticker.add(step)
      }

      const weigh = ({ progress }: ScrollTrigger) => {
        load = progress >= 0.999 ? 1 : progress * LOADED
        wake()
      }

      show()
      ScrollTrigger.create({
        trigger: pan.parentElement,
        start: "top 96%",
        end: "top 52%",
        invalidateOnRefresh: true,
        onUpdate: weigh,
        onRefresh: weigh
      })
      const cancel = ignition.whenDone(wake)

      return () => {
        cancel()
        gsap.ticker.remove(step)
        readout.set(1)
        pan.style.transform = ""
        mark.style.transform = ""
      }
    })
  })
}
