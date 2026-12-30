"use client"

import { useRef, type CSSProperties } from "react"
import { airflow } from "@/content"
import { gsap, matches, media, ScrollTrigger, useGSAP } from "@/lib/motion"
import { revs } from "@/lib/revs"
import { ChapterLabel, Figure, Plate, Statement, type FigureHandle } from "@/ui"
import { outlines } from "@/ui/Plate/outlines"
import { createSmoke, PHASE_WRAP, type Air } from "./smoke"
import styles from "./Tunnel.module.css"

const { width: PHOTO_W, height: PHOTO_H } = airflow.photo

/** Scroll progress at which the smoke reaches each part of the car, nose to tail. */
const REACHED = [0.13, 0.28, 0.42, 0.55]
/** Then, one voice at a time: 220 alone, the line, the figures. */
const CLEAR = 0.69
const FULL = 0.73
const SPEAKS = 0.79
const LANDS = 0.89

const lerp = gsap.utils.interpolate
const clamp = gsap.utils.clamp(0, 1)
const span = (from: number, to: number, p: number) => clamp((p - from) / (to - from))
const frontAt = gsap.utils.pipe(
  gsap.utils.clamp(0, REACHED[3]),
  (p: number) => {
    const stops = [0, ...REACHED]
    const places = [70, ...airflow.details.map(({ x }, i) => (x / 100) * PHOTO_W + (i === 3 ? 460 : 110))]
    const n = Math.max(1, stops.findIndex((stop) => p <= stop))
    return lerp(places[n - 1], places[n], span(stops[n - 1], stops[n], p))
  }
)

const STILL: Air = { phase: 37, front: PHOTO_W * 1.3, light: 0.95, speed: 1 }

/** Lets the bodywork stand in front of the numeral. The box covers the photo and one photo-height above it. */
const behindCar = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 ${-PHOTO_H} ${PHOTO_W} ${PHOTO_H * 2}"><mask id="m"><rect y="${-PHOTO_H}" width="${PHOTO_W}" height="${PHOTO_H * 2}" fill="#fff"/><path d="${outlines.profile}" fill-rule="evenodd"/></mask><rect y="${-PHOTO_H}" width="${PHOTO_W}" height="${PHOTO_H * 2}" fill="#fff" mask="url(#m)"/></svg>`
)}")`

const at = ({ x, y }: { x: number; y: number }) => ({ "--x": x / 100, "--y": y / 100 }) as CSSProperties

