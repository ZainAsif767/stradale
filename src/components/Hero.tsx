"use client"

import { useRef, useState, type KeyboardEvent, type TouchEvent } from "react"
import { Arrow } from "./Primitives"
import { gallery, hero, nav } from "./instrument"
import { photos } from "./Hero.copy"
import styles from "./Hero.module.css"

const total = gallery.length
const number = (i: number) => String(i).padStart(2, "0")
type Direction = 1 | -1

function GalleryControls({ index, change }: { index: number, change: (direction: Direction) => void }) {
  return (
    <div className={styles.controls}>
      <button className="round" aria-label={photos.previous} onClick={() => change(-1)}><Arrow direction="left" /></button>
      <button className="round" aria-label={photos.next} onClick={() => change(1)}><Arrow /></button>
      <span className={styles.counter} aria-hidden="true">
        {number(index + 1)}
        <span className={styles.track}>
          <span style={{ width: `${100 / total}%`, transform: `translateX(${index * 100}%)` }} />
        </span>
        {number(total)}
      </span>
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {index + 1} / {total} · {gallery[index].name}
      </span>
    </div>
  )
}

function Introduction({ active }: { active: boolean }) {
  const Title = active ? "h1" : "p"
  return (
    <div className={styles.intro}>
      <p className={`eyebrow ${styles.serial}`}>{hero.serial}</p>
      <Title className={`display ${styles.title}`}>{hero.title}</Title>
      <p className={styles.spec}>{hero.engine}<br />{hero.gearbox}</p>
      <a className={`action ${styles.follow}`} href={nav[1].href}>{hero.link}<Arrow direction="down" /></a>
    </div>
  )
}

export default function Hero() {
  const dialog = useRef<HTMLDialogElement>(null)
  const start = useRef<{ x: number, y: number } | null>(null)
  const [slide, setSlide] = useState({ index: 0, last: -1, direction: 1 })
  const { index, last, direction } = slide

  function change(by: Direction) {
    setSlide(({ index }) => ({ index: (index + by + total) % total, last: index, direction: by }))
  }

  function handleKey(event: KeyboardEvent<HTMLElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault()
      change(event.key === "ArrowRight" ? 1 : -1)
    }
  }

  function beginSwipe(event: TouchEvent) {
    const touch = event.touches[0]
    start.current = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null
  }

  function endSwipe(event: TouchEvent) {
    if (!start.current) return
    const dx = event.changedTouches[0].clientX - start.current.x
    const dy = event.changedTouches[0].clientY - start.current.y
    start.current = null
    if (Math.abs(dx) > Math.max(44, Math.abs(dy) * 1.5)) change(dx < 0 ? 1 : -1)
  }

  const controls = <GalleryControls index={index} change={change} />
  const shutter = last < 0 ? "" : direction > 0 ? styles.forward : styles.backward

  return (
    <section id="overview" aria-label={hero.title} className={styles.hero} data-detail={index !== 0}
      onKeyDown={handleKey} onTouchStart={beginSwipe} onTouchEnd={endSwipe}>
      {index !== 0 && <h1 className="sr-only">{hero.title}</h1>}
      {[last, index].map(i => i < 0 ? null : (
        <div key={i} className={`${styles.slide} ${i === index ? shutter : ""}`}
          data-approach={i === 0} inert={i !== index}>
          <img src={gallery[i].src} alt={gallery[i].alt} fetchPriority={i === 0 ? "high" : "auto"} draggable="false" />
          {i === 0 ? <Introduction active={i === index} /> : <p className={`eyebrow ${styles.caption}`}>{gallery[i].name}</p>}
        </div>
      ))}
      <div className={styles.toolbar}>
        {controls}
        <button className={styles.expand} aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
            <path d="M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6" />
          </svg>
          {photos.view}
        </button>
      </div>
      <noscript>
        <div className={styles.staticGallery}>
          {gallery.map(({ src, name }) => <a key={src} href={src}>{name}</a>)}
        </div>
      </noscript>
      <dialog className={styles.dialog} ref={dialog} aria-label={photos.title}
        onClick={event => { if (event.target === event.currentTarget) dialog.current?.close() }}>
        <button className={`round ${styles.close}`} aria-label={photos.close} onClick={() => dialog.current?.close()}>
          <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55">
            <path d="m5 5 14 14M19 5 5 19" />
          </svg>
        </button>
        <div className={styles.full}>
          {[last, index].map(i => i < 0 ? null : (
            <img key={i} src={gallery[i].src} alt={gallery[i].alt} inert={i !== index}
              className={i === index ? shutter : ""} draggable="false" />
          ))}
        </div>
        <div className={styles.toolbar}>
          {controls}
          <p className="eyebrow">{gallery[index].name}</p>
        </div>
      </dialog>
    </section>
  )
}
