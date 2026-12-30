"use client"

import { useRef, type CSSProperties } from "react"
import { structure } from "@/content"
import { gsap, matches, media, useGSAP } from "@/lib/motion"
import { Plate } from "@/ui"
import styles from "./Tub.module.css"

/** In the order of structure.details. */
const parts = [styles.cloth, styles.rod, styles.pockets]

/** The photograph as a technical plate: a blade of light crosses it and each callout is drawn as the light gets there. */
export function Tub({ className }: { className: string }) {
  const root = useRef<HTMLDivElement>(null)
  const plate = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(media.motion, () => {
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root.current,
            start: () => (matches(media.desktop) ? "top 84%" : "top 98%"),
            // On compact screens the photograph rests lower, under the numeral: the light must be up by then.
            end: () => (matches(media.desktop) ? "top 24%" : "top 60%"),
            scrub: 0.5,
            invalidateOnRefresh: true
          }
        })
        tl.fromTo(plate.current, { "--blade": 0 }, { "--blade": 1, duration: 1 }, 0)
        tl.fromTo(plate.current, { "--key": 0.08, "--room": 0.2 }, { "--key": 1, "--room": 1, duration: 0.55 }, 0.45)
        gsap.utils.toArray<HTMLElement>("[data-callout]", root.current).forEach((callout, i) => {
          const at = 0.3 + structure.details[i].x * 0.005
          tl.fromTo(callout, { "--drawn": 0 }, { "--drawn": 1, duration: 0.16 }, at)
          tl.fromTo(callout, { "--told": 0 }, { "--told": 1, duration: 0.12 }, at + 0.14)
        })
      })
    },
    { scope: root }
  )

  return (
    <div ref={root} className={`${styles.sheet} ${className}`}>
      <Plate
        ref={plate}
        photo={structure.photo}
        grade="dusk"
        position={[50, 50]}
        blade
        onPhoto={<div className={styles.lamp} />}
        className={styles.plate}
      >
        <ul className={styles.callouts}>
          {structure.details.map(({ label, text, x, y }, i) => (
            <li
              key={label}
              data-callout=""
              className={`${styles.callout} ${parts[i]}`}
              style={{ "--x": x / 100, "--y": y / 100 } as CSSProperties}
            >
              <span className={styles.leader} aria-hidden />
              <div className={styles.note}>
                <p className={`t-mark ${styles.name}`}>{label}</p>
                <p className="t-note">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </Plate>
    </div>
  )
}
