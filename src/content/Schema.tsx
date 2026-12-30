import { facts } from "./facts"
import { photos } from "./photos"
import { site } from "./site"

const data = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${site.origin}/#website`,
      name: site.name,
      url: `${site.origin}/`,
      description: site.description,
      inLanguage: "en",
    },
    {
      "@type": "Car",
      "@id": `${site.origin}/#car`,
      name: site.name,
      brand: { "@type": "Brand", name: site.brand },
      model: site.model,
      url: `${site.origin}/`,
      color: facts.paint,
      vehicleTransmission: facts.gearbox,
      numberOfForwardGears: facts.gears,
      weight: { "@type": "QuantitativeValue", value: facts.massKg, unitCode: "KGM" },
      vehicleEngine: {
        "@type": "EngineSpecification",
        name: facts.engine,
        engineType: "V12",
        engineDisplacement: { "@type": "QuantitativeValue", value: facts.litres, unitCode: "LTR" },
        enginePower: { "@type": "QuantitativeValue", value: facts.powerPs, unitText: "PS" },
      },
      image: Object.values(photos).map(({ src }) => new URL(src, site.origin).href),
    },
  ],
}

const json = JSON.stringify(data).replace(/</g, "\\u003c")

export default function Schema() {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
}
