import { useSyncExternalStore } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { useGSAP } from "@gsap/react"
import { ignition } from "./ignition"
import { media } from "./media"

const DECAY = 7
const SWING = 8.7
const raw = (p: number) => 1 - Math.exp(-DECAY * p) * (Math.cos(SWING * p) + (DECAY / SWING) * Math.sin(SWING * p))
const END = raw(1)

/** Damped gauge needle: arrives in a quarter of the time, 8% overshoot, settles. Same curve as --ease-needle. */
export const needle = (p: number) => (p <= 0 ? 0 : p >= 1 ? 1 : raw(p) / END)

gsap.registerPlugin(ScrollTrigger, useGSAP)
gsap.registerEase("needle", needle)

export const matches = (query: string) => typeof window !== "undefined" && window.matchMedia(query).matches

export const prefersReducedMotion = () => matches(media.reduced)

export function useMedia(query: string) {
  return useSyncExternalStore(
    (notify) => {
      const list = window.matchMedia(query)
      list.addEventListener("change", notify)
      return () => list.removeEventListener("change", notify)
    },
    () => window.matchMedia(query).matches,
    () => false
  )
}

const LINGER = 500

/**
 * Runs `fn` once when the element is on screen and the ignition loader has finished. Returns a cleanup.
 * An explicit `margin` is a deliberate line and is kept strictly; the default one gives way after a moment.
 */
export function onEnter(el: Element, fn: () => void, margin?: string) {
  let stop = () => {}
  let timer = 0
  const close = () => {
    window.clearTimeout(timer)
    past.disconnect()
    seen.disconnect()
    el.removeEventListener("focusin", fire)
  }
  const fire = () => {
    close()
    stop = ignition.whenDone(fn)
  }
  const past = new IntersectionObserver((entries) => entries.some((entry) => entry.isIntersecting) && fire(), { rootMargin: margin ?? "0px 0px -14% 0px" })
  // Something pinned low on the screen, or at the very end of the page, never clears the margin.
  const seen = new IntersectionObserver((entries) => {
    window.clearTimeout(timer)
    if (entries[entries.length - 1].isIntersecting) timer = window.setTimeout(fire, LINGER)
  })
  past.observe(el)
  if (margin === undefined) {
    seen.observe(el)
    el.addEventListener("focusin", fire)
  }
  return () => {
    close()
    stop()
  }
}

export { gsap, media, ScrollTrigger, useGSAP }
