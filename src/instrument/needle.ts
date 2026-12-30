import { media } from "@/lib/media"
import { LIMIT } from "@/lib/revs"

// Same clock as the car's own dial: 0 at the bottom, 30 degrees per thousand, 9 at three o'clock.
export const angleOf = (rpm: number) => -180 + Math.max(0, Math.min(LIMIT * 1.02, rpm)) * .03

export function polar(angle: number, radius: number) {
  const a = (angle - 90) * Math.PI / 180
  return { x: +(100 + Math.cos(a) * radius).toFixed(2), y: +(100 + Math.sin(a) * radius).toFixed(2) }
}

const STEP = 1 / 240
const STIFFNESS = 520
const DAMPING = 29

export function createNeedle(write: (value: number) => void, start = 0) {
  const still = window.matchMedia(media.reduced)
  let value = start
  let speed = 0
  let target = start
  let frame = 0
  let last = 0
  let owed = 0

  function tick(now: number) {
    owed += Math.min(.05, (now - last) / 1000)
    last = now
    for (; owed >= STEP; owed -= STEP) {
      speed += ((target - value) * STIFFNESS - speed * DAMPING) * STEP
      value += speed * STEP
    }
    if (Math.abs(target - value) < 2 && Math.abs(speed) < 20) {
      value = target
      speed = 0
      frame = 0
    } else {
      frame = requestAnimationFrame(tick)
    }
    write(value)
  }

  return {
    to(next: number) {
      if (next === target) return
      target = next
      if (still.matches) {
        value = next
        write(value)
      } else if (!frame) {
        last = performance.now()
        owed = 0
        frame = requestAnimationFrame(tick)
      }
    },
    stop() {
      cancelAnimationFrame(frame)
      frame = 0
    }
  }
}
