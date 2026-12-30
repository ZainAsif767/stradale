"use client"

import { useEffect, useRef, } from "react"
import { matches, media, onEnter } from "@/lib/motion"
import { cx } from "../cx"
import styles from "./TickRule.module.css"

type Props = {
  /** Ticks light in sequence, left to right, when the rule comes into view. */
  sweep?: boolean
  /** Last tenth of the scale in rosso. One per screen. */
  redline?: boolean
  className?: string
}

export function TickRule({ sweep = false, redline = false, className }: Props) {
  const ref = useRef<HTMLHRElement>(null)

  useEffect(() => {
    const rule = ref.current
    if (!rule || !sweep || matches(media.reduced)) return
    rule.dataset.sweep = "dark"
    const stop = onEnter(rule, () => {
      rule.dataset.sweep = "run"
    })
    return () => {
      stop()
      delete rule.dataset.sweep
    }
  }, [sweep])

  return (
    <hr
      ref={ref}
      className={cx(styles.rule, className)}
      data-redline={redline || undefined}
      data-lit={sweep || undefined}
    />
  )
}
