import { useState, type CSSProperties, type ReactNode } from "react"
import { aero, reference, type Build } from "@/engine/physics"
import { lapTime, type simulateLap } from "@/engine/telemetry"
import { type Units } from "./instrument"
import { setup, circuitName } from "./EngineeringBench.copy"
import { useRange } from "./useRange"
import styles from "./EngineeringBench.module.css"

type AdjustmentProps = {
  id: string
  label: string
  min: number
  max: number
  value: number
  readout: string
  onChange: (value: number) => void
}

export function Adjustment({ id, label, min, max, value, readout, onChange }: AdjustmentProps) {
  const input = useRange(onChange)
  return (
    <div className={styles.adjust}>
      <div>
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id} aria-live="off">{readout}</output>
      </div>
      <input type="range" id={id} min={min} max={max} value={value}
        style={{ "--fill": 100 * (value - min) / (max - min) + "%" } as CSSProperties}
        aria-valuetext={readout} {...input} />
    </div>
  )
}

type SelectProps = {
  label: string
  value: string
  onChange: (value: string) => void
  children: ReactNode
}

export function Select({ label, value, onChange, children }: SelectProps) {
  return (
    <label className={styles.select}>
      {label}
      <select value={value} onChange={event => onChange(event.target.value)}>{children}</select>
      <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
        <path d="M1.5 4L7 9.5 12.5 4" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    </label>
  )
}

const series = ["total", "drag"] as const
const samples = Array.from({ length: 57 }, (_, i) => 40 + i * 5)
const x = (speed: number) => 45 + (speed - 40) * 1.2
// Maximum downforce is 1428.7 kgf with both surfaces fully extended at 320 km/h.
const y = (force: number) => 183 - force * .1

type PlotProps = { build: Build, speed: number, setSpeed: (value: number) => void, unit: Units }

export function PerformancePlot({ build, speed, setSpeed, unit }: PlotProps) {
  const current = aero(build, speed)
  const baseline = aero(reference, speed)
  const matches = series.every(key => current[key] === baseline[key])
  return (
    <section className={styles.plot}>
      <h3>{setup.load}</h3>
      <div className={styles.key}>
        {!matches && <span>{setup.baseline}</span>}
        <span>{matches ? setup.matches : setup.current}</span>
      </div>
      <svg className={styles.diagram} viewBox="0 0 400 218" role="img" fill="none"
        aria-label={`${setup.downforce} / ${setup.drag} · ${unit.velocity(40)}–${unit.velocity(320)} ${unit.speed}. ${setup.chart}`}>
        {[0, 400, 800, 1200, 1600].map(force => (
          <g key={force}>
            <path d={`M45 ${y(force)}H381`} stroke="var(--rule)" />
            <text x="34" y={y(force) + 5} textAnchor="end">{Math.round(unit.weight(force))}</text>
          </g>
        ))}
        {[40, 110, 180, 250, 320].map(v => (
          <g key={v}>
            <path d={`M${x(v)} 23V183`} stroke="var(--rule)" />
            <text x={x(v)} y="204" textAnchor="middle">{unit.velocity(v)}</text>
          </g>
        ))}
        <text x="34" y="11" textAnchor="end">{unit.force}</text>
        <text x="31" y="204" textAnchor="end">{unit.speed}</text>
        {[reference, build].map((config, i) => (
          <g key={i} stroke={i ? "var(--red)" : "var(--carbon)"} strokeWidth={i ? 2.7 : 2}>
            {series.map((key, j) => (
              <polyline key={key} strokeDasharray={j ? "5 4" : undefined}
                points={samples.map(v => `${x(v)},${y(aero(config, v)[key])}`).join(" ")} />
            ))}
          </g>
        ))}
        <path d={`M${x(speed)} 23V183`} stroke="var(--carbon)" strokeDasharray="3 3" />
        {series.map(key => <circle key={key} cx={x(speed)} cy={y(current[key])} r="5" fill="var(--red)" stroke="var(--paper)" />)}
      </svg>
      <Adjustment id="setup-speed" min={40} max={320} value={speed} label={setup.flow}
        readout={unit.velocity(speed) + " " + unit.speed} onChange={setSpeed} />
      <table>
        <thead><tr><th>{unit.force}</th><th>{setup.baseline}</th><th>{setup.current}</th></tr></thead>
        <tbody>
          {series.map((key, i) => (
            <tr key={key}>
              <th scope="row">{i ? setup.drag : setup.downforce}</th>
              <td>{unit.weight(baseline[key]).toFixed(1)}</td>
              <td>{unit.weight(current[key]).toFixed(1)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>{setup.chart}</p>
    </section>
  )
}

type Lap = ReturnType<typeof simulateLap>

export function LapPlot({ circuit, lap, original, unit }: { circuit: string, lap: Lap, original: Lap, unit: Units }) {
  const [index, setIndex] = useState(0)
  const point = lap.data[index]
  const points = lap.data.map(({ x, y }) => x.toFixed(2) + "," + y.toFixed(2))
  return (
    <>
      <svg className={styles.diagram} viewBox="0 0 300 163.5" fill="none" role="img"
        aria-label={circuitName(circuit) + " " + setup.outline}>
        <polyline points={points.join(" ")} stroke="var(--carbon)" strokeWidth="2.3" />
        <polyline points={points.slice(0, index + 1).join(" ")} stroke="var(--red)" strokeWidth="2.5" />
        {lap.data.map((p, i) => (i === 0 || lap.data[i - 1].sector !== p.sector) &&
          <circle key={i} cx={p.x} cy={p.y} r="3" stroke="var(--carbon)" fill="var(--paper)" />)}
        <circle cx={point.x} cy={point.y} r="6" fill="var(--red)" strokeWidth="1.5" stroke="var(--paper)" />
      </svg>
      <Adjustment id="lap-position" min={0} max={lap.data.length - 1} value={index} label={setup.progress}
        readout={`${Math.round(unit.length(point.distance))} ${unit.distance} · ${unit.velocity(point.speed)} ${unit.speed} · ${lapTime(point.elapsed)}`}
        onChange={setIndex} />
      <table>
        <thead><tr><th>{setup.sector}</th><th>{setup.baseline}</th><th>{setup.current}</th></tr></thead>
        <tbody>
          {lap.sectors.map((time, i) => (
            <tr key={i}>
              <th scope="row" aria-current={point.sector === i}>S{i + 1}</th>
              <td>{original.sectors[i].toFixed(3)}</td>
              <td>{time.toFixed(3)}</td>
            </tr>
          ))}
          <tr><th scope="row">{setup.total}</th><td>{lapTime(original.time)}</td><td>{lapTime(lap.time)}</td></tr>
        </tbody>
      </table>
    </>
  )
}
