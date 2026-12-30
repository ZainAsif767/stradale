"use client"

import { useId } from "react"
import type { Position } from "./useGears"
import { type GateShape, place, useLever } from "./useLever"
import styles from "./Gate.module.css"

const planes = [0, 1, 2, 3]

/** The milled plate, its slots and the lever, drawn from above. Four equal planes, so labels can sit on a 4-column grid. */
export default function Gate({ shape, position, className }: { shape: GateShape, position?: Position, className?: string }) {
  const id = useId()
  const knob = useLever(shape, position)
  const { pitch, reach, slot, pad, knob: r } = shape
  const neutral = reach + pad
  const width = pitch * 4
  const height = neutral * 2
  const x = (p: number) => pitch * (p + .5)
  const slots = [
    `M${x(0)} ${neutral}H${x(3)}`,
    ...planes.map(p => `M${x(p)} ${neutral - reach}V${p ? neutral + reach : neutral}`)
  ].join("")
  const start = place(shape, 1)
  // At icon size two walls and a slot are mush: draw the channel as one line.
  const milled = slot > 3

  return (
    <svg className={className ? `${styles.gate} ${className}` : styles.gate} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}edge`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={width * .3} y2={height}>
          <stop className={styles.dim} offset="0" />
          <stop className={styles.bright} offset="1" />
        </linearGradient>
        <radialGradient id={`${id}knob`} cx=".36" cy=".3" r=".85">
          <stop className={styles.high} offset="0" />
          <stop className={styles.mid} offset=".42" />
          <stop className={styles.low} offset="1" />
        </radialGradient>
      </defs>
      <path d={slots} className={styles.edge} stroke={`url(#${id}edge)`} strokeWidth={milled ? slot + 2 : slot} />
      {milled && <path d={slots} className={styles.slot} strokeWidth={slot} />}
      <g ref={knob} transform={`translate(${start.x} ${start.y})`}>
        <circle className={styles.shadow} cx={r * .14} cy={r * .22} r={r * 1.12} />
        <circle r={r} fill={`url(#${id}knob)`} />
        {r > 8 && <circle className={styles.knurl} r={r * .87} strokeWidth={r * .2} strokeDasharray={`${r * .05} ${r * .05}`} />}
        <circle className={styles.cap} r={r * .6} fill={`url(#${id}knob)`} />
      </g>
    </svg>
  )
}
