import { useState, type CSSProperties } from "react"
import { type Build } from "@/engine/physics"
import { ease, model, plates, profile } from "./instrument"
import { Cutaway, DrawingDefinitions, Ground, Labels } from "./Drawing"
import Approach from "./Approach"
import { Streamlines } from "./Streamlines"

interface Props {
  p: number
  width: number
  height: number
  speed: number
  build: Build
  reduced: boolean
  select: (p: number, instant?: boolean) => void
}

function Assembly({ p, select }: Pick<Props, "p" | "select">) {
  const index = Math.max(0, Math.min(3, Math.floor((p - 70) / 3.75)))
  const plate = plates[index]
  return (
    <section className="assembly" style={{ opacity: ease(p, 69, 70.5) * (1 - ease(p, 85, 87)) }} aria-label="Mechanical detail">
      <div className="assembly-body">
        <figure className={index ? undefined : "wide"}>
          <img src={plate.src} alt={plate.title} loading="lazy" decoding="async" />
          {plate.targets.map(([x, y], i) => <span key={i} aria-hidden="true" style={{ left: x + "%", top: y + "%" }}>{i + 1}</span>)}
        </figure>
        <div className="notes" aria-live="polite">
          <div className="small">Assembly 0{index + 1} / 04</div>
          <h2>{plate.title}</h2>
          <ol>{plate.notes.map(note => <li key={note}>{note}</li>)}</ol>
        </div>
      </div>
      <div className="plate-tabs" role="group" aria-label="Select assembly">
        {plates.map(({ name }, i) => <button key={name} aria-pressed={i === index} onClick={() => select(72 + i * 3.75, true)}>{name}</button>)}
      </div>
    </section>
  )
}

function StageControls({ p, reduced, select, paused, pause }: Pick<Props, "p" | "reduced" | "select"> & { paused: boolean, pause: () => void }) {
  const underbody = (p >= 55 && p < 69) || (p >= 87 && p < 90)
  const mechanical = p >= 69 && p < 87
  const front = p >= 10 && p < 25
  const target = p < 10 ? 17 : p < 25 ? 34 : p < 39 ? 42 : 100
  const label = p < 10 ? "Follow the air" : p < 25 ? "Front quarter" : p < 39 ? "Side profile" : "Reassembly"
  return (
    <div className="control-row" data-cut={underbody}>
      {!mechanical && (
        <div className="stage-action">
          {underbody ? <h2 className="cut-caption">Illustrative orthographic cutaway · Matched to Tipo 01 silhouette</h2> :
            p >= 39 && p < 55 ? (
              <>
                <h2 className="sr-only">Airflow</h2>
                <div className="legend"><span>Primary flow</span><span>Velocity field</span></div>
                {reduced && <button className="next-view" onClick={() => select(64)}>Cutaway ›</button>}
              </>
            ) : (
              <h2><button className="advance" onClick={() => select(target)}>
                <span className="arrow" aria-hidden="true"><svg viewBox="0 0 20 20"><path d="M10 2V17M3 10L10 17L17 10" /></svg></span>
                {label}
              </button></h2>
            )}
          {front && <span className="mobile-notes">S-duct hood vent · Carbon front splitter endplates · Recessed LED projectors</span>}
          {underbody && <span className="mobile-notes">Splitter · Venturi throat · Diffuser</span>}
        </div>
      )}
      <div className="model small">{model}</div>
      {!mechanical && !reduced && (
        <button className="pause" aria-label={paused ? "Play airflow" : "Pause airflow"} aria-pressed={paused} onClick={pause}>
          <svg viewBox="0 0 14 14" aria-hidden="true"><path d={paused ? "M3 0L14 7 3 14Z" : "M2 1H5V13H2ZM9 1H12V13H9Z"} /></svg>
        </button>
      )}
    </div>
  )
}

