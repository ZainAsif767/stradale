"use client"

import { useRef } from "react"
import { cockpit } from "@/content"
import { gsap, media, onEnter, useGSAP } from "@/lib/motion"
import { ChapterLabel, Plate, Statement } from "@/ui"
import { Lamp } from "./Lamp"
import styles from "./Cockpit.module.css"

const [dial, lever] = cockpit.statement.split(/(?<=\.)\s+/)
const [tachometer, , linkage, seat] = cockpit.details
const notes = [tachometer, linkage, seat]
const [limit] = cockpit.figures

const SHUT = "inset(-10% 100% -10% 0%)"
const OPEN = "inset(-10% 0% -10% 0%)"
const GONE = "inset(-10% 0% -10% 100%)"

/** The lamp hangs from something: it follows its mark a little late and swings past it once. */
const STIFFNESS = 70
const DAMPING = 10

/** One dial at a time: while the photographed one is lit, the site's own steps back. */
const hush = (on: boolean) => {
  const page = document.documentElement
  if (on) page.dataset.tach = "quiet"
  else if (page.dataset.tach === "quiet") delete page.dataset.tach
}

/** Tells `fn` whenever the element's top edge passes the given height of the screen, either way. */
function onPass(el: Element, height: number, fn: (passed: boolean) => void) {
  const observer = new IntersectionObserver(
    (entries) => {
      const { boundingClientRect: box, isIntersecting } = entries[entries.length - 1]
      fn(isIntersecting || box.top < 0)
    },
    { rootMargin: `0px 0px -${(1 - height) * 100}% 0px` }
  )
  observer.observe(el)
  return () => observer.disconnect()
}

/** The r ends in a ball right above the full stop and reads as a colon, so the stop stands off a hair. */
const Half = ({ children }: { children: string }) => (
  <>
    {children.slice(0, -1)}
    <span className={styles.stop}>{children.slice(-1)}</span>
  </>
)

