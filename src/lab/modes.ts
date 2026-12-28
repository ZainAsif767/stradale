export const modes = {
  STRADA: { speed: 120, trim: 80, flap: 4, grip: 1.05, acceleration: 4 },
  CORSA: { speed: 220, trim: 100, flap: 14, grip: 1.35, acceleration: 7 },
  QUALIFICA: { speed: 300, trim: 120, flap: 24, grip: 1.55, acceleration: 9 }
} as const
export type Mode = keyof typeof modes
export type Command = "speed" | "trim" | "flap"
export const modeNames = Object.keys(modes) as Mode[]
export const controls = [
  ["speed", "Speed", 0, 360, "km/h"],
  ["trim", "Ride height / trim", 60, 140, "%"],
  ["flap", "Active aero flap", 0, 30, "°"]
] as const
