import { chassis, facts, figure, serial } from "./facts"
import { heading } from "./gears"
import { photos } from "./photos"
import { site } from "./site"
import type { Chapter } from "./types"

export const overview = {
  ...heading(1),
  brand: site.brand,
  statement: site.model,
  line: "It comes out of the arch slowly, as if it had all night.",
  body: "A V12 behind your shoulders. Six gears under your palm. A single needle to tell you when.",
  photo: photos.approach,
  serial: `Chassis ${serial}`,
  engine: facts.engine,
  gearbox: facts.gearbox,
  figures: [
    figure(facts.litres, "L", "Naturally aspirated V12", 1),
    figure(facts.gears, "speeds", "Manual"),
    figure(facts.cars, "cars", `This is ${chassis}`),
  ],
  details: [
    { label: "S-duct", text: "Two channels, open through the nose.", x: 45.5, y: 60 },
    { label: "Satin titanium", text: `${facts.paint}. It holds the light and gives little back.`, x: 57, y: 60 },
    { label: "Carbon splitter", text: "The lowest edge of the car, left bare.", x: 48, y: 76.5 },
  ],
} satisfies Chapter & Record<string, unknown>
