"use client"

import { useCallback, useImperativeHandle, useRef, type ReactNode, type Ref } from "react"
import { formatNumber } from "@/content"
import { prefersReducedMotion } from "@/lib/motion"
import { cx } from "../cx"
import styles from "./Figure.module.css"

/** Drives the numeral without a React render. Under reduced motion it always shows the final value. */
export type FigureHandle = { set(progress: number): void }

type Props = {
  value: number
  unit?: string
  caption?: ReactNode
  /** Value at progress 0. */
  from?: number
  size?: "statement" | "title"
  className?: string
  ref?: Ref<FigureHandle>
}

export function Figure({ value, unit, caption, from = 0, size = "statement", className, ref }: Props) {
  const digits = useRef<HTMLSpanElement>(null)
  const set = useCallback(
    (progress: number) => {
      const el = digits.current
      if (!el) return
      const p = prefersReducedMotion() ? 1 : progress
      const text = formatNumber(Math.max(0, from + (value - from) * p))
      if (el.textContent !== text) el.textContent = text
    },
    [from, value]
  )
  useImperativeHandle(ref, () => ({ set }), [set])

  const final = formatNumber(value)
  return (
    <div className={cx(styles.figure, className)}>
      <p className={cx(`t-${size}`, styles.value)}>
        <span className="sr-only">{unit ? `${final} ${unit}` : final}</span>
        <span className={styles.stack} aria-hidden>
          <span className={styles.sizer}>{final}</span>
          <span ref={digits} className={styles.digits}>
            {final}
          </span>
        </span>
        {unit && (
          <span className={cx("t-mark", styles.unit)} aria-hidden>
            {unit}
          </span>
        )}
      </p>
      {caption && <div className={cx("t-mark", styles.caption)}>{caption}</div>}
    </div>
  )
}
