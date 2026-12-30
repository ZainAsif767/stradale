"use client"

import Image from "next/image"
import { useRef } from "react"
import { airflow } from "@/content"
import { gsap, media, useGSAP } from "@/lib/motion"
import { Plate, Statement } from "@/ui"
import styles from "./Exit.module.css"

const { statement, line, photo } = airflow.exit

export function Exit() {
  const root = useRef<HTMLDivElement>(null)
  const plate = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      gsap.matchMedia().add(media.motion, () => {
        gsap
          .timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: plate.current, start: "top 85%", end: "top 5%", scrub: 0.35 } })
          .fromTo(plate.current, { "--key": 0, "--room": 0, "--push": 1.12 }, { "--key": 1, "--room": 1, "--push": 1, duration: 1 }, 0)
          // The metal shows its heat only once the grey is there to compare it with.
          .fromTo(plate.current, { "--heat": 0 }, { "--heat": 1, duration: 0.45 }, 0.45)
      })
    },
    { scope: root }
  )

  return (
    <div ref={root} className={styles.exit}>
      <div className={styles.photo}>
        <Plate
          ref={plate}
          photo={photo}
          className={styles.plate}
          onPhoto={
            <div className={styles.heat} aria-hidden>
              <Image src={photo.src} alt="" width={photo.width} height={photo.height} sizes="100vw" />
            </div>
          }
        />
      </div>
      <div className={styles.words}>
        <Statement size="title" className={styles.statement}>{statement}</Statement>
        <Statement size="line" delay={0.6} className={styles.line}>
          {line}
        </Statement>
      </div>
    </div>
  )
}
