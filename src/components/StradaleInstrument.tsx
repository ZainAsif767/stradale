"use client"

import { useEffect, useRef, useState } from "react"
import { aero, reference, type Build } from "@/engine/physics"
import { gears, stops, units } from "./instrument"
import { Stamp } from "./Stamp"
import AirflowStage from "./AirflowStage"
import GearDeck from "./GearDeck"
import EngineeringBench from "./EngineeringBench"

function Telemetry({ build, speed, imperial }: { build: Build, speed: number, imperial: boolean }) {
  const load = aero(build, speed)
  const unit = units(imperial)
  const meters = [
    ["Velocity", unit.velocity(speed), unit.speed],
    ["Downforce", Math.round(unit.weight(load.total)), unit.force],
    ["Aero balance", (load.front / load.total * 100).toFixed(1), "% front"]
  ]
  return (
    <aside className="telemetry" aria-label="Live telemetry">
      <div className="live">Live telemetry</div>
      <div className="meters">
        {meters.map(([label, value, suffix]) => (
          <div className="meter" key={label}>
            <span className="small">{label}</span>
            <div className="readout"><output htmlFor="speed">{value}</output><span>{suffix}</span></div>
          </div>
        ))}
      </div>
    </aside>
  )
}

export default function StradaleInstrument() {
  const [speed, setSpeed] = useState(220)
  const [build, setBuild] = useState<Build>(reference)
  const [imperial, setImperial] = useState(false)
  const [reduced, setReduced] = useState(false)
  const [frame, setFrame] = useState({ p: 0, width: 1440, height: 760 })
  const journey = useRef<HTMLDivElement>(null)
  const bay = useRef<HTMLDivElement>(null)
  const { p } = frame
  const active = p >= 95 ? 3 : p >= 70 ? 2 : p >= 39 ? 1 : 0

  useEffect(() => {
    const track = journey.current!
    const view = bay.current!
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)")
    let request = 0
    function paint() {
      request = 0
      const width = view.clientWidth
      const height = view.clientHeight
      if (!width || !height) return
      const travel = Math.max(1, track.offsetHeight - height)
      const y = Math.max(0, window.scrollY)
      const progress = y < travel ? 95 * y / travel : 95 + 5 * Math.min(1, (y - travel) / Math.max(1, height))
      setFrame(previous => {
        const p = preference.matches ? previous.p : progress
        return previous.p === p && previous.width === width && previous.height === height ? previous : { p, width, height }
      })
    }
    function schedule() {
      if (!request) request = requestAnimationFrame(paint)
    }
    function motion() {
      setReduced(preference.matches)
      schedule()
    }
    const observer = new ResizeObserver(schedule)
    observer.observe(view)
    observer.observe(track)
    window.addEventListener("scroll", schedule, { passive: true })
    preference.addEventListener("change", motion)
    motion()
    return () => {
      cancelAnimationFrame(request)
      observer.disconnect()
      window.removeEventListener("scroll", schedule)
      preference.removeEventListener("change", motion)
    }
  }, [])

  function select(target: number, instant = false) {
    if (reduced) {
      setFrame(frame => ({ ...frame, p: target }))
      window.scrollTo({ top: 0, behavior: "instant" })
      return
    }
    const travel = journey.current!.offsetHeight - bay.current!.clientHeight
    const top = target === 100 ? journey.current!.offsetHeight : target * travel / 95
    window.scrollTo({ top, behavior: instant || stops.includes(target) ? "instant" : "smooth" })
  }

  return (
    <div className="instrument" data-reduced={reduced} data-progress={p.toFixed(4)} data-stage={gears[active]}>
      <div ref={journey} className="journey" inert={reduced && active === 3}>
        <div className="bay" ref={bay}>
          <Stamp />
          <Telemetry build={build} speed={speed} imperial={imperial} />
          <AirflowStage {...frame} speed={speed} build={build} reduced={reduced} select={select} />
        </div>
      </div>
      <GearDeck p={p} active={active} speed={speed} setSpeed={setSpeed} unit={units(imperial)} select={select} />
      <div hidden={reduced && active !== 3}>
        <EngineeringBench build={build} setBuild={setBuild} speed={speed} imperial={imperial} setImperial={setImperial} />
      </div>
    </div>
  )
}
