import Header from "@/components/Header"
import Hero from "@/components/Hero"
import VehicleSchema from "@/components/VehicleSchema"

import StradaleInstrument from "@/components/StradaleInstrument"
import { approach, profile, plates, model } from "@/components/instrument"
import { presets, simulateBuild } from "@/engine/physics"

function Dossier() {
  return (
    <noscript>
      <style>{".instrument .journey,.instrument .bay{height:auto;position:static}.instrument .stamp{position:static;margin:var(--pad)}.instrument .bay>:not(.stamp),.instrument .deck,.instrument .bench{display:none}"}</style>
      <article className="dossier">
        <h2>Follow the air</h2>
        <p>Chassis 001 of 012 pairs a naturally aspirated 4.0-litre V12 with a carbon-titanium monocoque and a six-speed manual transmission. Follow the air from the carbon splitter and S-duct to the Venturi diffuser below the rear wing.</p>
        <img width="1280" height="720" src={approach} alt="Tipo 01 in satin titanium, front three-quarter view" />
        <img width="1280" height="720" src={profile} loading="lazy" decoding="async" alt="Tipo 01 side profile and rear wing" />
        <h3>Chassis specifications</h3>
        <p>{model}. Downforce is shown at 250 km/h. Acceleration is measured from 0 to 200 km/h in the model.</p>
        <table>
          <caption>Factory presets</caption>
          <thead><tr><th>Setup</th><th>kg</th><th>PS</th><th>kgf</th><th>Time (s)</th></tr></thead>
          <tbody>
            {Object.entries(presets).map(([name, build]) => {
              const stats = simulateBuild(build)
              return <tr key={name}><th scope="row">{name}</th><td>{stats.mass}</td><td>{stats.power}</td><td>{stats.downforce}</td><td>{stats.acceleration.toFixed(2)}</td></tr>
            })}
          </tbody>
        </table>
        {plates.map(({ name, title, notes, src }, index) => (
          <section key={name}>
            <h3>{name} / {title}</h3>
            <img width={index ? 1152 : 1280} height={index ? 864 : 720} src={src} loading="lazy" decoding="async" alt={notes.join(", ")} />
            <p>{notes.join(" · ")}</p>
          </section>
        ))}
        <h3>Commission dossier</h3>
        <p>Save or print this page for your records. For a commission enquiry, share chassis reference TIPO 01 / 001 with your Stradale contact. This instrument sends no enquiries.</p>
        <a href="mailto:?subject=Stradale%20Tipo%2001%20%E2%80%94%20Chassis%20001%2F012&amp;body=I%20would%20like%20to%20discuss%20the%20commission%20dossier%20for%20Tipo%2001%2C%20chassis%20001%2F012.">Draft an enquiry in your email app</a>
      </article>
    </noscript>
  )
}

export const metadata = { alternates: { canonical: "/" } }

export default function Page() {
  return (
    <>
      <VehicleSchema />
      <Header />
      <main id="content" tabIndex={-1}>
        <Hero />
        <StradaleInstrument />
        <Dossier />
      </main>
    </>
  )
}
