"use client"

import { useRef, type CSSProperties } from "react"
import { engine, ui } from "@/content"
import { ChapterLabel, Plate, Statement, type TorchHandle } from "@/ui"
import { gsap, media, useGSAP, useMedia } from "@/lib/motion"
import { Power } from "./Power"
import { carryTorch, type Lamp } from "./torch"
import styles from "./Bay.module.css"

const spots = ["stacks", "foil", "headers"] as const

export function Bay() {
  const root = useRef<HTMLDivElement>(null)
  const word = useRef<HTMLElement>(null)
  const plate = useRef<HTMLDivElement>(null)
  const cue = useRef<HTMLParagraphElement>(null)
  const torch = useRef<TorchHandle>(null)
  const lamp = useRef<Lamp>(null)
  const moves = useMedia(media.motion)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add({ motion: media.motion, passing: media.passing }, (context) => {
        const { motion, passing } = context.conditions as { motion: boolean; passing: boolean }
        if (!motion || !root.current || !word.current || !plate.current || !cue.current) return
        const carried = carryTorch({
          root: root.current,
          word: word.current,
          plate: plate.current,
          cue: cue.current,
          aim: (x, y) => torch.current?.aim(x * 100, y * 100),
          details: engine.details,
          passing
        })
        lamp.current = carried
        return () => {
          lamp.current = null
          carried.stop()
        }
      })
    },
    { scope: root }
  )

  return (
    <div ref={root} className={styles.bay}>
      <div className={styles.head}>
        <ChapterLabel gear={3} className={styles.label} />
        <Statement ref={word} as="h2" id="engine-title" light="manual" className={styles.statement}>
          {engine.statement}
        </Statement>
      </div>
      <div className={styles.track}>
        <div className={styles.photo}>
          <Plate
            ref={plate}
            photo={engine.photo}
            torch
            torchRef={torch}
            onLight={(x, y) => lamp.current?.shine(x / 100, y / 100)}
            rest={[21, 64]}
            className={styles.plate}
          >
            <div className={styles.melt} />
            {engine.details.map((detail, i) => (
              <div
                key={detail.label}
                className={styles.pin}
                data-spot={spots[i]}
                data-detail={i}
                style={{ "--x": `${detail.x}%`, "--y": `${detail.y}%` } as CSSProperties}
              >
                <i className={styles.hair} />
                <button
                  type="button"
                  className={styles.mark}
                  aria-label={detail.label}
                  disabled={!moves}
                  onFocus={() => lamp.current?.point(i)}
                  onClick={() => lamp.current?.point(i)}
                  onBlur={() => lamp.current?.let()}
                />
                <div className={styles.note} aria-hidden>
                  <p className="t-mark">{detail.label}</p>
                  <p className="t-note">{detail.text}</p>
                </div>
              </div>
            ))}
            <p ref={cue} className={styles.cue} aria-hidden>
              <span className={styles.mouse}>{ui.torch.hint}</span>
              <span className={styles.finger}>{ui.torch.hintTouch}</span>
            </p>
          </Plate>
        </div>
        <div className={styles.words}>
          <Statement size="line" className={styles.line}>
            {engine.line}
          </Statement>
          <ul className={styles.list}>
            {engine.details.map((detail, i) => (
              <li key={detail.label} className={styles.item} data-spot={spots[i]} data-detail={i} data-passing="">
                <h3 className="t-mark">{detail.label}</h3>
                <p className="t-body">{detail.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <Power />
    </div>
  )
}
