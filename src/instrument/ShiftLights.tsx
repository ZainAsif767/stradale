"use client"

import { useEffect, useRef } from "react"
import { ignition } from "@/lib/ignition"
import { REDLINE, revs } from "@/lib/revs"
import styles from "./ShiftLights.module.css"

const CALM = 13
const HOT = 3
const FIRST = 1400
const lamps = [
  ...Array.from({ length: CALM }, (_, i) => FIRST + (REDLINE - 300 - FIRST) * i / (CALM - 1)),
  ...Array.from({ length: HOT }, (_, i) => REDLINE + 100 * i)
]

export default function ShiftLights({ gear }: { gear: number }) {
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = root.current!
    const lights = Array.from(el.querySelectorAll("i"))
    let lit = -1
    let release: (() => void) | undefined
    const follow = () => {
      const { rpm } = revs.get()
      const count = lamps.filter(at => rpm >= at).length
      if (count === lit) return
      lit = count
      lights.forEach((light, i) => light.toggleAttribute("data-lit", i < count))
      el.toggleAttribute("data-limit", count === lamps.length)
    }
    const cancel = ignition.whenDone(() => {
      follow()
      release = revs.subscribe(follow)
    })
    return () => {
      cancel()
      release?.()
    }
  }, [])

  return (
    <div ref={root} className={styles.lights} aria-hidden="true">
      <div className={styles.row}>
        {lamps.map((at, i) => <i key={at} className={i >= CALM ? styles.hot : undefined} />)}
      </div>
      <span key={gear} className={styles.gear}>{gear}</span>
    </div>
  )
}
