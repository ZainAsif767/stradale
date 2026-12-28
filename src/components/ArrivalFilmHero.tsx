"use client"

import { Button } from "@astryxdesign/core/Button"
import * as stylex from "@stylexjs/stylex"
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Menu, Moon, Sun, X } from "lucide-react"
import Image from "next/image"
import { useEffect, useRef, useState } from "react"
import { addScene, applyCineReveal, clamp, createMonotoneCurve, follow, setStyle, smooth } from "@/motion/sceneEngine"

const styles = stylex.create({
  mode: { color: "var(--film-white)" }
})

const DRIVE = createMonotoneCurve([
  [0, 0], [0.12, 0.032], [0.23, 0.22], [0.34, 0.43],
  [0.45, 0.46], [0.56, 0.62], [0.67, 0.8], [0.78, 0.83], [1, 1]
])

const beats = [
  { file: "approach", title: "Born in", accent: "silence", label: "Modena, Italia", stop: 0 },
  { file: "profile", title: "Air shaped to", accent: "downforce", label: "Aerodinamica", stop: 0.395 },
  { file: "v12", title: "Twelve cylinders,", accent: "unassisted", label: "Motore V12", stop: 0.724 }
]

const gradient = Array.from({ length: 17 }, (_, i) =>
  `color-mix(in srgb, var(--color-background-body) ${(smooth(0, 16, i) * 100).toFixed(2)}%, transparent)`
).join(",")

function runFilm(track: HTMLElement, reduced: boolean) {
  const stage = track.querySelector<HTMLElement>(".film-stage")!
  const frame = track.querySelector<HTMLElement>(".film-frame")!
  const pictures = track.querySelectorAll("img")
  const titles = Array.from(track.querySelectorAll(".beat"), beat =>
    beat.querySelectorAll<HTMLElement>("p, b, em")
  )
  const cue = track.querySelector<HTMLElement>(".scroll-cue")!
  const counter = track.querySelector<HTMLElement>(".counter")!
  const steps = track.querySelectorAll<HTMLElement>(".reel button")
  const handover = track.querySelector<HTMLElement>(".handover")!
  setStyle(handover, "background-image", `linear-gradient(${gradient})`)
  let position: number | undefined
  let target = 0

  function compose(t: number) {
    const drive = DRIVE(t)
    const profile = smooth(0.13, 0.35, drive)
    const engine = smooth(0.53, 0.737, drive)
    const release = smooth(0.84, 1, t)
    const chapter = engine >= 0.5 ? 2 : profile >= 0.5 ? 1 : 0
    const number = `0${chapter + 1}`
    if (counter.textContent !== number) counter.textContent = number
    pictures.forEach((photo, index) => {
      const travel = clamp((drive - [0, 0.13, 0.53][index]) / [0.35, 0.61, 0.47][index])
      const pan = index === 1 ? 2.7 * travel - 1.4 : -1.7 * travel
      const zoom = [1.045, 1.095, 1.035][index] + [0.12, -0.066, 0.115][index] * travel
      setStyle(photo, "transform", `translate3d(${pan.toFixed(3)}%,0,0) scale(${zoom.toFixed(5)})`)
      setStyle(photo, "opacity", [1, profile, engine][index].toFixed(4))
      const step = steps[index]
      const current = String(chapter === index)
      if (step.getAttribute("aria-current") !== current) step.setAttribute("aria-current", current)
    })
    titles.forEach((title, index) => {
      const start = beats[index].stop
      const enter = index === 0 ? 1 : clamp((t - start + 0.107) / 0.084)
      const exit = clamp((t - start - (index ? 0.042 : 0.088)) / 0.09)
      const visible = enter - exit
      title.forEach((line, i) => {
        applyCineReveal(line, visible * 1.18 - i * 0.09)
      })
    })
    setStyle(frame, "--shade", (engine * 0.62).toFixed(3))
    setStyle(cue, "opacity", (1 - smooth(0.035, 0.12, t)).toFixed(3))
    setStyle(cue, "visibility", t >= 0.12 ? "hidden" : "visible")
    setStyle(stage, "--chrome", (1 - smooth(0.82, 0.89, t)).toFixed(3))
    setStyle(stage, "--chrome-visibility", t >= 0.89 ? "hidden" : "visible")
    setStyle(handover, "opacity", release.toFixed(4))
    setStyle(frame, "clip-path", release === 0 ? "none" :
      `inset(${(release * 5).toFixed(3)}% ${(release * 6).toFixed(3)}vw 0 round ${(release * 1.25).toFixed(3)}rem)`)
  }

  if (reduced) {
    compose(0)
    return
  }
  return addScene(track, {
    read() {
      const rect = track.getBoundingClientRect()
      target = clamp(-rect.top / Math.max(1, rect.height - stage.offsetHeight))
    },
    write(_, dt) {
      position = follow(position ?? target, target, dt, 0.076)
      if (Math.abs(position - target) < 0.00006) position = target
      compose(position)
      return position !== target
    }
  })
}

