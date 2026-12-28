"use client"

import { useState, useLayoutEffect } from "react"
import { useRuntime } from "@/runtime/createRuntime"
import { controls, modeNames, type Mode, type Command } from "./modes"
import { setMode } from "./model"

const readings = [
  ["Downforce", "kg"], ["Drag", "N"], ["Aero balance", "% F"], ["L/D ratio", ""], ["Thermal load", "%"]
]

export default function LabPanel() {
  const runtime = useRuntime()
  const { lab } = runtime
  const [, redraw] = useState(0)
  useLayoutEffect(() => {
    runtime.drive = (mode: Mode) => {
      setMode(lab, mode)
      runtime.dirty = true
      redraw(v => v + 1)
    }
  }, [runtime, lab])
  function command(key: Command, value: number) {
    lab[key] = value
    runtime.dirty = true
    redraw(v => v + 1)
  }
  return <>
    <div className="lab-controls">
      <fieldset>
        <legend className="sr-only">Drive mode</legend>
        {modeNames.map(mode => <label key={mode}>
          <input className="sr-only" type="radio" name="mode" checked={mode === lab.mode} onChange={() => runtime.drive(mode)} onClick={() => { if (mode === lab.mode) runtime.drive(mode) }} />
          <span>{mode}</span>
        </label>)}
      </fieldset>
      <div className="sliders">
        {controls.map(([id, label, min, max, unit]) =>
          <label key={id}>
            <span>{label}</span><output htmlFor={id}>{lab[id]} <small>{unit}</small></output>
            <input id={id} type="range" min={min} max={max} step={1} value={lab[id]} aria-label={label}
              aria-valuetext={`${lab[id]} ${unit}`} onChange={e => command(id, e.currentTarget.valueAsNumber)}
              style={{ backgroundSize: `${100 * (lab[id] - min) / (max - min)}% 2px, 100% 2px` }}/>
          </label>
        )}
      </div>
    </div>
    <div className="lab-speed mono"><span data-speed>120</span> km/h <span className="muted">Actual</span></div>
    <div className="friction">
      <div className="mono meter-label">G-force <span data-grip>Friction circle</span></div>
      <canvas aria-hidden="true" id="circle" />
      <div className="force-values mono">
        {["LAT", "BRK"].map(axis => <span key={axis}>
          {axis} <b><span data-force />G</b> <small>PK <span data-force /></small>
        </span>)}
      </div>
      <span className="sr-only" data-summary />
    </div>
    <dl className="readings">
      {readings.map(([name, unit], i) => <div key={name}>
        <dt>{name}</dt><dd><span data-value={i}>–</span> <small>{unit}</small></dd>
      </div>)}
      <div><dt>Load</dt><dd><span data-value="5">–</span> <small>N</small></dd></div>
    </dl>
    <div className="trace">
      <div className="mono meter-label">
        <span>Lap velocity / km/h</span>
        <span className="trace-key"><span>Live</span><span>Reference</span></span>
        <span data-distance>2,604 / 4,200 m</span>
      </div>
      <canvas aria-hidden="true" id="trace"/>
    </div>
  </>
}
