import { type CSSProperties } from "react"
import { gears, stops, type Units } from "./instrument"

interface Props {
  p: number
  active: number
  speed: number
  unit: Units
  select: (p: number) => void
  setSpeed: (value: number) => void
}

export default function GearDeck({ p, active, speed, unit, select, setSpeed }: Props) {
  const index = p >= 72 ? 2 : p >= 42 ? 1 : 0
  const travel = (index + (p - stops[index]) / (stops[index + 1] - stops[index])) / 3
  return (
    <footer className="deck" style={{ "--travel": travel, "--fill": (speed - 40) / 2.8 + "%" } as CSSProperties}>
      <nav className="gears" aria-label="Journey stations">
        <div className="rail" />
        {gears.map((name, i) => (
          <button key={name} className="gear" aria-current={i === active} onClick={() => select(stops[i])}>
            <b>0{i + 1}</b>{name}
          </button>
        ))}
        <output className="progress" aria-live="off">{Math.round(p)}%</output>
      </nav>
      <nav className="stepper" aria-label="Step through stations">
        <button disabled={!active} onClick={() => select(stops[active - 1])}>‹ Prev</button>
        <span aria-live="polite"><b>0{active + 1}</b> / 04 <strong>{gears[active]}</strong></span>
        <button disabled={active === 3} onClick={() => select(stops[active + 1])}>Next ›</button>
      </nav>
      <div className="speedbox">
        <div className="speedtop">
          <label htmlFor="speed">
            <svg viewBox="0 0 24 20" aria-hidden="true"><path d="M2 6H12a2.6 2.6 0 1 0-2.6-2.6M0 10H19a3.1 3.1 0 1 0-3.1-3.1M4 14H14a2.4 2.4 0 1 1-2.4 2.4"/></svg>
            Flow Speed
          </label>
          <output htmlFor="speed">{unit.velocity(speed)} <span>{unit.speed}</span></output>
        </div>
        <input id="speed" type="range" min="40" max="320" value={speed} onChange={e => setSpeed(e.target.valueAsNumber)} aria-valuetext={unit.velocity(speed) + " " + unit.speed} />
        <div className="scale" aria-hidden="true">{[40, 110, 180, 250, 320].map(n => <span key={n}>{unit.velocity(n)}</span>)}</div>
      </div>
    </footer>
  )
}
