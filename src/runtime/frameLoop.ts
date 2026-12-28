import { gsap } from "gsap"
import { instruments } from "@/lab/instruments"
import { advanceLab } from "@/lab/model"
import { measure, fits } from "./layout"
import { scrollRig } from "./scrollRig"
import type { Runtime } from "./createRuntime"

export function frameLoop(runtime: Runtime, track: HTMLElement, enhanced: boolean, reduced: boolean) {
  const stage = track.querySelector<HTMLElement>(".stage")!
  const readings = instruments(track)
  const speedLabel = track.querySelector<HTMLElement>(".lab-speed .muted")!
  speedLabel.textContent = reduced ? "Paused" : "Actual"
  const old = runtime.rail.nearest
  track.classList.toggle("enhanced", enhanced)
  runtime.motion = enhanced
  if (enhanced && !fits(stage)) {
    track.classList.remove("enhanced")
    runtime.failed()
    return
  }
  const scroll = scrollRig(runtime, track, enhanced)
  let last = 0, nextDraw = 0, disposed = false
  let started = false
  function resize() {
    if (disposed) return
    if (enhanced && !fits(stage)) return runtime.failed()
    measure(runtime, stage)
    readings.resize()
    scroll.resize()
    runtime.dirty = true
  }
  resize()
  if (old > 0) scroll.go(old, false, true)
  else scroll.restore()
  if (document.documentElement.classList.contains("locked")) runtime.lock?.(true)
  const observer = new ResizeObserver(resize)
  observer.observe(stage)
  window.addEventListener("orientationchange", resize)
  document.fonts.ready.then(resize)
  function tick(seconds: number) {
    if (document.hidden) return
    const dt = last ? Math.max(0, Math.min(.1, seconds - last)) : 0
    last = seconds
    const velocity = scroll.update(seconds)
    if (!reduced) runtime.time += dt
    const visible = runtime.rail.weights[3] > 0
    if (visible) started = true
    if (runtime.dirty || (started && !reduced)) advanceLab(runtime.lab, started ? dt : 0, reduced)
    if (runtime.dirty || (!reduced && visible && seconds + .001 >= nextDraw)) {
      readings.draw(runtime.lab, seconds, runtime.dirty)
      nextDraw = Math.max(nextDraw + 1 / 60, seconds + 1 / 120)
    }
    runtime.engine?.update(runtime.lab, velocity)
    if (enhanced) runtime.advance?.(runtime.time)
    runtime.dirty = false
  }
  function visibility() {
    last = 0
    runtime.engine?.visibility()
  }
  document.addEventListener("visibilitychange", visibility)
  gsap.ticker.add(tick)
  return () => {
    disposed = true
    gsap.ticker.remove(tick)
    document.removeEventListener("visibilitychange", visibility)
    window.removeEventListener("orientationchange", resize)
    observer.disconnect()
    scroll.dispose()
    track.classList.remove("enhanced")
  }
}
