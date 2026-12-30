"use client"

import { useRef } from "react"
import { engine } from "@/content"
import { Figure, TickRule, type FigureHandle } from "@/ui"
import { gsap, media, onEnter, useGSAP } from "@/lib/motion"
import styles from "./Power.module.css"

const [cylinders, litres, power] = engine.figures

export function Power() {
  const root = useRef<HTMLDivElement>(null)
  const dial = useRef<FigureHandle>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(media.motion, () => {
        if (!root.current) return
        const state = { p: 0 }
        let swing: gsap.core.Tween | undefined
        const show = () => dial.current?.set(state.p)
        // The needle's last tremor is under a percent: on a dial it reads as life, in digits as a wrong number.
        const settle = function (this: gsap.core.Tween) {
          if (this.progress() > 0.6) state.p = 1
          show()
        }
        show()
        const stop = onEnter(
          root.current,
          () => {
            swing = gsap.to(state, { p: 1, duration: 2, ease: "needle", onUpdate: settle })
          },
          "0px 0px -26% 0px"
        )
        return () => {
          stop()
          swing?.kill()
          state.p = 1
          show()
        }
      })
    },
    { scope: root }
  )

  return (
    <div ref={root} className={styles.power}>
      <div className={styles.number}>
        <Figure ref={dial} value={power.value} />
        <p className={styles.unit}>
          {power.unit}
          <span className="t-mark">{power.caption}</span>
        </p>
      </div>
      <TickRule sweep redline className={styles.rule} />
      <p className={`t-mark ${styles.rest}`}>
        {[litres, cylinders].map((figure) => (
          <span key={figure.unit}>
            <b>
              {figure.display} {figure.unit}
            </b>{" "}
            {figure.caption}
          </span>
        ))}
      </p>
    </div>
  )
}
