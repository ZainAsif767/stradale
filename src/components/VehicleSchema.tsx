import { brand, gallery, hero } from "./instrument"
import { schemaText, site } from "./site"

const vehicle = schemaText({
  "@type": "Car",
  name: site.name,
  brand: { "@type": "Brand", name: brand },
  model: hero.title,
  vehicleEngine: { "@type": "EngineSpecification", name: hero.engine },
  vehicleTransmission: hero.gearbox,
  url: site.origin,
  image: gallery.map(image => new URL(image.src, site.origin).href)
})

export default function VehicleSchema() {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: vehicle }} />
}
