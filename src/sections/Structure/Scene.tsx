"use client"

import { useRef } from "react"
import { structure } from "@/content"
import { ChapterLabel, Figure, Statement, TickRule, type FigureHandle } from "@/ui"
import { Tub } from "./Tub"
import { useScale } from "./useScale"
import styles from "./Structure.module.css"

const [mass, ratio] = structure.figures

export function Scene() {
  const numeral = useRef<HTMLDivElement>(null)
  const pointer = useRef<HTMLDivElement>(null)
  const figure = useRef<FigureHandle>(null)
  useScale({ numeral, pointer, figure })

  return (
    <div className={styles.scene}>
      <ChapterLabel gear={4} />
      <div className={styles.scale}>
        <TickRule sweep />
        <div ref={pointer} className={styles.pointer} aria-hidden />
      </div>

      <div className={styles.mass}>
        <div ref={numeral} className={styles.numeral}>
          <Figure ref={figure} value={mass.value} />
        </div>
        <div className={styles.reading}>
          <p className="t-mark">
            <span className={styles.unit}>{mass.unit}</span>
            {mass.caption}
          </p>
          <div className={styles.ratio}>
            <p>
              <Statement as="span">{ratio.display}</Statement> <span className="t-mark">{ratio.unit}</span>
            </p>
            <p className="t-mark">{ratio.caption}</p>
          </div>
        </div>
      </div>

      <Tub className={styles.tub} />

      <div className={styles.words}>
        <Statement as="h2" id="structure-title" size="title" italic>
          {structure.statement}
        </Statement>
        <p className={`t-note ${styles.body}`}>{structure.body}</p>
      </div>

      <Statement size="title" italic light="scrub" className={styles.line}>
        {structure.line}
      </Statement>
    </div>
  )
}
