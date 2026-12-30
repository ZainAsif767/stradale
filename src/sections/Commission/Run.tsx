"use client"

import { type CSSProperties, useEffect, useRef } from "react"
import { commission } from "@/content"
import { matches, media, onEnter } from "@/lib/motion"
import { Reveal } from "@/ui"
import styles from "./Run.module.css"

const cars = commission.chassisLabels

/** The whole production run, one mark per car. The marks strike from the last car back to this one. */
export default function Run() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const run = ref.current
    if (!run || matches(media.reduced)) return
    run.dataset.strike = "wait"
    const stop = onEnter(run, () => {
      run.dataset.strike = "go"
    }, "0px 0px -30% 0px")
    return () => {
      stop()
      delete run.dataset.strike
    }
  }, [])

  return (
    <div ref={ref} className={styles.run}>
      {cars.map((chassis, i) => (
        <span key={chassis} className={styles.car} style={{ "--turn": cars.length - 1 - i } as CSSProperties} aria-hidden>
          <span className={styles.mark} />
          <span className={styles.chassis}>{chassis}</span>
        </span>
      ))}
      <Reveal as="p" className={styles.line} delay={1.2}>
        {commission.line}
      </Reveal>
    </div>
  )
}