export default function Scene() {
  const track = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const plateRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLDivElement>(null)
  const lampRef = useRef<HTMLDivElement>(null)
  const closeLampRef = useRef<HTMLDivElement>(null)
  const dialRef = useRef<HTMLElement>(null)
  const leverRef = useRef<HTMLElement>(null)
  const lineRef = useRef<HTMLElement>(null)
  const limitRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const root = track.current!
      const frame = stage.current!
      const plate = plateRef.current!
      const lamp = lampRef.current!
      const reading = limitRef.current!
      const words = { dial: dialRef.current!, lever: leverRef.current!, line: lineRef.current! }
      const mm = gsap.matchMedia()

      mm.add(media.roomHeld, () => {
        const slips = gsap.utils.toArray<HTMLElement>(`.${styles.note}`, root)
        const mark = { x: 0.725, y: 0.19 }

        gsap.set(lamp, { opacity: 0 })
        gsap.set(plate, { "--key": 0, "--room": 0, "--push": 1, "--shade": 0 })
        gsap.set([...Object.values(words), reading], { "--lit": 0 })
        gsap.set([words.line, reading], { opacity: 0 })
        gsap.set(slips, { clipPath: SHUT })

        // One unit is one screen of scroll. 0.5 is the shift into this chapter, 1 the moment the stage locks.
        const scene = gsap.timeline({ paused: true, defaults: { ease: "none" } })
        const slip = (i: number, from: number, to: number) =>
          scene
            .to(slips[i], { clipPath: OPEN, duration: 0.12, ease: "power2.out" }, from)
            .to(slips[i], { clipPath: GONE, duration: 0.1, ease: "power2.in" }, to)

        // The room is there before its light is, so the screen is never simply empty. The lamp comes on with the shift.
        scene
          .to(plate, { "--room": 0.5, duration: 0.35 }, 0.1)
          .set(plate, { "--key": 0.06 }, 0.5)
          .set(lamp, { opacity: 1 }, 0.5)
          .to(plate, { "--push": 1.06, duration: 3.4 }, 0.5)
          .to(words.dial, { "--lit": 1, duration: 0.4 }, 0.5)

          .set(reading, { opacity: 1 }, 1.08)
          .to(reading, { "--lit": 1, duration: 0.24 }, 1.08)
          .to(reading, { opacity: 0, duration: 0.1 }, 1.58)

          .to(mark, { x: 0.52, y: 0.42, duration: 0.24, ease: "sine.in" }, 1.62)
          .to(mark, { x: 0.515, y: 0.79, duration: 0.24, ease: "sine.out" }, 1.86)
          .to(plate, { "--shade": 0.75, duration: 0.3 }, 1.66)
          .to(words.dial, { opacity: 0.22, duration: 0.24 }, 1.62)
          .to(words.lever, { "--lit": 1, duration: 0.34 }, 1.78)

          .to(mark, { x: 0.32, y: 0.44, duration: 0.32, ease: "sine.inOut" }, 2.5)
          .to([words.dial, words.lever], { opacity: 0, duration: 0.18 }, 2.5)

          .to(mark, { x: 0.512, y: 0.62, duration: 0.3, ease: "sine.inOut" }, 2.95)
          .set(words.line, { opacity: 1 }, 2.9)
          .to(words.line, { "--lit": 1, duration: 0.3 }, 2.95)
        slip(0, 0.86, 1.56)
        slip(1, 2.04, 2.46)
        slip(2, 2.7, 2.93)

        const at = { ...mark, vx: 0, vy: 0 }
        let last = -1
        let fresh = true

        const hang = (delta: number) => {
          if (fresh) Object.assign(at, mark, { vx: 0, vy: 0 })
          else {
            // Fixed small steps: a long frame must not blow the spring up.
            for (let left = Math.min(delta, 64) / 1000; left > 0; left -= 0.008) {
              const step = Math.min(left, 0.008)
              at.vx += ((mark.x - at.x) * STIFFNESS - at.vx * DAMPING) * step
              at.vy += ((mark.y - at.y) * STIFFNESS - at.vy * DAMPING) * step
              at.x += at.vx * step
              at.y += at.vy * step
            }
          }
          lamp.style.setProperty("--lx", at.x.toFixed(4))
          lamp.style.setProperty("--ly", at.y.toFixed(4))
        }

        // Read from the live layout, so chapters above can change height without a refresh.
        const tick = (_time: number, delta: number) => {
          const screen = frame.offsetHeight
          if (!screen) return
          const now = gsap.utils.clamp(0, scene.duration(), 1 - root.getBoundingClientRect().top / screen)
          const moving = Math.abs(mark.x - at.x) + Math.abs(mark.y - at.y) + Math.abs(at.vx) + Math.abs(at.vy) > 0.0006
          if (now === last && !moving && !fresh) return
          last = now
          scene.time(now)
          hush(now >= 0.5 && now < 1.74)
          hang(delta)
          fresh = false
        }
        const observer = new IntersectionObserver((entries) => {
          gsap.ticker.remove(tick)
          if (entries[entries.length - 1].isIntersecting) {
            fresh = true
            gsap.ticker.add(tick)
          } else hush(false)
        })
        observer.observe(root)
        return () => {
          observer.disconnect()
          gsap.ticker.remove(tick)
          hush(false)
          lamp.style.removeProperty("--lx")
          lamp.style.removeProperty("--ly")
        }
      })

      // The still room shows the dial for as long as the chapter lasts.
      mm.add(`${media.room} and ${media.reduced}`, () => {
        const observer = new IntersectionObserver((entries) => hush(entries[entries.length - 1].isIntersecting), {
          rootMargin: "-50% 0px -50% 0px"
        })
        observer.observe(root)
        return () => {
          observer.disconnect()
          hush(false)
        }
      })

      mm.add(`not all and ${media.roomHeld}`, (context) => {
        if (!window.matchMedia(media.motion).matches) return
        const close = closeRef.current!
        const closeLamp = closeLampRef.current!
        const light = (el: Element, vars: gsap.TweenVars) =>
          context.add(() => gsap.to(el, { duration: 0.7, ease: "power2.out", overwrite: "auto", ...vars }))

        gsap.set([...Object.values(words), reading], { "--lit": 0 })
        gsap.set([lamp, closeLamp], { opacity: 0 })

        // Two beats and a line. The light is only ever in one of them.
        const reached = { room: false, close: false, line: false }
        const cue = () => {
          const beat = reached.line ? 2 : reached.close ? 1 : 0
          light(lamp, { opacity: !reached.room ? 0 : beat === 0 ? 1 : 0.1, duration: beat === 0 ? 0 : 0.7 })
          light(words.dial, { opacity: beat === 0 ? 1 : 0.2 })
          light(closeLamp, { opacity: beat === 0 ? 0 : beat === 1 ? 1 : 0.4 })
          light(words.lever, { opacity: beat === 2 ? 0.2 : 1, "--lit": beat === 0 ? 0 : 1 })
          light(words.line, { "--lit": beat === 2 ? 1 : 0, duration: 1.1 })
        }
        const stops = [
          onPass(root, 0.5, (passed) => {
            reached.room = passed
            cue()
            light(words.dial, { "--lit": passed ? 1 : 0, duration: 1.1 })
          }),
          onPass(close, 0.76, (passed) => {
            reached.close = passed
            cue()
          }),
          onPass(words.line, 0.62, (passed) => {
            reached.line = passed
            cue()
          }),
          onEnter(reading, () => light(reading, { "--lit": 1, duration: 1.4, ease: "power2.inOut" })),
          // Out before it slides under the header.
          onPass(reading, 0.1, (passed) => light(reading, { opacity: passed ? 0 : 1, duration: 0.2, overwrite: false }))
        ]
        return () => {
          stops.forEach((stop) => stop())
          // A cue cut short by a resize would otherwise leave the next layout half lit.
          for (const el of [lamp, closeLamp, reading, ...Object.values(words)]) {
            gsap.killTweensOf(el)
            el.style.removeProperty("opacity")
            el.style.removeProperty("--lit")
          }
        }
      })
    },
    { scope: track }
  )

  return (
    <div ref={track} className={styles.track}>
      <div ref={stage} className={styles.stage}>
        <ChapterLabel gear={5} className={styles.label} />
        <div className={styles.photo}>
          <Plate
            ref={plateRef}
            photo={cockpit.photo}
            fit="cover"
            position={[68, 24]}
            className={styles.plate}
            onPhoto={
              <>
                <div className={styles.lamp}>
                  <Lamp ref={lampRef} photo={cockpit.photo} />
                </div>
                <div className={styles.hood} />
                <div className={styles.seam} />
              </>
            }
          />
        </div>
        <div className={styles.close}>
          <Plate
            ref={closeRef}
            photo={{ ...cockpit.photo, alt: "" }}
            fit="cover"
            position={[53, 72]}
            className={styles.closePlate}
            onPhoto={
              <>
                <div className={styles.lamp}>
                  <Lamp ref={closeLampRef} photo={cockpit.photo} at={[0.53, 0.72]} />
                </div>
                <div className={styles.hood} />
              </>
            }
          />
        </div>
        <div className={styles.words}>
          <h2 id="cockpit-title" className={styles.statement}>
            <Statement ref={dialRef} as="span" size="title" light="manual" className={styles.half}>
              <Half>{dial}</Half>
            </Statement>{" "}
            <Statement ref={leverRef} as="span" size="title" light="manual" className={styles.half}>
              <Half>{lever}</Half>
            </Statement>
          </h2>
          <Statement ref={lineRef} size="line" light="manual" className={styles.line}>
            {cockpit.line}
          </Statement>
          <ul className={styles.notes}>
            {notes.map(({ label, text }) => (
              <li key={label} className={styles.note}>
                <span className={styles.name}>{label}</span> {text}
              </li>
            ))}
          </ul>
        </div>
        <div ref={limitRef} className={styles.limit}>
          <Statement size="title" light="manual" className={styles.numeral}>
            {limit.display}
          </Statement>
          <p className="t-mark">
            <span className={styles.unit}>{limit.unit}</span> {limit.caption}
          </p>
        </div>
      </div>
    </div>
  )
}
