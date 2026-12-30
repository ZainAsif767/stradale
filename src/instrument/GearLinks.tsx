"use client"

import type { CSSProperties, MouseEvent, ReactNode } from "react"
import { gears, ui } from "@/content"
import { type Position, TOP_HREF } from "./useGears"
import { forward, plane } from "./useLever"
import styles from "./GearLinks.module.css"

type Props = {
  gear?: number
  onChoose: (event: MouseEvent, position: Position, id?: string) => void
  className?: string
}

const cell = (position: Position): CSSProperties => ({ gridColumn: plane(position) + 1, gridRow: forward(position) ? 1 : 2 })

export default function GearLinks({ gear, onChoose, className }: Props) {
  return (
    <ul className={className ? `${styles.links} ${className}` : styles.links}>
      {gears.map(({ n, id, ordinal, label }) => (
        <li key={id} style={cell(n)} data-forward={forward(n) || undefined}>
          <a href={`/#${id}`} aria-current={gear === n ? "location" : undefined} onClick={event => onChoose(event, n, id)}>
            <Marking numeral={n} ordinal={ordinal}>{label}</Marking>
          </a>
        </li>
      ))}
      <li style={cell(0)} data-forward>
        <a href={TOP_HREF} onClick={event => onChoose(event, 0)}>
          <Marking numeral={ui.nav.reverse}>{ui.nav.top}</Marking>
        </a>
      </li>
    </ul>
  )
}

function Marking({ numeral, ordinal, children }: { numeral: ReactNode, ordinal?: string, children: ReactNode }) {
  return (
    <>
      <span className={styles.numeral}>{numeral} </span>
      {ordinal && <span className={styles.ordinal}>{ordinal}<span className="sr-only"> — </span></span>}
      <span className={styles.label}>{children}</span>
    </>
  )
}

