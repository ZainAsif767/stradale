import { useEffect, useRef, useState, type CSSProperties, type InputHTMLAttributes } from "react"
import { aero, type Build } from "@/engine/physics"
import { airflow, gallery, model, nav, plates, units } from "./instrument"
import { flow } from "./AirflowStage.copy"
import Tunnel from "./tunnel/Tunnel"
import styles from "./AirflowStage.module.css"

interface Props {
  speed: number
  build: Build
  imperial: boolean
  setSpeed: (speed: number) => void
}

const modes = [flow.exterior, flow.compare, airflow.cutaway]

// A native slider can emit input on first contact, before the browser knows
// whether the visitor is scrolling the page. Wait for a tap or horizontal drag.
function useRange(onValue: (value: number) => void): InputHTMLAttributes<HTMLInputElement> {
  const touch = useRef<{ x: number, y: number, value?: number } | null>(null)
  function commit() {
    if (touch.current?.value !== undefined) onValue(touch.current.value)
    touch.current = null
  }
  return {
    onPointerDown(event) {
      touch.current = event.pointerType === "touch" ? { x: event.clientX, y: event.clientY } : null
    },
    onPointerMove(event) {
      const start = touch.current
      if (start && Math.abs(event.clientX - start.x) > Math.abs(event.clientY - start.y) + 5) commit()
    },
    onPointerCancel() { touch.current = null },
    onPointerUp: commit,
    onChange(event) {
      const value = event.target.valueAsNumber
      if (touch.current) touch.current.value = value
      else onValue(value)
    },
  }
}

function Telemetry({ build, imperial, speed, setSpeed }: Props) {
  const load = aero(build, speed)
  const unit = units(imperial)
  const velocity = unit.velocity(speed)
  const input = useRange(setSpeed)
  const readings = [
    [flow.speed, velocity, unit.speed],
    [flow.load, Math.round(unit.weight(load.total)), unit.force],
    [flow.balance, (load.front / load.total * 100).toFixed(1), "%"],
  ]
  return (
    <div className={styles.instruments}>
      <dl className={styles.meters} aria-label={flow.telemetry}>
        {readings.map(([name, value, suffix], index) => (
          <div key={name}>
            <dt className="eyebrow">{index === 0 ? <label htmlFor="flow-speed">{name}</label> : name}</dt>
            <dd><output htmlFor="flow-speed" aria-live="off">{value}</output> <span>{suffix}</span></dd>
          </div>
        ))}
      </dl>
      <div className={styles.gauge} style={{ "--fill": (speed - 40) / 2.8 + "%" } as CSSProperties}>
        <input type="range" id="flow-speed" min="40" max="320" value={speed}
          aria-valuetext={velocity + " " + unit.speed} {...input} />
        <div className={styles.ticks} aria-hidden="true">
          {[40, 110, 180, 250, 320].map(value => <span key={value}>{unit.velocity(value)}</span>)}
        </div>
      </div>
      <p className={styles.disclaimer}>{model}</p>
    </div>
  )
}

function Detail({ cutaway }: { cutaway: boolean }) {
  const plate = cutaway ? plates[2] : gallery[0]
  return (
    <figure className={styles.detail}>
      <div className={styles.crop}><img key={plate.src} src={plate.src} alt={plate.alt} width={cutaway ? 1152 : 1280}
        height={cutaway ? 864 : 720} loading="lazy" /></div>
      <figcaption>
        {cutaway ? <span className="eyebrow">{airflow.caption}</span> :
          <><strong>{flow.quarter}</strong> {flow.features}</>}
      </figcaption>
    </figure>
  )
}

function Drawing({ build, speed }: Pick<Props, "build" | "speed">) {
  const [paused, setPaused] = useState(false)
  const [position, setPosition] = useState(100)
  const frame = useRef(0)
  const slider = useRange(value => {
    cancelAnimationFrame(frame.current)
    setPosition(value)
  })

  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  function select(target: number) {
    cancelAnimationFrame(frame.current)
    if (target === position || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPosition(target)
      return
    }
    const start = performance.now()
    const duration = 260 + Math.abs(position - target) * 3
    function tick(now: number) {
      const t = Math.min(1, Math.max(0, (now - start) / duration))
      setPosition(t === 1 ? target : position + (target - position) * t * t * (3 - 2 * t))
      if (t < 1) frame.current = requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick)
  }

  const mode = position === 0 ? 2 : position === 100 ? 0 : 1
  return (
    <>
      <div className={styles.toolbar}>
        <div className={styles.modes} role="group" aria-label={flow.views}>
          {modes.map((name, index) => (
            <button key={name} aria-pressed={mode === index} onClick={() => select(100 - index * 50)}>{name}</button>
          ))}
        </div>
        <div className={styles.legend} style={{ visibility: position ? "visible" : "hidden" }}>
          <span>{airflow.primary}</span><span>{airflow.velocity}</span>
          <button className={`round ${styles.pause}`} aria-label={paused ? flow.play : flow.pause}
            onClick={() => setPaused(!paused)}>
            <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true">
              <path d={paused ? "M3 1L15 8 3 15Z" : "M3 1H6V15H3ZM10 1H13V15H10Z"} />
            </svg>
          </button>
        </div>
      </div>
      <div className={styles.drawing} style={{ "--position": position + "%" } as CSSProperties}>
        <Tunnel build={build} speed={speed} paused={paused} cut={1 - position / 100} />
        <input className={styles.drag} aria-label={flow.slider} type="range" min="0" max="100" step=".1"
          value={position} aria-valuetext={mode === 1 ? Math.round(position) + "% " + flow.exterior : modes[mode]}
          {...slider}
          onPointerDownCapture={() => cancelAnimationFrame(frame.current)}
          onKeyDown={event => {
            if (!event.key.startsWith("Arrow")) return
            event.preventDefault()
            cancelAnimationFrame(frame.current)
            const by = event.key === "ArrowRight" || event.key === "ArrowUp" ? 1 : -1
            setPosition(Math.max(0, Math.min(100, Math.round(position) + by)))
          }} />
        {mode === 1 && <span aria-hidden="true" className={styles.line} />}
        <span className={`round ${styles.knob}`} aria-hidden="true">
          <svg viewBox="0 0 26 16" width="26" height="16" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M8 3L3 8L8 13M18 3L23 8L18 13M3 8H23"/>
          </svg>
        </span>
      </div>
      <Detail cutaway={position < 100} />
      <noscript>
        <details className={styles.static}>
          <summary>{airflow.cutaway}</summary>
          <Tunnel build={build} speed={speed} paused cut={1} />
          <Detail cutaway />
        </details>
      </noscript>
    </>
  )
}

export default function AirflowStage(props: Props) {
  return (
    <section id="airflow" className={styles.section} aria-labelledby="flow-heading">
      <div className={`${styles.header} align-in`}>
        <div>
          <p className={`eyebrow ${styles.label}`}><span>{flow.chapter}</span><span>/</span>{nav[1].label}</p>
          <h2 id="flow-heading" className="display">{airflow.title}</h2>
          <p className={styles.description}>{airflow.description}</p>
        </div>
        <Telemetry {...props} />
      </div>
      <Drawing build={props.build} speed={props.speed} />
    </section>
  )
}
