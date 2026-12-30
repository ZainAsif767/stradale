"use client"

import type { MouseEvent } from "react"
import { commission } from "@/content"
import { revs } from "@/lib/revs"
import styles from "./Reverse.module.css"

const { label, gear } = commission.footer.top
const slot = "M12 11V29H50"

function reverse(event: MouseEvent) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  history.pushState(null, "", location.pathname + location.search)
  revs.goTo(0)
  document.querySelector<HTMLElement>("main")?.focus({ preventScroll: true })
}

/** The reverse corner of the gear gate: the lever waits in neutral and pulls into R. */
export default function Reverse() {
  return (
    <a className={styles.reverse} href="#top" onClick={reverse}>
      <span className={styles.label}>{label}</span>
      <span className={styles.gear} aria-hidden>
        {gear}
      </span>
      <svg viewBox="0 0 58 40" width="58" height="40" aria-hidden>
        <path className={styles.edge} d={slot} />
        <path className={styles.slot} d={slot} />
        <g className={styles.across}>
          <g className={styles.forward}>
            <circle className={styles.knob} cx="50" cy="29" r="7" />
            <circle className={styles.cap} cx="50" cy="29" r="4" />
          </g>
        </g>
      </svg>
    </a>
  )
}
