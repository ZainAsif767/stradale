export const model = "Illustrative simplified engineering model"
export const gears = ["Reveal", "Flow", "Engineering", "Setup"]
export const stops = [0, 42, 72, 100]
export const approach = "/tipo-01/hero-01-approach.jpg"
export const profile = "/tipo-01/hero-02-profile.jpg"
export const plates = [
  {
    name: "Powertrain", title: "4.0L NA V12", src: "/tipo-01/hero-03-v12.jpg",
    notes: ["Billet velocity stacks", "24k gold thermal foil", "Heat-blued titanium headers"],
    targets: [[32, 32], [81, 50], [19, 84]]
  },
  {
    name: "Structure", title: "Monocoque", src: "/tipo-01/plate-01-monocoque.jpg",
    notes: ["2×2 twill carbon-titanium tub", "CNC billet pushrod suspension"],
    targets: [[30, 34], [68, 69]]
  },
  {
    name: "Rear aero", title: "Rear aero & exhaust", src: "/tipo-01/plate-02-aero.jpg",
    notes: ["Multi-strake carbon Venturi diffuser", "Quad-stacked titanium exhaust"],
    targets: [[26, 73], [59, 58]]
  },
  {
    name: "Cockpit", title: "Driver interface", src: "/tipo-01/plate-03-cockpit.jpg",
    notes: ["Carbon-Alcantara bucket", "Yoke with 10,000 RPM analog tach", "Exposed CNC manual shifter"],
    targets: [[20, 46], [71, 26], [51, 78]]
  }
]

export function units(imperial: boolean) {
  return {
    speed: imperial ? "mph" : "km/h",
    force: imperial ? "lbf" : "kgf",
    mass: imperial ? "lb" : "kg",
    distance: imperial ? "ft" : "m",
    velocity: (value: number) => Math.round(value * (imperial ? 0.621371 : 1)),
    weight: (value: number) => value * (imperial ? 2.204623 : 1),
    length: (value: number) => value * (imperial ? 3.28084 : 1)
  }
}

export type Units = ReturnType<typeof units>
export const clamp = (n: number) => Math.max(0, Math.min(1, n))
export function ease(value: number, start: number, end: number) {
  const t = clamp((value - start) / (end - start))
  return t * t * (3 - 2 * t)
}
