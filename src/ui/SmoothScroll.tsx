"use client"

import { useEffect } from "react"
import Lenis from "lenis"
import { gsap, matches, media, ScrollTrigger } from "@/lib/motion"
import { revs } from "@/lib/revs"
import { pageTop, scrollToY, setLenis } from "@/lib/scroll"

const KEY = "stradale:scroll"

function saved() {
  try {
    const [entry] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[]
    if (entry?.type !== "reload" && entry?.type !== "back_forward") return null
    const { path, y } = JSON.parse(sessionStorage.getItem(KEY) ?? "null") ?? {}
    return path === location.pathname && typeof y === "number" ? y : null
  } catch {
    return null
  }
}

function save() {
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ path: location.pathname, y: Math.round(window.scrollY) }))
  } catch {}
}

const hashTarget = (hash: string) => (hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null)

export function SmoothScroll() {
  useEffect(() => {
    let lenis: Lenis | null = null
    const raf = (time: number) => lenis?.raf(time * 1000)
    const query = window.matchMedia(media.reduced)

    const start = () => {
      if (lenis || query.matches) return
      lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 1, autoRaf: false })
      lenis.on("scroll", ScrollTrigger.update)
      gsap.ticker.add(raf)
      gsap.ticker.lagSmoothing(0)
      setLenis(lenis)
    }
    const stop = () => {
      gsap.ticker.remove(raf)
      lenis?.destroy()
      lenis = null
      setLenis(null)
    }
    const swap = () => (query.matches ? stop() : start())
    start()
    query.addEventListener("change", swap)
    return () => {
      query.removeEventListener("change", swap)
      stop()
    }
  }, [])

  useEffect(() => {
    ScrollTrigger.clearScrollMemory("manual")
    let moved = false
    let alive = true
    const touch = () => {
      moved = true
    }
    const intents = ["wheel", "touchstart", "keydown", "pointerdown"] as const
    intents.forEach((name) => window.addEventListener(name, touch, { passive: true, once: true }))

    const y = saved()
    const land = () => {
      if (!alive) return
      if (moved) {
        ScrollTrigger.refresh(true)
        return
      }
      ScrollTrigger.refresh()
      const target = y === null ? hashTarget(location.hash) : null
      if (y !== null) scrollToY(y, { immediate: true })
      else if (target) scrollToY(pageTop(target), { immediate: true })
      revs.resync()
    }
    const frame = requestAnimationFrame(land)
    document.fonts.ready.then(land)

    const hide = () => document.visibilityState === "hidden" && save()
    window.addEventListener("pagehide", save)
    document.addEventListener("visibilitychange", hide)
    return () => {
      alive = false
      cancelAnimationFrame(frame)
      intents.forEach((name) => window.removeEventListener(name, touch))
      window.removeEventListener("pagehide", save)
      document.removeEventListener("visibilitychange", hide)
    }
  }, [])

  useEffect(() => {
    let timer = 0
    let height = 0
    const observer = new ResizeObserver(() => {
      window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        const now = document.body.offsetHeight
        if (now === height) return
        // Safe refresh: waits for the scroll to end, so a pin never re-measures under a moving page.
        ScrollTrigger.refresh(true)
        height = document.body.offsetHeight
      }, 200)
    })
    // The body, not main: it outlives client navigation from the 404 page and includes the footer.
    observer.observe(document.body)
    return () => {
      window.clearTimeout(timer)
      observer.disconnect()
    }
  }, [])

  useEffect(() => {
    const click = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const link = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null
      if (!link || link.target || link.origin !== location.origin || link.pathname !== location.pathname || !link.hash) return
      const target = hashTarget(link.hash)
      if (!target) return
      event.preventDefault()
      if (link.hash !== location.hash) history.pushState(null, "", link.hash)
      const gear = Number(target.dataset.gear)
      if (gear) revs.goTo(gear)
      else scrollToY(target.tagName === "MAIN" ? 0 : pageTop(target), { immediate: matches(media.reduced) })
      if (!target.matches("a, button, input, [tabindex]")) target.tabIndex = -1
      target.focus({ preventScroll: true })
    }
    document.addEventListener("click", click)
    return () => document.removeEventListener("click", click)
  }, [])

  return null
}
