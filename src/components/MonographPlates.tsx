"use client"

import { ArrowDownRight, Gauge, Layers, Wind } from "lucide-react"
import Image from "next/image"
import { useEffect, useRef } from "react"
import { addScene, clamp, follow, setStyle } from "@/motion/sceneEngine"

const plates = [
  {
    image: "monocoque", icon: Layers, discipline: "Structure", title: "Carbon-titanium tub",
    alt: "Billet wishbone mounted to the woven carbon monocoque",
    copy: "A machined wishbone carries the load from the front wheel directly into the autoclaved shell."
  },
  {
    image: "aero", icon: Wind, discipline: "Aerodynamics", title: "Active Venturi floor",
    alt: "Rear diffuser below the four titanium exhaust outlets",
    copy: "Two tunnels narrow beneath the cabin, accelerating air before the diffuser opens it back out."
  },
  {
    image: "cockpit", icon: Gauge, discipline: "Instruments", title: "A mechanical horizon",
    alt: "Analogue tachometer and hand-finished cockpit controls",
    copy: "A single needle sweeps to the 9,200 rpm redline, directly in the driver’s line of sight."
  }
]

function drift(frame: HTMLElement) {
  const photo = frame.querySelector("img")!
  let offset: number | undefined
  let target = 0
  const stop = addScene(frame, {
    read() {
      const { top, height } = frame.getBoundingClientRect()
      target = 14 * clamp((window.innerHeight - top) / (window.innerHeight + height)) - 7
    },
    write(_, dt) {
      offset = follow(offset ?? target, target, dt, 0.1)
      if (Math.abs(offset - target) < 0.002) offset = target
      setStyle(photo, "transform", `translate3d(0,${offset.toFixed(3)}%,0) scale(1.15)`)
      return offset !== target
    }
  })
  return () => {
    stop()
    setStyle(photo, "transform", "none")
  }
}

export function MonographPlates() {
  const gallery = useRef<HTMLElement>(null)
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    const frames = Array.from(gallery.current!.querySelectorAll<HTMLElement>(".plate"))
    let cleanups: (() => void)[] = []
    function sync() {
      cleanups.forEach(stop => stop())
      cleanups = motion.matches ? [] : frames.map(drift)
    }
    sync()
    motion.addEventListener("change", sync)
    return () => {
      motion.removeEventListener("change", sync)
      cleanups.forEach(stop => stop())
    }
  }, [])

  return <section className="chapter gallery" ref={gallery} id="monograph" aria-label="Monograph">
    <header className="chapter-head">
      <h2 className="editorial">Three disciplines, <em>one</em> chassis.</h2>
      <a className="jump" href="#engineering">Engineering bench <ArrowDownRight /></a>
    </header>
    <article className="plates">
      {plates.map(({ image, icon: Icon, discipline, title, alt, copy }, i) =>
        <figure key={image}>
          <picture className="plate">
            <Image src={`/images/plate-0${i + 1}-${image}.jpg`} alt={alt} width={1152} height={864} />
          </picture>
          <figcaption>
            <p className="plate-label"><Icon />0{i + 1} &nbsp; // &nbsp; {discipline}</p>
            <h3>{title}</h3>
            <p className="prose">{copy}</p>
          </figcaption>
        </figure>
      )}
    </article>
  </section>
}