export function Tunnel() {
  const track = useRef<HTMLDivElement>(null)
  const plate = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const speed = useRef<FigureHandle>(null)
  const downforce = useRef<FigureHandle>(null)
  const balance = useRef<FigureHandle>(null)

  useGSAP(
    () => {
      const root = track.current
      const stage = plate.current
      const surface = canvas.current
      const frame = surface?.parentElement
      if (!root || !stage || !surface || !frame) return

      const tokens = getComputedStyle(root)
      const smoke = createSmoke(surface, { smoke: tokens.getPropertyValue("--travertino"), red: tokens.getPropertyValue("--rosso") })
      const air: Air = { ...STILL }

      const fit = () => {
        const box = getComputedStyle(frame)
        const width = parseFloat(box.width)
        const { clientWidth, clientHeight } = stage
        if (!width || !clientWidth || !clientHeight) return
        const [left, top, scale] = [parseFloat(box.left), parseFloat(box.top), width / PHOTO_W]
        Object.assign(surface.style, { left: `${-left}px`, top: `${-top}px`, width: `${clientWidth}px`, height: `${clientHeight}px` })
        smoke?.fit({ x: -left / scale, y: -top / scale, width: clientWidth / scale, height: clientHeight / scale, cssWidth: clientWidth, cssHeight: clientHeight })
        smoke?.draw(air)
      }
      const sizes = new ResizeObserver(fit)
      sizes.observe(stage)

      const mm = gsap.matchMedia()
      mm.add(media.tunnel, () => {
        const car = stage.style
        const marks = Array.from(root.querySelectorAll<HTMLElement>("[data-n]"))
        const scroll = { p: 0 }
        /** 0 while the chapter above still has the screen. The number and the car it stands behind come up together. */
        let arrived = 0
        let landed = false
        let reached = -1
        let onScreen = false
        let running = false
        let landing: gsap.core.Tween | undefined

        const land = (next: boolean) => {
          if (next === landed) return
          landed = next
          landing?.kill()
          const needle = { p: next ? 0 : 1 }
          const write = () => {
            downforce.current?.set(needle.p)
            balance.current?.set(needle.p)
          }
          landing = next
            ? gsap.to(needle, { p: 1, duration: 1.3, ease: "needle", onUpdate: write })
            : gsap.to(needle, { p: 0, duration: 0.2, ease: "none", onUpdate: write })
        }

        const apply = () => {
          const { p } = scroll
          const kmh = span(0.05, FULL, p)
          const lit = kmh ** 0.8
          car.setProperty("--push", lerp(1.06, 1, 1 - (1 - span(0, FULL, p)) ** 2).toFixed(4))
          car.setProperty("--key", (arrived * lerp(0.32, 1, lit)).toFixed(3))
          root.style.setProperty("--arrived", arrived.toFixed(3))
          car.setProperty("--room", (arrived * lerp(0.4, 1, kmh)).toFixed(3))
          root.style.setProperty("--lit", lerp(0.34, 1, span(0.05, FULL + 0.02, p)).toFixed(3))
          speed.current?.set(kmh)
          air.front = frontAt(p)
          air.speed = kmh
          air.light = arrived * lerp(0.42, 1, lit)
          const next = p >= CLEAR ? REACHED.length : REACHED.filter((stop) => p >= stop).length - 1
          if (next !== reached) {
            reached = next
            marks.forEach((mark) => {
              const n = Number(mark.dataset.n)
              mark.toggleAttribute("data-now", n === next)
            })
          }
          const voice = p >= LANDS ? "figures" : p >= SPEAKS ? "line" : "none"
          if (root.dataset.voice !== voice) root.dataset.voice = voice
          land(p >= LANDS)
        }

        // The page only drives this while it is on screen; stopping the ticker also stops it in a hidden tab.
        const flow = (_time: number, delta: number) => {
          const gust = Math.min(1, Math.abs(revs.get().velocity) / 3600)
          const rate = 0.18 + 10 * air.speed ** 1.2 + 5 * gust * (0.2 + air.speed)
          air.phase = (air.phase + (rate * Math.min(delta, 50)) / 1000) % PHASE_WRAP
          smoke?.draw(air)
        }
        const run = () => {
          const next = onScreen && !document.hidden
          if (next === running) return
          running = next
          if (next) gsap.ticker.add(flow)
          else gsap.ticker.remove(flow)
        }
        const seen = new IntersectionObserver((entries) => {
          onScreen = entries[entries.length - 1].isIntersecting
          run()
        })
        seen.observe(stage)
        document.addEventListener("visibilitychange", run)

        downforce.current?.set(0)
        balance.current?.set(0)
        apply()
        const pull = gsap.to(scroll, { p: 1, ease: "none", paused: true, onUpdate: apply })
        ScrollTrigger.create({ trigger: root, start: "top top", end: "bottom bottom", scrub: 0.35, animation: pull })
        const arrive = ({ progress }: ScrollTrigger) => {
          arrived = progress
          apply()
        }
        ScrollTrigger.create({ trigger: root, start: "top 88%", end: "top 38%", onUpdate: arrive, onRefresh: arrive })

        return () => {
          gsap.ticker.remove(flow)
          document.removeEventListener("visibilitychange", run)
          seen.disconnect()
          landing?.kill()
          for (const name of ["--push", "--key", "--room"]) car.removeProperty(name)
          for (const name of ["--lit", "--arrived"]) root.style.removeProperty(name)
          delete root.dataset.voice
          marks.forEach((mark) => mark.removeAttribute("data-now"))
          for (const figure of [speed, downforce, balance]) figure.current?.set(1)
          Object.assign(air, STILL)
          smoke?.draw(air)
        }
      })
      if (!matches(media.tunnel)) fit()

      return () => {
        sizes.disconnect()
        mm.revert()
        smoke?.dispose()
      }
    },
    { scope: track }
  )

  const callouts = airflow.details.map(({ label, text }, i) => (
    <li key={label} className={styles.callout} data-n={i} style={at(airflow.details[i])}>
      <span className={styles.name}>{label}</span>
      <span className={styles.text}>{text}</span>
    </li>
  ))

  return (
    <div ref={track} className={styles.track}>
      <div className={styles.stage}>
        <div className={styles.copy}>
          <ChapterLabel gear={2} className={styles.label} />
          <Statement as="h2" id="airflow-title" size="title" light="manual" className={styles.statement}>
            {airflow.statement}
          </Statement>
          <div className={styles.slot}>
            <ol className={styles.list}>{callouts}</ol>
            <div className={styles.after}>
              <p className={`t-line ${styles.line}`}>{airflow.line}</p>
              <div className={styles.figures}>
                <Figure ref={downforce} size="title" value={airflow.downforce.value} unit={airflow.downforce.unit} caption={airflow.downforce.label} />
                <Figure ref={balance} size="title" value={airflow.balance.value} unit={airflow.balance.unit} caption={airflow.balance.caption} />
                <p className={`t-mark ${styles.note}`}>{airflow.downforce.note}</p>
              </div>
            </div>
          </div>
        </div>
        <Plate
          ref={plate}
          photo={airflow.photo}
          className={styles.plate}
          onPhoto={
            <>
              <div className={styles.behind} style={{ maskImage: behindCar }}>
                <Figure ref={speed} value={airflow.speed.to} from={airflow.speed.from} unit={airflow.speed.unit} className={styles.speed} />
              </div>
              <canvas ref={canvas} className={styles.smoke} aria-hidden />
              <ol className={styles.pins}>{callouts}</ol>
            </>
          }
        >
          <div className={styles.ends} />
        </Plate>
      </div>
    </div>
  )
}
