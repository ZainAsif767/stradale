import { materials } from "@/content/materials"

export default function MaterialDrawer({ index }: { index: number }) {
  const item = materials[index]
  return <>
    <p className="eyebrow mono">Material 0{index + 1} / 05</p>
    <h2 tabIndex={-1} id="dialog-title">{item.name}</h2>
    <div className={`sample swatch-${index}`} />
    <p>{item.detail}</p>
    <dl className="material-spec">
      {[
        ["Composition", item.process], ["Surface", item.finish], ["Application", item.use],
        ["Density / Mass", item.densityOrMass], ["Thermal Limit", item.thermalLimit]
      ].map(([key, value]) =>
        <div key={key}><dt className="mono">{key}</dt><dd>{value}</dd></div>)}
    </dl>
  </>
}