export default function AirflowStage({ p, width, height, speed, build, reduced, select }: Props) {
  const [paused, setPaused] = useState(false)
  if (reduced && p >= 95) return null
  const compact = width <= 768 && height >= width * .8
  const scale = Math.max(.01, Math.min(width / (compact ? 1115 : 1260), height / 650))
  const blend = ease(p, 25, 32)
  const cut = ease(p, 55, 63) * (1 - ease(p, 85, 91))
  const detail = ease(p, 68, 70) * (1 - ease(p, 85, 87))
  const cy = height * ((compact ? .56 : .575) - cut * .08 - .024 * (1 - blend))
  const seam = 53 + 752 * blend
  const edge = 1195 - 1140 * cut
  const span = width / scale
  const wipe = blend > 0 && blend < 1
  const view = [640 - span / 2, 403 - cy / scale, span, height / scale]
  const stageName = p < 25 ? "Tipo 01 with an S-duct hood vent, carbon front splitter endplates and recessed LED projectors" : cut > .5 ? "Tipo 01 Venturi throat and diffuser cutaway" : "Airflow over the Tipo 01 side profile"

  return (
    <>
      <svg id="scene" viewBox={view.join(" ")} role="img" aria-hidden={detail === 1} aria-label={stageName} data-paused={paused} style={{ "--duration": 4.5 / (.53 + speed / 80) + "s", opacity: 1 - detail } as CSSProperties}>
        <defs>
          <DrawingDefinitions />
          {p >= 18 && <image id="lateral" href={profile} width="1280" height="720" clipPath="url(#skin)" />}
          <clipPath id="photoClip"><rect x="-800" y="-500" width={800 + edge} height="1800" /></clipPath>
          <clipPath id="draftClip"><rect x={edge} y="-500" width="3000" height="1800" /></clipPath>
          {["incoming", "outgoing"].map((id, i) => (
            <g key={id}>
              <linearGradient id={id + "Edge"} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={seam - 38} y2={seam + 38}>
                <stop stopColor={i ? "black" : "white"} /><stop offset="1" stopColor={i ? "white" : "black"} />
              </linearGradient>
              <mask id={id} maskUnits="userSpaceOnUse" x="-1000" y="-500" width="3300" height="1900">
                <rect x="-1000" y="-500" width="3300" height="1900" fill={`url(#${id}Edge)`} />
              </mask>
            </g>
          ))}
        </defs>
        {blend < 1 && <g mask={wipe ? "url(#outgoing)" : undefined}><Approach p={p} speed={speed} build={build} /></g>}
        {blend > 0 && detail < 1 && (
          <g mask={wipe ? "url(#incoming)" : undefined}>
            <g opacity={1 - ease(p, 94, 98)}>
              <g opacity={blend * (1 - cut * .82)}><Ground /></g>
              <g clipPath="url(#photoClip)"><use href="#lateral" /></g>
              {cut > 0 && <g clipPath="url(#draftClip)"><Cutaway /></g>}
            </g>
            <Streamlines p={p} span={span} cut={cut} build={build} speed={speed} />
            <Labels exterior={ease(p, 34, 40) * (1 - ease(p, 54, 57))} interior={ease(cut, .25, .77)} />
          </g>
        )}
      </svg>
      {((p >= 52 && p < 70) || (p >= 85 && p < 90)) && (
        <figure className="inset" style={{ opacity: ease(p, 54, 58) * (1 - detail) * (1 - ease(p, 88, 90)) }}>
          <img src={plates[2].src} decoding="sync" alt="Tipo 01 carbon diffuser and titanium exhaust" />
          <figcaption>Rear diffuser <span>Plate 02</span></figcaption>
        </figure>
      )}
      {p >= 64 && p < 89 && plates.map((plate, i) =>
        Math.abs(p - (72 + i * 3.75)) <= 8 && i !== 2 && !reduced && (
          <img className="plate-cache" key={plate.src} src={plate.src} alt="" loading="lazy" decoding="async" />
        )
      )}
      {p >= 69 && p < 87 && <Assembly p={p} select={select} />}
      <StageControls p={p} reduced={reduced} select={select} paused={paused} pause={() => setPaused(value => !value)} />
    </>
  )
}
