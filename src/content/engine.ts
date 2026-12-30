import { facts, figure } from "./facts"
import { heading } from "./gears"
import { photos } from "./photos"
import type { Chapter } from "./types"

export const engine = {
  ...heading(3),
  statement: "Twelve.",
  line: "It breathes the same air you do.",
  body: "Four litres, naturally aspirated, set in the middle of the car. Up top, machined trumpets draw in the cold. Lower down, gold foil turns the heat away and titanium goes blue.",
  photo: photos.v12,
  figures: [
    figure(facts.cylinders, "cylinders", "In a V, mid-mounted"),
    figure(facts.litres, "L", "Naturally aspirated", 1),
    figure(facts.powerPs, "PS", "Power"),
  ],
  details: [
    { label: "Velocity stacks", text: "Machined from billet. Every breath starts here.", x: 31, y: 35 },
    { label: "Gold foil", text: "24-karat, creased like paper. It sends the heat back.", x: 81, y: 48 },
    { label: "Headers", text: "Titanium, coloured by nothing but heat.", x: 19, y: 83 },
  ],
} satisfies Chapter
