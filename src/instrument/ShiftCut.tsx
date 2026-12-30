"use client"

import { useEffect, useRef } from "react"
import { prefersReducedMotion } from "@/lib/motion"
import { onCleanShift } from "./shift"
import styles from "./ShiftCut.module.css"

const CUT = 120

export default function ShiftCut() {
  const cut = useRef<HTMLDivElement>(null)

  useEffect(() => {
    return onCleanShift(() => {
      if (!prefersReducedMotion()) cut.current?.animate([{ opacity: 1 }, { opacity: 1 }], CUT)
    })
  }, [])

  return <div ref={cut} className={styles.cut} aria-hidden="true" />
}
