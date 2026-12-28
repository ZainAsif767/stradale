"use client"

import "@/astryx-themes"
import "../../generated/stradale.css"
import { Theme } from "@astryxdesign/core/theme"
import { useEffect, useRef, useState } from "react"
import { stradaleTheme } from "../../generated/stradale"
import { ArrivalFilmHero, Wordmark } from "@/components/ArrivalFilmHero"
import { MonographOverview } from "@/components/MonographOverview"
import { MonographPlates } from "@/components/MonographPlates"
import { EngineeringBench } from "@/components/EngineeringBench"
import { paintGrain } from "@/motion/sceneEngine"

export default function Page() {
  const [dark, setDark] = useState(false)
  const [open, setOpen] = useState(false)
  const grain = useRef<HTMLElement>(null)

  useEffect(() => {
    const paint = () => paintGrain(grain.current!)
    paint()
    window.addEventListener("resize", paint, { passive: true })
    return () => window.removeEventListener("resize", paint)
  }, [])

  return <Theme theme={stradaleTheme} mode={dark ? "dark" : "light"}>
    <main className="monograph">
      <ArrivalFilmHero dark={dark} toggleMode={() => setDark(!dark)} commission={() => setOpen(true)} />
      <MonographOverview />
      <MonographPlates />
      <EngineeringBench open={open} onOpenChange={setOpen} />
      <footer className="colophon">
        <Wordmark />
        <a href="#arrival" className="jump">Back to top ↑</a>
      </footer>
      <aside ref={grain} className="grain" aria-hidden="true" />
    </main>
  </Theme>
}
