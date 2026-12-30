"use client"

import { useRef, type ElementType, type ReactNode } from "react"
import { gsap, matches, media, onEnter, useGSAP } from "@/lib/motion"

type Props = {
  children: ReactNode
  as?: ElementType
  className?: string
  delay?: number
}

/** Small supporting text: uncovered from the left while it swings in and settles. No opacity. */
export function Reveal({ children, as: Tag = "div", className, delay = 0 }: Props) {
  const ref = useRef<HTMLElement>(null)

  useGSAP(
    (_context, safe) => {
      const el = ref.current
      if (!el || matches(media.reduced)) return
      // Waits unclipped and unmoved: an element's own clip-path and transform count against its intersection.
      gsap.set(el, { opacity: 0 })
      const arrive = safe!(() => {
        gsap.set(el, { opacity: 1, clipPath: "inset(-20% 100% -20% 0%)", x: -22 })
        gsap.to(el, { x: 0, duration: 0.9, delay, ease: "needle", clearProps: "transform,opacity" })
        gsap.to(el, {
          clipPath: "inset(-20% -8% -20% -4%)",
          duration: 0.45,
          delay,
          ease: "power3.out",
          clearProps: "clipPath"
        })
      })
      return onEnter(el, arrive)
    },
    { dependencies: [delay], revertOnUpdate: true }
  )

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  )
}
