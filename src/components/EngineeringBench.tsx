import { memo, useMemo, useState, type CSSProperties } from "react"
import { aero, brakes, configurationName, presets, reference, simulateBuild, tubs, wheels, type Build } from "@/engine/physics"
import { circuits, lapTime, simulateLap } from "@/engine/telemetry"
import { model, units } from "./instrument"
import PerformancePlot from "./PerformancePlot"
import { CommissionPreview, SetupSheet } from "./SetupSheet"

interface Props {
  build: Build
  setBuild: (value: Build) => void
  speed: number
  imperial: boolean
  setImperial: (value: boolean) => void
}

const hardware = [["tub", tubs], ["wheels", wheels], ["brakes", brakes]] as const
const base = simulateBuild(reference)
const circuitName = (key: string) => key === "Imola" ? "Imola GP" : key

function delta(value: number, digits: number, suffix: string, positive: string, negative: string) {
  const change = Math.abs(value).toFixed(digits)
  return Number(change) ? `${change} ${suffix} ${value > 0 ? positive : negative}` : "unchanged"
}

function Controls({ build, setBuild }: Pick<Props, "build" | "setBuild">) {
  const selected = configurationName(build)
  return (
    <section className="controls">
      <h3>Chassis setup</h3>
      <div className="presets" role="group" aria-label="Presets">
        {Object.entries(presets).map(([name, config]) => (
          <button key={name} onClick={() => setBuild(config)} aria-pressed={name === selected}>
            {name}{config === reference && <small>Baseline</small>}
          </button>
        ))}
      </div>
      {(["splitter", "wing"] as const).map(key => {
        const max = key === "splitter" ? 6 : 14
        return (
          <div className="adjust" key={key}>
            <label htmlFor={key}>{key === "splitter" ? "Front splitter" : "Rear wing"}<output htmlFor={key}>{build[key]} / {max}</output></label>
            <input type="range" id={key} min={0} max={max} value={build[key]} style={{ "--fill": 100 * build[key] / max + "%" } as CSSProperties}
              onChange={event => setBuild({ ...build, [key]: event.target.valueAsNumber })} />
          </div>
        )
      })}
      <div className="switches">
        {(["active", "valves"] as const).map(key => (
          <button key={key} role="switch" aria-checked={build[key]} onClick={() => setBuild({ ...build, [key]: !build[key] })}>
            {key === "active" ? "Active aero" : "Exhaust valves"}<span>{build[key] ? "On" : "Off"}</span>
          </button>
        ))}
      </div>
      {hardware.map(([key, choices]) => (
        <label key={key} className="hardware">{key}
          <select value={build[key]} onChange={event => setBuild({ ...build, [key]: event.target.value })}>
            {choices.map(choice => <option key={choice}>{choice}</option>)}
          </select>
        </label>
      ))}
      <button className="reset" onClick={() => setBuild(reference)}>Reset to baseline</button>
    </section>
  )
}

