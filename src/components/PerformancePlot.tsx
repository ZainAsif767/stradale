import { aero, reference, type Build } from "@/engine/physics"
import { type Units } from "./instrument"

const series = ["total", "drag"] as const
const samples = Array.from({ length: 57 }, (_, i) => 40 + i * 5)
const x = (speed: number) => 52 + (speed - 40) * 1.6
const y = (force: number) => 224 - force * .14

export default function PerformancePlot({ build, speed, unit }: { build: Build, speed: number, unit: Units }) {
  const current = aero(build, speed)
  const baseline = aero(reference, speed)
  return (
    <section className="plot">
      <h3>Aerodynamic load</h3>
      <div className="plot-key"><span>Baseline · Pista Active</span><span>Altered</span></div>
      <svg className="chart" viewBox="0 0 522 264" role="img" aria-label={`Downforce and drag from ${unit.velocity(40)} to ${unit.velocity(320)} ${unit.speed}. Solid lines show downforce, dotted lines show drag.`}>
        {[0, 350, 700, 1050, 1400].map(force => (
          <g key={force}>
            <path d={`M52 ${y(force)}H500`} />
            <text x="42" y={y(force) + 5} textAnchor="end">{Math.round(unit.weight(force))}</text>
          </g>
        ))}
        {[40, 110, 180, 250, 320].map(v => (
          <g key={v}>
            <path d={`M${x(v)} 18V224`} />
            <text x={x(v)} y="246" textAnchor="middle">{unit.velocity(v)}</text>
          </g>
        ))}
        <text x="52" y="14">{unit.force}</text><text x="501" y="261" textAnchor="end">{unit.speed}</text>
        {[build, reference].map((config, i) => (
          <g key={i} stroke={i ? "#e1e7ef" : "var(--signal)"} strokeWidth={i ? 1.7 : 4}>
            {series.map((key, j) => (
              <polyline key={key} strokeDasharray={j ? "5 5" : undefined} points={samples.map(v => `${x(v)},${y(aero(config, v)[key])}`).join(" ")} />
            ))}
          </g>
        ))}
        <path d={`M${x(speed)} 18V224`} strokeDasharray="4 3" style={{ stroke: "#aeb8c6" }} />
        {series.map(key => <circle key={key} cx={x(speed)} cy={y(current[key])} r="5" fill="var(--signal)" stroke="white" />)}
      </svg>
      <p className="plot-caption">Solid lines show downforce. Dotted lines show drag.</p>
      <table>
        <thead><tr><th>{unit.velocity(speed)} {unit.speed}</th><th>Baseline</th><th>Altered</th></tr></thead>
        <tbody>
          {series.map((key, i) => (
            <tr key={key}>
              <th scope="row">{i ? "Drag" : "Downforce"}</th>
              <td>{unit.weight(baseline[key]).toFixed(1)} {unit.force}</td>
              <td>{unit.weight(current[key]).toFixed(1)} {unit.force}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