export function Wordmark() {
  return <a href="#arrival" className="wordmark" aria-label="Stradale Tipo 01, back to top">
    <svg aria-hidden="true" viewBox="0 0 52 30" fill="currentColor">
      <path d="M51 1H17L4 15h30l-4 4H15l-4 4h21l12-12H14l5-5h27z"/>
      <path d="M48 16 35 29H0l5-5h29l8-8z"/>
    </svg>
    <strong>Stradale</strong><small>Tipo 01</small>
  </a>
}

type HeroProps = { dark: boolean, toggleMode: () => void, commission: () => void }

export function ArrivalFilmHero({ dark, toggleMode, commission }: HeroProps) {
  const track = useRef<HTMLElement>(null)
  const [menu, setMenu] = useState(false)

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    const element = track.current!
    let stop = runFilm(element, motion.matches)
    const restart = () => {
      stop?.()
      stop = runFilm(element, motion.matches)
    }
    motion.addEventListener("change", restart)
    return () => {
      stop?.()
      motion.removeEventListener("change", restart)
    }
  }, [])

  function seek(index: number) {
    const element = track.current!
    const distance = element.offsetHeight - element.firstElementChild!.clientHeight
    const top = window.scrollY + element.getBoundingClientRect().top + distance * beats[index].stop
    window.scrollTo({ top, behavior: "smooth" })
  }

  function advance(by: number) {
    const current = track.current!.querySelector<HTMLElement>(".counter")!
    seek((Number(current.textContent) - 1 + by + beats.length) % beats.length)
  }

  return <section id="arrival" className="film" ref={track} aria-label="Tipo 01 film">
    <article className="film-stage">
      <figure className="film-frame" aria-hidden="true">
        {beats.map(({ file }, i) =>
          <Image key={file} src={`/images/hero-0${i + 1}-${file}.jpg`} alt="" fill
            priority={i === 0} loading="eager" className={`shot ${file}`} />
        )}
        <aside className="handover" />
      </figure>
      <header className="masthead" onKeyDown={e => { if (e.key === "Escape") setMenu(false) }}>
        <Wordmark />
        <nav id="chapters" aria-label="Sections" data-open={menu} onClick={() => setMenu(false)}>
          <a href="#machine">The Machine</a>
          <a href="#monograph">Monograph</a>
          <a href="#engineering">Engineering</a>
        </nav>
        <aside className="film-actions">
          <Button variant="ghost" xstyle={styles.mode} icon={dark ? <Moon /> : <Sun />} onClick={toggleMode}
            label={dark ? "Tunnel" : "Dossier"} tooltip={dark ? "Switch to Dossier" : "Switch to Tunnel"} />
          <Button label="Commission" endContent={<ArrowUpRight />} onClick={() => { setMenu(false); commission() }} />
          <button type="button" className="menu" aria-label={menu ? "Close menu" : "Open menu"}
            aria-controls="chapters" aria-expanded={menu} onClick={() => setMenu(!menu)}>
            {menu ? <X /> : <Menu />}
          </button>
        </aside>
      </header>
      <h1 className="sr-only">Stradale Tipo 01</h1>
      {beats.map(({ title, accent, label }, i) =>
        <section className={`beat beat-${i}`} key={label}>
          <p className="eyebrow">{label}</p>
          <h2><b>{title}</b> <em>{accent}.</em></h2>
        </section>
      )}
      <footer className="film-tools">
        <a href="#machine" className="scroll-cue" onClick={event => {
          if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
          event.preventDefault()
          seek(1)
        }}>
          <ArrowDown strokeWidth={1.35} /> Scroll to explore
        </a>
        <nav className="film-nav" aria-label="Film chapters">
          <output className="counter" aria-label="Current chapter">01</output>
          <section className="reel">
            {beats.map(({ label }, i) => <button type="button" key={label} aria-label={label}
              aria-current={i === 0} onClick={() => seek(i)} />)}
          </section>
          <small>03</small>
          <button type="button" aria-label="Previous chapter" onClick={() => advance(-1)}><ArrowLeft /></button>
          <button type="button" aria-label="Next chapter" onClick={() => advance(1)}><ArrowRight /></button>
        </nav>
      </footer>
    </article>
  </section>
}
