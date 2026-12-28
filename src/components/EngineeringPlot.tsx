"use client"

import { useMemo, useState, type KeyboardEvent, type PointerEvent } from "react"
import { Tab, TabList } from "@astryxdesign/core/TabList"
import { Selector } from "@astryxdesign/core/Selector"
import { Stack } from "@astryxdesign/core/Stack"
import { Text } from "@astryxdesign/core/Text"
import { aero, shiftSpeeds, type Build, type Performance } from "@/engine/physics"
import { circuits, lapTime, simulateLap } from "@/engine/telemetry"
import { clamp } from "@/motion/sceneEngine"

type Sample = { x: number, values: number[] }
type Series = { label: string, unit: string, limit: number, digits?: number }
type Plot = {
  axis: string
  unit: string
  series: Series[]
  samples: Sample[]
  markers: number[]
}

const modes = ["Downforce & drag", "Acceleration", "Lap telemetry"]
const inks = ["var(--signal)", "var(--graph-blue)", "var(--graph-gold)", "var(--ink)"]

function curves(build: Build): Plot {
  const samples = Array.from({ length: 161 }, (_, i) => {
    const x = i * 2
    const { total, front, rear, drag } = aero(build, x)
    return { x, values: [total, front, rear, drag] }
  })
  return {
    samples, axis: "Speed", unit: "km/h", markers: [],
    series: ["Total", "Front", "Rear", "Drag"].map(label => ({ label, unit: "kg", limit: 1600 }))
  }
}

function acceleration({ envelope }: Performance): Plot {
  return {
    axis: "Time", unit: "s",
    series: [{ label: "Speed", unit: "km/h", limit: 300 }, { label: "Gear", unit: "", limit: 6 }],
    samples: envelope.map(p => ({ x: p.seconds, values: [p.speed, p.gear] })),
    markers: shiftSpeeds.map(speed => envelope[speed].seconds)
  }
}

function telemetry(lap: ReturnType<typeof simulateLap>): Plot {
  return {
    axis: "Distance", unit: "m",
    series: [
      { label: "Speed", unit: "km/h", limit: 320 },
      { label: "Load", unit: "kg", limit: 1600 },
      { label: "Lateral", unit: "g", limit: 3.2, digits: 2 }
    ],
    samples: lap.data.map(p => ({ x: p.distance, values: [p.speed, p.downforce, p.lateral] })),
    markers: lap.sectors.slice(0, 2).map((_, i) => lap.data.find(s => s.sector === i + 1)!.distance)
  }
}

function nearest(samples: Sample[], x: number) {
  let lo = 0
  let hi = samples.length - 1
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2)
    if (samples[mid].x < x) lo = mid + 1
    else hi = mid
  }
  return lo > 0 && x - samples[lo - 1].x < samples[lo].x - x ? lo - 1 : lo
}

function Trace({ lap, index }: { lap: ReturnType<typeof simulateLap>, index: number }) {
  const sample = lap.data[index]
  const points = useMemo(() => lap.data.map(p => `${p.x.toFixed(2)},${p.y.toFixed(2)}`), [lap])
  return <section className="circuit">
    <svg viewBox="0 0 300 160" role="img" aria-label={`Circuit position at ${Math.round(sample.distance)} metres`}>
      <g fill="none" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
        <polyline points={points.join(" ")} stroke="var(--color-border-emphasized)" />
        <polyline points={points.slice(0, index + 1).join(" ")} stroke="var(--ink)" />
      </g>
      <circle cx={sample.x} cy={sample.y} r="7" fill="var(--signal)" stroke="var(--draft-paper)" strokeWidth="2.5" />
    </svg>
    <Stack gap={3}>
      <p className="bench-caption">Simulated lap</p>
      <strong>{lapTime(lap.time)}</strong>
      <Text type="code" color="secondary">S{sample.sector + 1} · {lapTime(sample.elapsed)}</Text>
    </Stack>
    <dl>
      {lap.sectors.map((time, sector) =>
        <Stack key={sector} direction="horizontal" gap={3} justify="between" className={sample.sector === sector ? "current-sector" : undefined}>
          <dt>S{sector + 1}</dt><dd>{time.toFixed(3)} s</dd>
        </Stack>
      )}
    </dl>
  </section>
}

