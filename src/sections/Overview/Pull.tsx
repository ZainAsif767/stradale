"use client"

import { useRef, type ReactNode } from "react"
import { gsap, media, useGSAP } from "@/lib/motion"

/** The pin is this many timeline units long at every screen size. */
const PIN = 85
const TITLE_LEAVES = 33
const LINE_ARRIVES = 42

/**
 * Light and camera are tied to scroll. The words are not: they change on a beat and finish by themselves,
 * so stopping anywhere leaves a whole title, a bare wall or a whole line, never half of one.
 */
export function Pull({ className, children }: { className: string; children: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null)

  useGSAP(() => {
    const el = stage.current!
    const section = el.parentElement!
    const mm = gsap.matchMedia()
    // `desktop` only rebuilds the timeline: the pin is a different length on each side of it.
    mm.add({ pinned: media.hero, desktop: media.desktop }, ({ conditions }) => {
      if (!conditions?.pinned) return
      const pin = section.offsetHeight - el.offsetHeight
      const exit = window.innerHeight / 2
      const total = PIN + (PIN * exit) / pin
      const cue = ({ progress }: { progress: number }) => {
        const at = progress * total
        el.toggleAttribute("data-moving", at > 0.3)
        el.dataset.beat = at < TITLE_LEAVES ? "title" : at < LINE_ARRIVES ? "wall" : "line"
      }
      gsap
        .timeline({
          defaults: { ease: "none" },
          // Ends where the next chapter takes over: the pin, then half a screen of dark.
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "bottom center",
            scrub: true,
            invalidateOnRefresh: true,
            onUpdate: cue,
            onRefresh: cue
          }
        })
        .fromTo(el, { "--lamp": 0 }, { "--lamp": 1, duration: 40 }, 0)
        .fromTo(el, { "--push": 1 }, { "--push": 1.11, duration: 66 }, 0)
        .to(el, { "--push": 1.26, duration: 14, ease: "power1.in" }, 66)
        // Black before the pin lets go, with room to spare for a phone toolbar sliding away.
        .fromTo(el, { "--dark": 0 }, { "--dark": 1, duration: 10, ease: "power1.in" }, 67)
        .to({}, { duration: total - 80 }, 80)
      return () => {
        el.removeAttribute("data-moving")
        el.removeAttribute("data-beat")
      }
    })
  }, [])

  return (
    <div ref={stage} className={className} suppressHydrationWarning>
      {children}
    </div>
  )
}
