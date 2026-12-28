import Lenis from "lenis"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { chapters } from "@/content/chapters"
import { sampleRail } from "./rail"
import type { Runtime } from "./createRuntime"

export function scrollRig(runtime: Runtime, track: HTMLElement, enhanced: boolean) {
  const panels = Array.from(track.querySelectorAll<HTMLElement>(".panel"))
  const headings = panels.map(panel => panel.querySelector<HTMLElement>("h1,h2")!)
  const nav = document.querySelector<HTMLElement>(".brand")!
  const marks = Array.from(document.querySelectorAll<HTMLElement>(".progress a"))
  const progress = document.querySelector<HTMLElement>(".progress")!
  const key = document.querySelector("[data-key]")!
  const name = document.querySelector("[data-name]")!
  let lenis: Lenis | undefined
  let trigger: ScrollTrigger | undefined
  let pending = -1
  let current = -1
  let active = -2
  let previous = -1
  const ink = new Float64Array(6).fill(-1)
  const positions = new Float64Array(6)
  const nativeScroll = () => {
    if (enhanced) return
    let index = 0
    while (index < 5 && window.scrollY >= positions[index + 1]) index++
    runtime.progress = index / 5
  }
  function resize() {
    if (enhanced) {
      lenis?.resize()
      trigger?.refresh()
    } else {
      panels.forEach((panel, index) => {
        positions[index] = panel.getBoundingClientRect().top + scrollY - innerHeight * .38
      })
      nativeScroll()
    }
  }
  if (enhanced) {
    gsap.registerPlugin(ScrollTrigger)
    lenis = new Lenis({ autoRaf: false, lerp: .1, syncTouch: false })
    lenis.on("scroll", ScrollTrigger.update)
    trigger = ScrollTrigger.create({
      trigger: track, start: "top top", end: () => "+=" + (track.offsetHeight - track.firstElementChild!.clientHeight),
      onUpdate: self => { runtime.progress = self.progress },
      onRefresh: self => { runtime.progress = self.progress }
    })
  } else {
    window.addEventListener("scroll", nativeScroll, { passive: true })
  }
  runtime.lock = lock => { if (lock) lenis?.stop(); else lenis?.start() }
  const go = (index: number, focus: boolean, immediate: boolean) => {
    pending = focus ? index : -1
    if (trigger && lenis) {
      lenis.scrollTo(trigger.start + (trigger.end - trigger.start) * index / 5, { immediate, force: true, duration: .92,
        easing: t => 1 - (1 - t) ** 4 })
    } else {
      panels[index].scrollIntoView({ block: "start", behavior: "instant" })
      nativeScroll()
      if (focus) headings[index].focus({ preventScroll: true })
      pending = -1
    }
  }
  runtime.navigate = (index, focus = true) => {
    const hash = "#" + chapters[index].id
    if (location.hash !== hash) history.pushState(null, "", hash)
    go(index, focus, !enhanced)
  }
  function restore() {
    const index = chapters.findIndex(chapter => "#" + chapter.id === location.hash)
    if (index !== -1) go(index, false, true)
  }
  function click(event: MouseEvent) {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const link = event.target instanceof Element ? event.target.closest("a") : null
    if (!link) return
    const index = chapters.findIndex(chapter => "#" + chapter.id === link.hash)
    if (index >= 0) {
      event.preventDefault()
      runtime.navigate(index)
    }
  }
  document.addEventListener("click", click)
  window.addEventListener("hashchange", restore)
  function update(seconds: number) {
    lenis?.raf(seconds * 1000)
    const { progress: p, rail } = runtime
    if (previous !== p) {
      previous = p
      sampleRail(rail, p)
      progress.style.setProperty("--position", String(p))
      if (current !== rail.nearest) {
        current = rail.nearest
        key.textContent = "0" + current
        name.textContent = chapters[current].name
        for (let k = 0; k < 6; k++) {
          if (k === current) marks[k].setAttribute("aria-current", "step")
          else marks[k].removeAttribute("aria-current")
        }
      }
      if (enhanced) {
        for (let k = 0; k < 6; k++) {
          const panel = panels[k]
          if (ink[k] !== rail.ink[k]) {
            ink[k] = rail.ink[k]
            panel.style.opacity = String(ink[k])
            panel.style.visibility = ink[k] === 0 ? "hidden" : "visible"
          }
          if (active !== rail.settled) {
            const inactive = rail.settled !== k
            if (inactive && panel.contains(document.activeElement)) nav.focus({ preventScroll: true })
            panel.inert = inactive
            if (inactive) panel.setAttribute("aria-hidden", "true")
            else panel.removeAttribute("aria-hidden")
          }
        }
      }
      active = rail.settled
    }
    if (pending >= 0 && active === pending && Math.abs(p - pending / 5) < .001) {
      headings[pending].focus({ preventScroll: true })
      pending = -1
    }
    return lenis?.velocity ?? 0
  }
  return {
    update, resize, restore, go,
    dispose() {
      window.removeEventListener("scroll", nativeScroll)
      window.removeEventListener("hashchange", restore)
      document.removeEventListener("click", click)
      trigger?.kill()
      lenis?.destroy()
      runtime.lock = undefined
      for (const panel of panels) {
        panel.inert = false
        panel.removeAttribute("aria-hidden")
        panel.style.removeProperty("opacity")
        panel.style.removeProperty("visibility")
      }
    }
  }
}
