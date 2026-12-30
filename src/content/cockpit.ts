import { facts, figure } from "./facts"
import { heading } from "./gears"
import { photos } from "./photos"
import type { Chapter } from "./types"

export const cockpit = {
  ...heading(5),
  statement: "One dial. One lever.",
  line: "Nothing in here will change gear for you.",
  body: "An analogue needle. A lever with its workings out in the open. Carbon, Alcantara, and the road coming at you out of the dark.",
  photo: photos.cockpit,
  figures: [
    figure(facts.dialMax, "rpm", "The last mark on the dial"),
    figure(facts.gears, "speeds", "Manual"),
  ],
  details: [
    { label: "Tachometer", text: "Analogue. One needle, one sweep.", x: 68, y: 24 },
    { label: "Yoke", text: "Open at the top, so nothing crosses the dial.", x: 86, y: 33 },
    { label: "Shift linkage", text: "Machined aluminium, with nothing covering it.", x: 51, y: 77 },
    { label: "Seat", text: "Alcantara in a carbon shell. It holds you, so your hands can drive.", x: 22, y: 48 },
  ],
} satisfies Chapter
