"use client"

import { useRef, type ElementType, type ReactNode, type Ref } from "react"
import { gsap, matches, media, onEnter, ScrollTrigger, useGSAP } from "@/lib/motion"
import { cx } from "../cx"
import styles from "./Statement.module.css"

type Props = {
  children: ReactNode
  as?: ElementType
  id?: string
  size?: "statement" | "title" | "line"
  italic?: boolean
  /** "enter": plays when seen. "scrub": the light is tied to scroll. "manual": the parent drives --lit 0..1. */
  light?: "enter" | "scrub" | "manual"
  delay?: number
  className?: string
  ref?: Ref<HTMLElement>
}

export function Statement({ children, as: Tag = "p", id, size = "statement", italic, light = "enter", delay = 0, className, ref }: Props) {
  const inner = useRef<HTMLSpanElement>(null)

  useGSAP(
    (_context, safe) => {
      const el = inner.current
      if (!el || light === "manual" || matches(media.reduced)) return
      gsap.set(el, { "--lit": 0 })
      if (light === "scrub") {
        const tween = gsap.fromTo(el, { "--lit": 0 }, { "--lit": 1, ease: "none", paused: true })
        ScrollTrigger.create({ trigger: el, start: "top 88%", end: "clamp(bottom 45%)", scrub: 0.4, animation: tween })
        return
      }
      return onEnter(
        el,
        safe!(() => {
          gsap.to(el, { "--lit": 1, duration: 1.5, delay, ease: "power2.inOut" })
        })
      )
    },
    { dependencies: [light, delay], revertOnUpdate: true }
  )

  return (
    <Tag ref={ref} id={id} className={cx(`t-${size}`, italic && styles.italic, className)}>
      <span ref={inner} className={styles.face}>
        {children}
      </span>
    </Tag>
  )
}
