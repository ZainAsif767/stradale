"use client"

import { useState, type CSSProperties } from "react"
import { nav, plates, type Plate } from "./instrument"
import { engineering } from "./Engineering.copy"
import styles from "./Engineering.module.css"

function Photograph({ plate, index }: { plate: Plate, index: number }) {
  return (
    <img src={plate.src} alt={plate.alt} loading="lazy" decoding="async" draggable="false"
      width={index ? 1152 : 1280} height={index ? 864 : 720} />
  )
}

function StaticPlates() {
  return (
    <noscript>
      <style>{`.${styles.interactive}{display:none}`}</style>
      {plates.map((plate, index) => (
        <article key={plate.src} className={styles.static}>
          <Photograph plate={plate} index={index} />
          <div>
            <h3>{plate.name} / {plate.title}</h3>
            <p>{plate.description}</p>
            <ol>{plate.notes.map(note => <li key={note}>{note}</li>)}</ol>
          </div>
        </article>
      ))}
    </noscript>
  )
}

const panelId = (index: number) => `assembly-${index}`

export default function Engineering() {
  const [{ current, previous }, setSlide] = useState({ current: 0, previous: -1 })
  const [marked, setMarked] = useState<number | null>(null)
  const [preview, setPreview] = useState<number | null>(null)
  const active = preview ?? marked

  function select(index: number) {
    if (index === current) return
    setSlide({ current: index, previous: current })
    setMarked(null)
    setPreview(null)
  }

  function highlight(assembly: number, index: number) {
    return {
      type: "button" as const,
      "aria-pressed": assembly === current && marked === index,
      "data-highlight": assembly === current && active === index,
      onPointerMove: (event: React.PointerEvent) => {
        if (event.pointerType === "mouse") setPreview(index)
      },
      onPointerLeave: () => setPreview(null),
      onFocus: (event: React.FocusEvent) => {
        if (event.target.matches(":focus-visible")) setPreview(index)
      },
      onBlur: () => setPreview(null),
      onClick: () => setMarked(marked === index ? null : index),
    }
  }

  return (
    <section id="engineering" aria-labelledby="engineering-title" className={styles.section}>
      <header className="align-in">
        <p className={`eyebrow ${styles.chapter}`}>
          <span>{engineering.chapter}</span><span>/</span>{nav[2].label}
        </p>
        <h2 id="engineering-title" className="display">{engineering.title}</h2>
      </header>
      <div className={styles.interactive}>
        <div className={styles.selector} role="group" aria-label={engineering.selector}>
          {plates.map(({ name }, i) => (
            <button key={name} type="button" aria-pressed={current === i} aria-controls={panelId(i)}
              onClick={() => select(i)}>{name}</button>
          ))}
        </div>
        <div className={styles.photos}>
          {plates.map((plate, i) => (
            <figure key={plate.src} inert={i !== current} className={styles.slide}
              data-visible={current === i} data-previous={previous === i}
              data-shutter={current === i && previous !== -1}>
              <div className={styles.frame} style={{ "--ratio": i ? 4 / 3 : 16 / 9 } as CSSProperties}>
                <Photograph plate={plate} index={i} />
                {current === i && plate.targets.map(([x, y], n) => (
                  <button key={n} {...highlight(i, n)} className={styles.marker} aria-label={`${n + 1} ${plate.notes[n]}`}
                    style={{ left: x + "%", top: y + "%" }}>
                    <span className={styles.number}>{n + 1}</span>
                  </button>
                ))}
              </div>
            </figure>
          ))}
        </div>
        <div className={styles.list}>
          {plates.map((plate, i) => (
            <article key={plate.name} data-open={current === i}>
              <h3>
                <button className={styles.trigger} type="button" aria-expanded={current === i}
                  aria-disabled={current === i} aria-controls={panelId(i)} onClick={() => select(i)}>
                  {plate.name}<span aria-hidden="true" />
                </button>
                <span className={styles.plateTitle} aria-hidden={current !== i}>{plate.title}</span>
              </h3>
              <div id={panelId(i)} className={styles.panel} inert={current !== i}>
                <div>
                  <p className={styles.description}>{plate.description}</p>
                  {plate.notes.map((note, n) => (
                    <button key={note} className={styles.note} {...highlight(i, n)}>
                      <span className={styles.number} aria-hidden="true">{n + 1}</span>{note}
                    </button>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
        <span className="sr-only" aria-live="polite" aria-atomic="true">{plates[current].title}</span>
      </div>
      <StaticPlates />
    </section>
  )
}