function PlotArea({ plot, lap }: { plot: Plot, lap: ReturnType<typeof simulateLap> | null }) {
  const { samples, series, axis, unit, markers } = plot
  const end = samples.length - 1
  const xmax = samples[end].x
  const [fraction, setFraction] = useState(unit === "km/h" ? 250 / 320 : 0.4)
  const index = nearest(samples, fraction * xmax)
  const selected = samples[index]
  const cursor = selected.x / xmax * 600
  const paths = useMemo(() => series.map(({ limit }, k) =>
    samples.map(({ x, values }) => `${(600 * x / xmax).toFixed(2)},${(200 - 200 * values[k] / limit).toFixed(2)}`).join(" ")
  ), [series, samples, xmax])

  function scrub(e: PointerEvent<SVGSVGElement>) {
    const bounds = e.currentTarget.getBoundingClientRect()
    setFraction(clamp((e.clientX - bounds.left) / bounds.width))
  }

  function step(e: KeyboardEvent<SVGSVGElement>) {
    const move: Record<string, number> = {
      ArrowLeft: index - 1, ArrowDown: index - 1, ArrowRight: index + 1, ArrowUp: index + 1,
      Home: 0, End: end, PageUp: index + 10, PageDown: index - 10
    }
    if (!(e.key in move)) return
    e.preventDefault()
    setFraction(samples[Math.max(0, Math.min(end, move[e.key]))].x / xmax)
  }

  const format = (x: number) => x.toFixed(unit === "s" ? 2 : 0)
  const scales = series.slice(1).filter(channel => channel.limit !== series[0].limit)
  const values = series.map(({ label, unit, digits }, k) => `${label} ${selected.values[k].toFixed(digits ?? 0)} ${unit}`)
  return <Stack gap={4} className="instrument">
    {lap && <Trace lap={lap} index={index} />}
    <Stack direction="horizontal" wrap="wrap" gap={4} align="center" justify="between">
      <output className="position">{format(selected.x)} {unit}</output>
      <ul className="legend">
        {values.map((value, i) => <li key={series[i].label}>
          <svg viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="4" fill={inks[i]} /></svg>
          {value}
        </li>)}
      </ul>
    </Stack>
    <figure className="plot">
      <figcaption>
        {series[0].label} · {series[0].unit}
        {scales.map(s => <small key={s.label}>{s.label} · 0–{s.limit} {s.unit}</small>)}
      </figcaption>
      <ol className="ordinate" aria-hidden="true">
        {[4, 3, 2, 1, 0].map(step => <li key={step}>{series[0].limit * step / 4}</li>)}
      </ol>
      <svg tabIndex={0} role="slider"
        aria-label={`Inspect by ${axis.toLowerCase()}`} aria-valuemin={0} aria-valuemax={xmax} aria-valuenow={selected.x}
        aria-valuetext={`${format(selected.x)} ${unit}, ${values.join(", ")}`}
        onPointerMove={scrub} onPointerDown={scrub} onKeyDown={step}>
        <svg viewBox="0 0 600 200" preserveAspectRatio="none" overflow="visible">
          <defs>
            <linearGradient id="load-fill" x2="0" y2="1">
              <stop stopColor="var(--signal)" stopOpacity="0.12" />
              <stop offset="1" stopColor="var(--signal)" stopOpacity="0" />
            </linearGradient>
          </defs>
          <g stroke="var(--color-border)">
            {[0, 50, 100, 150, 200].map(y => <line key={y} x2="600" y1={y} y2={y} />)}
            {[0, 150, 300, 450, 600].map(x => <line key={x} x1={x} x2={x} y2="200" strokeDasharray="2 5" />)}
          </g>
          {markers.map(marker => <line key={marker} x1={600 * marker / xmax} x2={600 * marker / xmax}
            y2="200" stroke="var(--color-text-secondary)" strokeDasharray="4 5" />)}
          <polygon points={`0,200 ${paths[0]} 600,200`} fill="url(#load-fill)" />
          {paths.map((points, i) => <polyline key={i} points={points} stroke={inks[i]} strokeWidth={i === 0 ? 2.4 : 1.6}
            strokeLinejoin="round" strokeDasharray={i === 3 ? "4 4" : undefined} fill="none" />)}
          <line x1={cursor} x2={cursor} y2="200" stroke="var(--ink)" />
        </svg>
        {series.map(({ limit }, i) => <circle key={i} cx={`${cursor / 6}%`}
          cy={`${100 - 100 * selected.values[i] / limit}%`} r="4.2"
          fill={inks[i]} stroke="var(--draft-paper)" strokeWidth="1.5" />)}
      </svg>
      <ol className="abscissa" aria-hidden="true">
        {[0, 1, 2, 3, 4].map(step => <li key={step}>{format(xmax * step / 4)}</li>)}
      </ol>
      <p>{axis} · {unit}</p>
    </figure>
  </Stack>
}

export function EngineeringPlot({ build, stats }: { build: Build, stats: Performance }) {
  const [mode, setMode] = useState(modes[0])
  const [track, setTrack] = useState("Monza GP")
  const lap = useMemo(() => mode === modes[2] ? simulateLap(build, track) : null, [build, track, mode])
  const plot = useMemo(() => lap ? telemetry(lap) : mode === modes[1] ? acceleration(stats) : curves(build), [mode, build, stats, lap])
  return <Stack gap={6}>
    <TabList role="tablist" aria-label="Engineering plot" value={mode} onChange={setMode} hasDivider edge="outset">
      {modes.map(name => <Tab key={name} label={name} value={name} panelId="plot-panel" />)}
    </TabList>
    <section id="plot-panel" role="tabpanel" aria-label={mode}>
      {lap && <Selector label="Circuit" isLabelHidden value={track} options={Object.keys(circuits)}
        onChange={value => { if (value) setTrack(value) }} />}
      <PlotArea key={mode} plot={plot} lap={lap} />
    </section>
  </Stack>
}
