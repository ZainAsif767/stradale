import { facts, figure, powerPerTonne } from "./facts"
import { heading } from "./gears"
import { photos } from "./photos"
import type { Chapter } from "./types"

export const structure = {
  ...heading(4),
  statement: "Cloth, set like stone.",
  line: "Under the paint there is a shell, and inside the shell there is you.",
  body: "The tub is carbon twill and titanium. The double wishbones are machined metal, pocketed until only the useful part remains.",
  photo: photos.monocoque,
  figures: [
    figure(facts.massKg, "kg", "The weight of the car"),
    figure(powerPerTonne, "PS per tonne", `${facts.powerPs} PS over ${figure(facts.massKg, "", "").display} kg`),
  ],
  details: [
    { label: "2×2 twill", text: "Two threads over, two under. The weave follows every curve.", x: 30, y: 39 },
    { label: "Pushrod", text: "Every bump in the road travels up this rod.", x: 70, y: 58 },
    { label: "Lightening pockets", text: "Each hole is metal the car does not carry.", x: 86, y: 67 },
  ],
} satisfies Chapter
