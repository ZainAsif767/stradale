"use client"

import { useEffect, useRef } from "react"
import { ignition } from "@/lib/ignition"
import { prefersReducedMotion } from "@/lib/motion"
import { revs } from "@/lib/revs"
import { angleOf, createNeedle } from "./needle"
import Dial from "./Dial"
import styles from "./Tach.module.css"

const REST = 1600

export default function Tach({ gear }: { gear: number }) {
  const root = useRef<HTMLDivElement>(null)
  const needle = useRef<SVGGElement>(null)

  useEffect(() => {
    const el = root.current!
    let timer = 0
    let release: (() => void) | undefined
    const pointer = createNeedle(rpm => {
      needle.current!.style.transform = `rotate(${angleOf(rpm).toFixed(2)}deg)`
    })
    const follow = () => {
      pointer.to(revs.get().rpm)
      el.dataset.live = ""
      window.clearTimeout(timer)
      timer = window.setTimeout(() => delete el.dataset.live, REST)
    }
    const cancel = ignition.whenDone(() => {
      follow()
      release = revs.subscribe(follow)
    })
    return () => {
      cancel()
      release?.()
      pointer.stop()
      window.clearTimeout(timer)
    }
  }, [])

  return (
    <div ref={root} className={styles.tach} aria-hidden="true">
      <Dial needle={needle}><Drum gear={gear} /></Dial>
    </div>
  )
}

function Drum({ gear }: { gear: number }) {
  const drum = useRef<SVGGElement>(null)
  const shown = useRef(gear)

  useEffect(() => {
    const from = shown.current
    shown.current = gear
    if (from === gear || prefersReducedMotion()) return
    const roll = drum.current!.animate(
      [
        { transform: `translateY(${gear > from ? 34 : -34}px)` },
        { transform: `translateY(${gear > from ? -3 : 3}px)`, offset: .7 },
        { transform: "none" }
      ],
      { duration: 190, delay: 60, fill: "backwards", easing: "cubic-bezier(.2, .8, .3, 1)" }
    )
    return () => roll.cancel()
  }, [gear])

  return (
    <>
      <clipPath id="gear-window"><circle cx="100" cy="100" r="20" /></clipPath>
      <g className={styles.window} clipPath="url(#gear-window)">
        <g ref={drum}><text x="100" y="100" dy=".355em">{gear}</text></g>
      </g>
    </>
  )
}
