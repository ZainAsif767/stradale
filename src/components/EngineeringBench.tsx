import { memo, useMemo, useState } from "react"
import { aero, brakes, configurationName, presets, reference, simulateBuild, tubs, wheels, type Build } from "@/engine/physics"
import { circuits, lapTime, simulateLap } from "@/engine/telemetry"
import { bench, hero, model, nav, units } from "./instrument"
import { circuitName, setup } from "./EngineeringBench.copy"
import { Adjustment, LapPlot, PerformancePlot, Select } from "./PerformancePlot"
import { CommissionPreview, SetupSheet } from "./SetupSheet"
import styles from "./EngineeringBench.module.css"

interface Props {
  build: Build
  setBuild: (value: Build) => void
  speed: number
  setSpeed: (value: number) => void
  imperial: boolean
  setImperial: (value: boolean) => void
}

const hardware = [["tub", tubs], ["wheels", wheels], ["brakes", brakes]] as const
const base = simulateBuild(reference)

function delta(value: number, digits: number, suffix: string, labels: readonly [string, string]) {
  const change = Math.abs(value).toFixed(digits)
  return Number(change) ? `${change} ${suffix} ${labels[value > 0 ? 0 : 1]}` : setup.unchanged
}

function Controls({ build, setBuild }: Pick<Props, "build" | "setBuild">) {
  return (
    <section className={styles.controls}>
      <h3>{setup.hardware}</h3>
      {(["splitter", "wing"] as const).map(key => {
        const max = key === "splitter" ? 6 : 14
        return (
          <Adjustment key={key} id={key} label={setup[key]} min={0} max={max} value={build[key]}
            readout={build[key] + " / " + max} onChange={value => setBuild({ ...build, [key]: value })} />
        )
      })}
      {(["active", "valves"] as const).map(key => (
        <button key={key} className={styles.toggle} role="switch" aria-label={setup[key]} aria-checked={build[key]}
          onClick={() => setBuild({ ...build, [key]: !build[key] })}>
          {setup[key]}<span>{build[key] ? setup.on : setup.off}</span>
        </button>
      ))}
      {hardware.map(([key, choices]) => (
        <Select key={key} label={setup[key]} value={build[key]} onChange={value => setBuild({ ...build, [key]: value })}>
          {choices.map(choice => <option key={choice}>{choice}</option>)}
        </Select>
      ))}
    </section>
  )
}

function StaticPresets() {
  return (
    <noscript>
      <style>{`.${styles.interactive} {display:none !important}`}</style>
      <div className={styles.static}>
        <table>
          <caption>{setup.presets}</caption>
          <thead><tr><th>{nav[3].label}</th><th>kg</th><th>PS</th><th>kgf</th><th>{setup.time}</th></tr></thead>
          <tbody>
            {Object.entries(presets).map(([name, build]) => {
              const stats = simulateBuild(build)
              return <tr key={name}><th scope="row">{name}</th><td>{stats.mass}</td><td>{stats.power}</td><td>{stats.downforce}</td><td>{stats.acceleration.toFixed(2)}</td></tr>
            })}
          </tbody>
        </table>
        <p>{setup.presetInfo}</p>
      </div>
    </noscript>
  )
}

