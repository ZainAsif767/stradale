import { useEffect, useRef } from "react"
import { prefersReducedMotion } from "@/lib/motion"
import type { Position } from "./useGears"

export type GateShape = { pitch: number, reach: number, slot: number, knob: number, pad: number }

type Point = { x: number, y: number }

/** R sits alone on the left plane; 1-2, 3-4 and 5-6 follow, odd gears forward. */
const NEUTRAL_PLANE = 2

export const plane = (position: Position) => position === 0 ? 0 : Math.ceil(position / 2)
export const forward = (position: Position) => position === 0 || position % 2 === 1

export function place(shape: GateShape, position?: Position): Point {
  const neutral = shape.reach + shape.pad
  if (position === undefined) return { x: shape.pitch * (NEUTRAL_PLANE + .5), y: neutral }
  return {
    x: shape.pitch * (plane(position) + .5),
    y: neutral + (forward(position) ? -shape.reach : shape.reach)
  }
}

export function useLever(shape: GateShape, position?: Position) {
  const knob = useRef<SVGGElement>(null)
  const at = useRef<Point>(null)

  useEffect(() => {
    const el = knob.current!
    const move = (point: Point) => {
      at.current = point
      el.setAttribute("transform", `translate(${point.x.toFixed(2)} ${point.y.toFixed(2)})`)
    }
    const from = at.current
    const to = place(shape, position)
    if (!from || prefersReducedMotion()) {
      move(to)
      return
    }

    // The knob can only travel inside the slots: back to neutral, across, then in.
    const neutral = shape.reach + shape.pad
    const route = from.x === to.x ? [from, to] : [from, { x: from.x, y: neutral }, { x: to.x, y: neutral }, to]
    const legs = route.slice(1).map((end, i) => ({
      start: route[i],
      end,
      length: Math.hypot(end.x - route[i].x, end.y - route[i].y)
    }))
    const total = legs.reduce((sum, leg) => sum + leg.length, 0)
    if (total < .01) return
    const duration = 200 + 45 * (total / shape.pitch)
    const began = performance.now()
    let frame = requestAnimationFrame(function step(now) {
      const p = Math.max(0, Math.min(1, (now - began) / duration))
      let distance = total * (1 - (1 - p) ** 3)
      const leg = legs.find(({ length }, i) => {
        if (distance <= length || i === legs.length - 1) return true
        distance -= length
        return false
      })!
      const share = leg.length ? Math.min(1, distance / leg.length) : 1
      move({
        x: leg.start.x + (leg.end.x - leg.start.x) * share,
        y: leg.start.y + (leg.end.y - leg.start.y) * share
      })
      if (p < 1) frame = requestAnimationFrame(step)
    })
    return () => cancelAnimationFrame(frame)
  }, [shape, position])

  return knob
}
