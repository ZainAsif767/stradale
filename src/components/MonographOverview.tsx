import { Stack } from "@astryxdesign/core/Stack"

const truths = [
  ["Dry mass", "1,180 kg"],
  ["Powerplant", "4.0L NA V12 · 890 PS"],
  ["Aerodynamic load", "740 kg @ 250 km/h"],
  ["Allocation", "14 Numbered Chassis"]
]

export function MonographOverview() {
  return <section className="chapter overview" id="machine" aria-label="The Machine">
    <p className="eyebrow">Modena // Chassis 001–014</p>
    <h2 className="editorial">One thousand one hundred eighty kilograms of <em>purpose</em>.</h2>
    <p className="prose">
      The Tipo 01 begins with a carbon-titanium tub. Behind the driver sits a
      four-litre V12, breathing through twelve individual throttles. Between the
      two, a manual gearbox puts the timing of each shift in your hands.
    </p>
    <dl className="metrics truths">
      {truths.map(([name, value]) => <Stack key={name} gap={3}>
        <dt>{name}</dt><dd>{value}</dd>
      </Stack>)}
    </dl>
  </section>
}
