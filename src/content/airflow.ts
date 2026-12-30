import { downforceAt, facts, figure } from "./facts"
import { heading } from "./gears"
import { photos } from "./photos"
import type { Chapter } from "./types"

const model = "Simplified model"

export const airflow = {
  ...heading(2),
  statement: "Air has weight.",
  line: "The faster it goes, the harder the night presses it into the road.",
  body: "The splitter cuts the air in two. Some climbs out through the nose. The rest goes under, squeezed thin at the throat, and leaves through the diffuser.",
  photo: photos.profile,
  speed: { from: 0, to: facts.downforceAtKmh, unit: "km/h", label: "Speed" },
  downforce: {
    ...figure(facts.downforceKgf, "kgf", `Downforce at ${facts.downforceAtKmh} km/h`),
    at: downforceAt,
    label: "Downforce",
    note: model,
  },
  balance: { ...figure(facts.downforceFrontPercent, "%", "On the front axle"), note: model },
  figures: [
    figure(facts.downforceKgf, "kgf", `Downforce at ${facts.downforceAtKmh} km/h. ${model}.`),
    figure(facts.downforceFrontPercent, "%", `On the front axle. ${model}.`),
  ],
  details: [
    { label: "Splitter", text: "The first edge to meet the air, turned up at both ends.", x: 16, y: 71 },
    { label: "Venturi throat", text: "The gap narrows, the air runs faster, the car sits down.", x: 56, y: 70.5 },
    { label: "Wing", text: "Two pylons hold it up to the wind.", x: 81, y: 43 },
    { label: "Diffuser", text: "Carbon strakes comb the air on its way out.", x: 88.5, y: 64.5 },
  ],
  exit: {
    statement: "Then it lets go.",
    line: "The air leaves through carbon, the fire through titanium.",
    photo: photos.aero,
    details: [
      { label: "Diffuser strakes", text: "Tall carbon blades. The air opens out between them.", x: 39, y: 71 },
      { label: "Four outlets", text: "Titanium, stacked in a carbon shroud, blued by the heat.", x: 55, y: 63 },
      { label: "Wing pylon", text: "One of two. The wing stands on them.", x: 75, y: 22 },
    ],
  },
} satisfies Chapter & Record<string, unknown>
