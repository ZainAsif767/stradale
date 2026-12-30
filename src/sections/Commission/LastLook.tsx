"use client"

import { useRef } from "react"
import { photos } from "@/content"
import { gsap, media, useGSAP } from "@/lib/motion"
import { Plate } from "@/ui"
import styles from "./LastLook.module.css"

/** The car once more, low key: the lamp comes up as the chapter arrives and stays low. */
export default function LastLook() {
  const look = useRef<HTMLDivElement>(null)
  const plate = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(media.motion, () => {
        gsap.fromTo(
          plate.current,
          { "--key": 0 },
          { "--key": 0.62, ease: "none", scrollTrigger: { trigger: look.current, start: "top bottom", end: "top 60%", scrub: true } }
        )
      })
    },
    { scope: look }
  )

  return (
    <div ref={look} className={styles.look}>
      <Plate ref={plate} photo={photos.profile} className={styles.plate} />
    </div>
  )
}