function EngineeringBench({ build, setBuild, imperial, setImperial, speed }: Props) {
  const [circuit, setCircuit] = useState("Monza GP")
  const stats = useMemo(() => simulateBuild(build), [build])
  const lap = useMemo(() => simulateLap(build, circuit), [build, circuit])
  const original = useMemo(() => simulateLap(reference, circuit), [circuit])
  const unit = units(imperial)
  const load = aero(build, speed)
  const name = configurationName(build)
  const test = unit.velocity(200)
  const currentSpeed = unit.velocity(speed) + " " + unit.speed
  const change = {
    load: delta(unit.weight(load.total - aero(reference, speed).total), 1, unit.force, "higher", "lower"),
    balance: delta(stats.balance - base.balance, 2, "percentage points", "forward", "rearward"),
    acceleration: delta(stats.acceleration - base.acceleration, 3, "s", "slower", "faster"),
    braking: delta(unit.length(stats.braking - base.braking), 2, unit.distance, "longer", "shorter"),
    time: delta(lap.time - original.time, 3, "s", "slower", "faster")
  }

  const sheet = {
    Chassis: "Stradale Tipo 01 · 001/012",
    Setup: name,
    Baseline: "Pista Active",
    Units: imperial ? "Imperial" : "Metric",
    "Front splitter": String(build.splitter),
    "Rear wing": String(build.wing),
    "Active aero": build.active ? "On" : "Off",
    "Exhaust valves": build.valves ? "Open" : "Closed",
    Tub: build.tub,
    Wheels: build.wheels,
    Brakes: build.brakes,
    Mass: Math.round(unit.weight(stats.mass)) + " " + unit.mass,
    Power: stats.power + " PS",
    "Flow speed": currentSpeed,
    Downforce: unit.weight(load.total).toFixed(1) + " " + unit.force,
    Drag: unit.weight(load.drag).toFixed(1) + " " + unit.force,
    "Aero balance": stats.balance.toFixed(2) + "% front",
    [`0–${test} ${unit.speed}`]: stats.acceleration.toFixed(3) + " s",
    [`${test}–0 ${unit.speed}`]: unit.length(stats.braking).toFixed(2) + " " + unit.distance,
    Circuit: circuitName(circuit),
    "Baseline lap": lapTime(original.time),
    "Altered lap": lapTime(lap.time),
    "Lap delta": change.time,
    Source: model
  }

  return (
    <section className="bench" id="setup" aria-labelledby="bench-title">
      <div className="bench-head">
        <div>
          <p className="small">04 / Tipo 01 · {name}</p>
          <h2 id="bench-title" tabIndex={-1}>Engineering bench</h2>
          <p className="small">{model}</p>
        </div>
        <div className="units" role="group" aria-label="Units">
          <button aria-pressed={!imperial} onClick={() => setImperial(false)}>Metric</button>
          <button aria-pressed={imperial} onClick={() => setImperial(true)}>Imperial</button>
        </div>
      </div>
      <div className="bench-grid">
        <Controls build={build} setBuild={setBuild} />
        <PerformancePlot build={build} speed={speed} unit={unit} />
        <section className="lap">
          <h3>Lap simulation</h3>
          <label>Circuit
            <select value={circuit} onChange={event => setCircuit(event.target.value)}>
              {Object.keys(circuits).map(key => <option key={key} value={key}>{circuitName(key)}</option>)}
            </select>
          </label>
          <svg viewBox="0 0 300 160" aria-label={circuitName(circuit) + " circuit outline"} role="img">
            <polyline points={lap.data.map(point => point.x + "," + point.y).join(" ")} stroke="#bac2cc" strokeWidth="2" />
            <circle cx={lap.data[0].x} cy={lap.data[0].y} r="5" fill="var(--signal)" />
          </svg>
          <table>
            <thead><tr><th>Time</th><th>Baseline</th><th>Altered</th></tr></thead>
            <tbody>
              {lap.sectors.map((time, i) => <tr key={i}><th scope="row">S{i + 1}</th><td>{original.sectors[i].toFixed(3)}</td><td>{time.toFixed(3)}</td></tr>)}
              <tr><th scope="row">Lap</th><td>{lapTime(original.time)}</td><td>{lapTime(lap.time)}</td></tr>
            </tbody>
          </table>
        </section>
        <section className="summary">
          <h3>Compared with Pista Active</h3>
          <p>{sheet.Mass} · {sheet.Power} · {sheet["Aero balance"]}</p>
          <p>At {currentSpeed}, downforce is {change.load}. Aero balance is {change.balance}.</p>
          <p>Acceleration from 0–{test} {unit.speed} takes {stats.acceleration.toFixed(3)} s ({change.acceleration}). Braking from {test}–0 {unit.speed} takes {unit.length(stats.braking).toFixed(2)} {unit.distance} ({change.braking}).</p>
          <p>The simulated lap at {circuitName(circuit)} is {change.time}.</p>
        </section>
        <SetupSheet sheet={sheet} />
        <CommissionPreview />
      </div>
    </section>
  )
}

export default memo(EngineeringBench)