function EngineeringBench({ build, setBuild, imperial, setImperial, speed, setSpeed }: Props) {
  const [circuit, setCircuit] = useState<string>(setup.initialCircuit)
  const stats = useMemo(() => simulateBuild(build), [build])
  const lap = useMemo(() => simulateLap(build, circuit), [build, circuit])
  const original = useMemo(() => simulateLap(reference, circuit), [circuit])
  const unit = units(imperial)
  const load = aero(build, speed)
  const name = configurationName(build)
  const test = unit.velocity(200)
  const currentSpeed = unit.velocity(speed) + " " + unit.speed
  const change = {
    load: delta(unit.weight(load.total - aero(reference, speed).total), 1, unit.force, setup.loadChange),
    balance: delta(stats.balance - base.balance, 2, setup.points, setup.balanceChange),
    acceleration: delta(stats.acceleration - base.acceleration, 3, "s", setup.accelerationChange),
    braking: delta(unit.length(stats.braking - base.braking), 2, unit.distance, setup.brakingChange),
    time: delta(lap.time - original.time, 3, "s", setup.accelerationChange)
  }

  const acceleration = `0–${test} ${unit.speed}`
  const braking = `${test}–0 ${unit.speed}`
  const sheet = {
    Chassis: setup.chassis,
    Setup: name,
    Baseline: setup.baselineName,
    Units: imperial ? setup.imperial : setup.metric,
    "Front splitter": String(build.splitter),
    "Rear wing": String(build.wing),
    "Active aero": build.active ? setup.on : setup.off,
    "Exhaust valves": build.valves ? setup.open : setup.closed,
    Tub: build.tub,
    Wheels: build.wheels,
    Brakes: build.brakes,
    Mass: Math.round(unit.weight(stats.mass)) + " " + unit.mass,
    Power: stats.power + " PS",
    "Flow speed": currentSpeed,
    Downforce: unit.weight(load.total).toFixed(1) + " " + unit.force,
    Drag: unit.weight(load.drag).toFixed(1) + " " + unit.force,
    "Aero balance": stats.balance.toFixed(2) + "% " + setup.front,
    [acceleration]: stats.acceleration.toFixed(3) + " s",
    [braking]: unit.length(stats.braking).toFixed(2) + " " + unit.distance,
    Circuit: circuitName(circuit),
    "Baseline lap": lapTime(original.time),
    "Altered lap": lapTime(lap.time),
    "Lap delta": change.time,
    Source: model
  }

  const comparisons = [
    [setup.downforce + " · " + currentSpeed, sheet.Downforce, change.load],
    [setup.balance, sheet["Aero balance"], change.balance],
    [acceleration, sheet[acceleration], change.acceleration],
    [braking, sheet[braking], change.braking],
    [sheet.Circuit, sheet["Altered lap"], change.time],
  ]

  return (
    <>
      <section id="setup" className={styles.bench} aria-labelledby="bench-title">
        <header className={`${styles.header} align-in`}>
          <div>
            <p className={`eyebrow ${styles.chapter}`}><span>{setup.chapter}</span><span>/</span>{nav[3].label} · {hero.title}</p>
            <h2 className="display" id="bench-title">{bench.title}</h2>
          </div>
          <p className={`${styles.intro} ${styles.interactive}`}>{bench.description}</p>
          <div className={`${styles.units} ${styles.interactive}`} role="group" aria-label={setup.units}>
            <button aria-pressed={!imperial} onClick={() => setImperial(false)}>{setup.metric}</button>
            <button aria-pressed={imperial} onClick={() => setImperial(true)}>{setup.imperial}</button>
          </div>
        </header>
        <StaticPresets />
        <div className={styles.interactive}>
          <div className={styles.presets} role="group" aria-label={setup.presets}>
            {Object.entries(presets).map(([preset, config]) => (
              <button key={preset} onClick={() => setBuild(config)} aria-pressed={name === preset}>{preset}</button>
            ))}
            <button className={styles.reset} onClick={() => setBuild(reference)}>
              <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7">
                <path d="M4 3v7h7M4 10a8.5 8.5 0 1 1 1.2 7" />
              </svg>
              {setup.reset}
            </button>
          </div>
          <div className={styles.grid}>
            <Controls build={build} setBuild={setBuild} />
            <PerformancePlot build={build} speed={speed} setSpeed={setSpeed} unit={unit} />
            <section className={styles.lap}>
              <h3>{setup.lap}</h3>
              <Select label={setup.circuit} value={circuit} onChange={setCircuit}>
                {Object.keys(circuits).map(key => <option key={key} value={key}>{circuitName(key)}</option>)}
              </Select>
              <LapPlot key={circuit} circuit={circuit} lap={lap} original={original} unit={unit} />
            </section>
          </div>
          <section className={styles.comparison}>
            <div className={styles.title}>
              <h3>{setup.comparison} {setup.baselineName}</h3>
              <p>{name} · {sheet.Mass} · {sheet.Power}</p>
            </div>
            <dl>
              {comparisons.map(([label, value, difference]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}<small>{difference}</small></dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
        <p className={styles.disclaimer}>{bench.disclaimer}</p>
        <SetupSheet sheet={sheet} />
      </section>
      <CommissionPreview />
    </>
  )
}

export default memo(EngineeringBench)
