import { site } from "./site"

export const ui = {
  skip: site.skip,
  nav: {
    label: "Gears",
    open: "Open the gear gate",
    close: "Close the gear gate",
    current: "Current gear",
    top: "Back to top",
    reverse: "R",
  },
  tach: {
    label: "Tachometer",
    unit: "rpm",
    scale: "×1000 rpm",
    gear: "Gear",
  },
  sound: {
    label: "Engine sound",
    on: "Sound on",
    off: "Sound off",
    name: "Sound",
    states: { on: "on", off: "off" },
  },
  ignition: { label: "Ignition" },
  torch: {
    hint: "Move the light",
    hintTouch: "Drag the light",
  },
  scroll: { hint: "Scroll to pull away" },
} as const
