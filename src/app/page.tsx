import { ArrowDown, ArrowRight, ArrowUp, Wind } from "lucide-react"
import { aero, chapters, specifications } from "@/content/chapters"
import Experience from "@/experience/Experience"
import { Materials, Invitation, PlatePicker } from "@/experience/ChapterStage"
import LabPanel from "@/lab/LabPanel"

function SpecStrip() {
  return <dl className="specifications">
    {specifications.map(([title, value, unit]) => <div key={title}>
      <dt className="mono">{title}</dt>
      <dd>{value} <small>{unit}</small></dd>
    </div>)}
  </dl>
}

function Breakdown() {
  return <dl className="breakdown">
    {aero.map(([name, text], index) => <div key={name}>
      <dt><span className="mono">0{index + 1}</span>{name}</dt><dd>{text}</dd>
    </div>)}
  </dl>
}

function Powertrain() {
  return <div className="power-details">
    <dl>{[["Displacement", "6.5 L"], ["Redline", "9,500 rpm"], ["Bank angle", "60°"]].map(([key, value]) =>
      <div key={key}><dt className="mono">{key}</dt><dd>{value}</dd></div>)}</dl>
    <p><strong>Thermal recovery</strong> A dedicated heat loop recovers exhaust energy to warm the hybrid system on cold starts.</p>
  </div>
}

function AllocationDossier() {
  const rows = [
    ["Production", "19 Coupés"], ["Chassis", "T-01 Monocoque"],
    ["Delivery", "Q4 2027"], ["Atelier", "Modena · Geneva"]
  ]
  return <aside className="allocation mono" aria-labelledby="dossier-title">
    <h3 id="dossier-title">Allocation dossier</h3>
    <dl>{rows.map(([key, value]) =>
      <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
  </aside>
}

export default function Page() {
  return <Experience>
    {chapters.map((chapter, index) => {
      const Heading = index === 0 ? "h1" : "h2"
      const next = chapters[(index + 1) % chapters.length]
      return <section key={chapter.id} id={chapter.id} className={`panel panel-${index}`} aria-labelledby={`heading-${index}`}>
        <div className="grid-shell">
          <div className="chapter-copy">
            <div className="title-block">
              <div className="eyebrow mono">{chapter.label}</div>
              <Heading id={`heading-${index}`} tabIndex={-1}>{chapter.title}{" "}<em>{chapter.accent}<span>.</span></em></Heading>
            </div>
            <div className="details">
              <p className="lead">{chapter.copy}</p>
              {index === 1 && <Breakdown />}
              {index === 2 && <Powertrain />}
              {index === 4 && <Materials />}
              {index === 5 && <Invitation />}
            </div>
          </div>
          <div className="art" data-art={index}>
            <div className="poster" aria-hidden="true" />
            {index === 4 && <PlatePicker />}
            {index < 5 && index !== 3 && <div className="caption mono">
              <span className="figure"><span>Fig. 0{index}</span> {chapter.figure}</span>
              {index < 2 && <span className="tunnel"><Wind size={17} strokeWidth={1.4} />216 km/h</span>}
              {index === 2 && <span>V12 / 60°</span>}
              {index === 4 && <span>05 samples</span>}
            </div>}
          </div>
          {index === 0 && <SpecStrip />}
          {index === 3 && <LabPanel />}
          {index === 5 && <AllocationDossier />}
        </div>
        <footer className="rail mono">
          {index === 5 ? <span>Modena · Geneva</span> :
            <a href={`#${next.id}`} className="explore"><ArrowDown size={18}/> Scroll to explore</a>}
          <a href={`#${next.id}`} className="next">
            {index === 5 ? <>Back to start <ArrowUp size={18} /></> :
              <><span>0{index + 1}</span> {next.name} <ArrowRight size={19} /></>}
          </a>
        </footer>
      </section>
    })}
  </Experience>
}
